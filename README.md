# Laundry Bersih Kilat — Infrastruktur Docker Swarm (Paket C)

Dokumentasi infrastruktur dan orkestrasi cluster Docker Swarm untuk proyek **Laundry Bersih Kilat** (tugas **Anggota 1**).

## 1. Arsitektur Cluster

Cluster berjalan di atas **2 node Ubuntu VM** pada VirtualBox dengan jaringan internal overlay Docker Swarm.

| Node | Role | IP Internal | Fungsi Utama |
| :--- | :--- | :--- | :--- |
| `node-manager` | Manager | `192.168.56.103` | Orkestrasi cluster, kontrol stack, penyimpanan (`storage=true`) |
| `node-worker` | Worker | `192.168.56.104` | Eksekusi replika aplikasi |

## 2. Jaringan & Keamanan (UFW Firewall)

* **Overlay Network:** `laundry-net` (external overlay network untuk komunikasi antar-service)
* **Port yang dibuka pada UFW:**
  * `22/tcp` — SSH
  * `2377/tcp` — Cluster management Docker Swarm
  * `7946/tcp` & `7946/udp` — Komunikasi antar-node
  * `4789/udp` — Overlay network traffic (VXLAN)
  * `3002/tcp` — Akses layanan `laundry-app`

## 3. Daftar Layanan (`docker-stack.yml`)

| Service | Image | Replicas | Catatan Konfigurasi |
| :--- | :--- | :---: | :--- |
| `postgres` | `postgres:15-alpine` | 1 | Database `laundry_db`, volume persisten `postgres_data`, constraint `node.labels.storage == true` |
| `minio` | `chainguard/minio:latest` | 1 | Object storage S3 (port API `9000`, console `9001`), volume `minio_data`, constraint `node.labels.storage == true` |
| `laundry-app` | `nginx:alpine` | 2 | Diekspos pada port `3002:80`, terhubung ke `postgres` dan `minio` melalui `laundry-net`, *rolling update* (`parallelism: 1`, `delay: 10s`) |

## 4. Cara Menjalankan Stack

Pastikan cluster Swarm sudah aktif, node penyimpanan sudah diberi label, dan overlay network `laundry-net` sudah dibuat:

```bash
# 1. Buat overlay network (jika belum ada)
docker network create --driver overlay --attachable laundry-net

# 2. Beri label storage pada node tujuan PostgreSQL & MinIO
docker node update --label-add storage=true <NAMA_NODE_STORAGE>

# 3. Deploy stack
docker stack deploy -c docker-stack.yml laundry

# 4. Verifikasi status node dan service
docker node ls
docker service ls
