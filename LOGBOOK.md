# Logbook Proyek — Laundry Bersih Kilat (Paket C)

| Tanggal | Anggota | Peran | Aktivitas | Bukti / Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| 2026-12-17 | Muhammad Faathir Idris | Anggota 1 (Infrastruktur) | Setup Docker Swarm 2 node (`node-manager` & `node-worker`), overlay network `laundry-net`, UFW, akses Tailscale (`100.124.115.43`), dan stack awal (`nginx:alpine`). | `bukti/Screenshot 2026-12-17 130459.png`, `docker-stack.yml`, `README.md` |
| 2026-12-17 | Dewipurnama Ilmiati | Anggota 3 (Pengujian & Docs) | Instalasi Tailscale, verifikasi akses repo & bukti awal, serta pembuatan `LOGBOOK.md`. | Commit `LOGBOOK.md` |
| 2026-12-17 | Muh. Rifyal Alkasyap | Anggota 2 (Aplikasi & Deploy) | Multi-stage non-root Dockerfile, update `server.js` (hostname `/health` & nota per cabang), update `docker-stack.yml` (Docker Secrets, `rollback_config`, resource limits), serta dokumentasi `BUGS.md` & bukti verifikasi | Commit `14d5fbc..ed1d02d`, `BUGS.md`, `bukti/swarm-services.txt`, `bukti/health-multi-hostname.txt`, `bukti/non-root-user.txt` |

## Pengujian & Validasi Anggota 3 (Resiliensi, Rolling Update & Nota MinIO)
- **Self-healing (`docker kill`)**: Menghentikan container `31c19cf14248` (`10:36:48.437`); Swarm memulihkan replika ke `Running` (`hs2o1oe97igmdi39ii1xy6se2`) dan `/health` tetap merespons `HTTP 200 OK` (`db: connected`).
- **Rolling update (`docker service update --force`)**: Konvergensi `3/3 tasks` (`10:41:06.287`) berjalan tanpa gagal (`OK=146 FAIL=0`).
- **Pesanan lintas cabang & rotasi replika**: Pesanan `CBG-A` dan `CBG-B` menghasilkan nota unik di bucket `laundry-order` dan tercatat di tiga hostname replika (`bf542f321e87`, `808276d1ecb9`, `f77a533b0edc`).
