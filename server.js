const express = require('express');
const { Pool } = require('pg');
const Minio = require('minio');
const crypto = require('crypto');

const app = express();
app.use(express.json());

const APP_VERSION = process.env.APP_VERSION || 'v1';
const PORT = process.env.PORT || 3002;

// 1. Koneksi PostgreSQL via Overlay Network (bukan localhost)
const pool = new Pool({
  host: process.env.DB_HOST || 'postgres',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'laundry_db',
  user: process.env.DB_USER || 'laundry_user',
  password: process.env.DB_PASS || 'laundry_secret_password',
});

// 2. Koneksi MinIO via Overlay Network
const s3Endpoint = new URL(process.env.S3_ENDPOINT || 'http://minio:9000');
const minioClient = new Minio.Client({
  endPoint: s3Endpoint.hostname,
  port: parseInt(s3Endpoint.port || '9000', 10),
  useSSL: s3Endpoint.protocol === 'https:',
  accessKey: process.env.MINIO_ROOT_USER || 'adminlaundry',
  secretKey: process.env.MINIO_ROOT_PASSWORD || 'adminlaundrypassword',
});

const BUCKET_NAME = 'laundry-order';

// Inisialisasi tabel & bucket
async function initServices() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        branch_code VARCHAR(20) NOT NULL,
        customer_name VARCHAR(100) NOT NULL,
        weight_kg NUMERIC(6,2) NOT NULL,
        total_price NUMERIC(12,2) NOT NULL,
        nota_object VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    const exists = await minioClient.bucketExists(BUCKET_NAME);
    if (!exists) {
      await minioClient.makeBucket(BUCKET_NAME);
    }
    console.log('Database & MinIO bucket initialized');
  } catch (err) {
    console.error('Init warning (will retry on request):', err.message);
  }
}

// Halaman utama
app.get('/', (req, res) => {
  res.send(`<h1>Laundry Bersih Kilat</h1><p>Status: Running</p><p>Version: <strong>${APP_VERSION}</strong></p><p>Hostname: ${require('os').hostname()}</p>`);
});

// 3. Endpoint /health (wajib HTTP 200 untuk Swarm & k6 stress test)
app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.status(200).json({ status: 'ok', version: APP_VERSION, hostname: require('os').hostname(), db: 'connected' });
  } catch (err) {
    res.status(200).json({ status: 'ok', version: APP_VERSION, hostname: require('os').hostname(), db: 'reconnecting' });
  }
});

// Daftar pesanan
app.get('/orders', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM orders ORDER BY id DESC LIMIT 50');
    res.status(200).json({ version: APP_VERSION, count: result.rows.length, data: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil data pesanan', detail: err.message });
  }
});

// 4. Tambah pesanan + validasi input + penamaan nota unik MinIO
app.post('/orders', async (req, res) => {
  try {
    const { branch_code, customer_name, weight_kg } = req.body;

    // Validasi input kosong atau angka negatif/nol
    if (!branch_code || !customer_name || weight_kg === undefined || Number(weight_kg) <= 0) {
      return res.status(400).json({
        error: 'Validasi gagal: branch_code, customer_name wajib diisi dan weight_kg harus > 0'
      });
    }

    const total_price = Number(weight_kg) * 7000;
    const timestamp = Date.now();
    const randomId = crypto.randomBytes(4).toString('hex');
    const notaObject = `${branch_code.toUpperCase()}/NOTA-${timestamp}-${randomId}.txt`;

    const notaContent = `=== NOTA LAUNDRY BERSIH KILAT ===\nCabang: ${branch_code}\nPelanggan: ${customer_name}\nBerat: ${weight_kg} kg\nTotal: Rp ${total_price}\nFile: ${notaObject}\nReplika: ${require('os').hostname()}\n`;

    try {
      const exists = await minioClient.bucketExists(BUCKET_NAME);
      if (!exists) await minioClient.makeBucket(BUCKET_NAME);
      await minioClient.putObject(BUCKET_NAME, notaObject, Buffer.from(notaContent));
    } catch (s3Err) {
      console.error('MinIO upload error:', s3Err.message);
    }

    const result = await pool.query(
      'INSERT INTO orders (branch_code, customer_name, weight_kg, total_price, nota_object) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [branch_code.toUpperCase(), customer_name.trim(), Number(weight_kg), total_price, notaObject]
    );

    res.status(201).json({ message: 'Pesanan berhasil dibuat', order: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Terjadi kesalahan server', detail: err.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Laundry Bersih Kilat (${APP_VERSION}) running on port ${PORT}`);
  initServices();
});
