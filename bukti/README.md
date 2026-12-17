# Bukti Dokumentasi Pengerjaan (Anggota 1)
Proyek: **Laundry Bersih Kilat — Infrastruktur Docker Swarm (Paket C)**

### 1. Konfigurasi Firewall UFW pada `node-worker`
<img width="746" height="879" alt="WhatsApp Image 2026-12-17 at 01 25 27 (1)" src="https://github.com/user-attachments/assets/6fa6375a-c0f9-4a8c-868a-da7952bd52ec" />

* **File:** `01-ufw-worker.jpeg` (`WhatsApp Image 2026-12-17 at 01.25.27 (1).jpeg`)
* **Keterangan:** Konfigurasi UFW di `node-worker` (`192.168.56.104`) dengan kebijakan default `deny incoming` dan `allow outgoing`. Port yang dibuka adalah `22/tcp` (SSH), `3002/tcp` (aplikasi), serta port komunikasi klaster Docker Swarm (`2377/tcp`, `7946/tcp`, `7946/udp`, `4789/udp`) khusus dari IP `node-manager` (`192.168.56.103`).

### 2. Konfigurasi Firewall UFW pada `node-manager`
<img width="751" height="1018" alt="WhatsApp Image 2026-12-17 at 01 25 27" src="https://github.com/user-attachments/assets/02657414-fb7d-4de4-b5f7-40fce02d8501" />

* **File:** `02-ufw-manager.jpeg` (`WhatsApp Image 2026-12-17 at 01.25.27.jpeg`)
* **Keterangan:** Konfigurasi UFW di `node-manager` (`192.168.56.103`) dengan kebijakan default `deny incoming` dan `allow outgoing`. Port `22/tcp` dan `3002/tcp` dibuka dari mana saja, sementara port Swarm (`2377/tcp`, `7946/tcp`, `7946/udp`, `4789/udp`) dibuka khusus dari IP `node-worker` (`192.168.56.104`).

### 3. Inisialisasi Klaster Docker Swarm
<img width="931" height="204" alt="WhatsApp Image 2026-12-17 at 01 29 42" src="https://github.com/user-attachments/assets/49df1449-29f6-4182-b863-52f4189e4835" />

* **File:** `03-swarm-init.jpeg` (`WhatsApp Image 2026-12-17 at 01.29.42.jpeg`)
* **Keterangan:** Inisialisasi klaster Swarm pada `node-manager` menggunakan perintah `docker swarm init --advertise-addr 192.168.56.103`, menghasilkan token join untuk `node-worker`.

### 4. Label Node, Overlay Network, dan Status Klaster (`docker node ls`)
<img width="935" height="308" alt="WhatsApp Image 2026-12-17 at 01 29 52" src="https://github.com/user-attachments/assets/37d65549-f502-4303-adad-eafc66cdffbb" />

* **File:** `04-node-ls-network.jpeg` (`WhatsApp Image 2026-12-17 at 01.29.52.jpeg`)
* **Keterangan:** Penambahan label `role=manager` & `storage=true` pada `node-manager`, serta `role=worker` pada `node-worker`. Pembuatan overlay network `laundry-net` (`--driver overlay --attachable`). Hasil `docker node ls` menunjukkan kedua node (`node-manager` sebagai *Leader* dan `node-worker`) berstatus **Ready** dan **Active**.

### 5. Bergabungnya `node-worker` ke Klaster Swarm
<img width="926" height="113" alt="WhatsApp Image 2026-12-17 at 01 30 10" src="https://github.com/user-attachments/assets/01989c5d-f54e-4147-9377-c44f8f8855b4" />

* **File:** `05-worker-join.jpeg` (`WhatsApp Image 2026-12-17 at 01.30.10.jpeg`)
* **Keterangan:** Pengaturan hostname menjadi `node-worker` dan eksekusi `docker swarm join` ke `192.168.56.103:2377`. Muncul pesan konfirmasi `This node joined a swarm as a worker.`

### 6. Pengujian Akses HTTP & Konektivitas Antar-Container
<img width="871" height="606" alt="WhatsApp Image 2026-12-17 at 01 36 24 (1)" src="https://github.com/user-attachments/assets/5801f4c7-253c-4037-8b8c-20f057eab580" />

* **File:** `06-curl-ping-test.jpeg` (`WhatsApp Image 2026-12-17 at 01.36.24 (1).jpeg`)
* **Keterangan:** Verifikasi akses aplikasi `laundry-app` (port `3002`) melalui `curl -I` ke `192.168.56.103:3002` dan `192.168.56.104:3002`, keduanya mengembalikan status **`HTTP/1.1 200 OK`**. Uji `ping postgres` dari dalam container aplikasi berhasil ke IP internal overlay (`10.0.1.2`) dengan **0% packet loss**.

### 7. Status Awal Service & Distribusi Task (`docker stack ps`)
<img width="931" height="251" alt="WhatsApp Image 2026-12-17 at 01 36 24" src="https://github.com/user-attachments/assets/29ecc7ed-2c1f-49aa-9ed8-868748f51746" />

* **File:** `07-stack-services-awal.jpeg` (`WhatsApp Image 2026-12-17 at 01.36.24.jpeg`)
* **Keterangan:** Menunjukkan `laundry_laundry-app` berjalan **2/2** (tersebar 1 replika di `node-manager` dan 1 replika di `node-worker`) dan `laundry_postgres` berjalan **1/1** di `node-manager`.

### 8. Perbaikan Image MinIO & Seluruh Stack Running (100%)
<img width="942" height="671" alt="WhatsApp Image 2026-12-17 at 01 42 50" src="https://github.com/user-attachments/assets/0a8e05be-c27a-4dc4-9327-545449a33be6" />

* **File:** `08-stack-running-semua.jpeg` (`WhatsApp Image 2026-12-17 at 01.42.50.jpeg`)
* **Keterangan:** Pembaruan image MinIO ke `chainguard/minio:latest` pada `docker-stack.yml` dan deployment ulang stack `laundry`. Hasil akhir `docker stack services laundry` dan `docker stack ps laundry` membuktikan seluruh layanan berstatus **Running** penuh:
  * `laundry_laundry-app`: **2/2 Running** (`node-manager` & `node-worker`)
  * `laundry_minio`: **1/1 Running** (`node-manager`)
  * `laundry_postgres`: **1/1 Running** (`node-manager`)
 
### 9. Pembersihan Port UFW (Hapus 8080 & 91)
<img width="725" height="567" alt="Screenshot 2026-12-17 121550" src="https://github.com/user-attachments/assets/67c6b44f-344b-4d8e-bf98-a2c34e1165d5" />

* **Keterangan:** Menghapus aturan UFW yang tidak terpakai (`8080/tcp` dan `91/tcp`) pada `node-manager` sehingga hanya port SSH (`22/tcp`), aplikasi (`3002/tcp`), dan port klaster Docker Swarm (`2377/tcp`, `7946/tcp & udp`, `4789/udp`) yang terbuka.

### 10. Inspect Overlay Network `laundry-net`
<img width="848" height="689" alt="Screenshot 2026-12-17 121617" src="https://github.com/user-attachments/assets/ae0327d6-529a-4b68-b263-830cd45a750c" />

* **Keterangan:** Verifikasi konfigurasi overlay network `laundry-net` beserta subnet dan container yang terhubung di kedua node.

### 11. Uji Failover / Drain Node (`node-worker`)
<img width="1448" height="490" alt="image" src="https://github.com/user-attachments/assets/6535b21b-efaa-42e7-b267-b224400079fe" />

* **Keterangan:** Mengubah status `node-worker` menjadi `drain` sehingga seluruh replika `laundry_laundry-app` otomatis berpindah ke `node-manager`. Pengujian `curl -I http://192.168.56.103:3002` tetap mengembalikan `HTTP/1.1 200 OK`, lalu `node-worker` dikembalikan ke status `active`.

### 12. Bukti Berhasil mengakses link web
<img width="1681" height="555" alt="Screenshot 2026-12-17 130459" src="https://github.com/user-attachments/assets/0cedc2eb-bf46-4b86-9dd5-07ae2813fb08" />


