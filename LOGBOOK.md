# Logbook Proyek — Laundry Bersih Kilat (Paket C)

| Tanggal | Anggota | Peran | Aktivitas | Bukti / Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| 2026-12-17 | Muhammad Faathir Idris | Anggota 1 (Infrastruktur) | Setup Docker Swarm 2 node (`node-manager` & `node-worker`), overlay network `laundry-net`, UFW, akses Tailscale (`100.124.115.43`), dan stack awal (`nginx:alpine`). | `bukti/Screenshot 2026-12-17 130459.png`, `docker-stack.yml`, `README.md` |
| 2026-12-17 | Dewipurnama Ilmiati | Anggota 3 (Pengujian & Docs) | Instalasi Tailscale, verifikasi akses repo & bukti awal, serta pembuatan `LOGBOOK.md`. | Commit `LOGBOOK.md` |
| 2026-12-17 | Muh. Rifyal Alkasyap | Anggota 2 (Aplikasi & Deploy) | Multi-stage non-root Dockerfile, update `server.js` (hostname `/health` & nota per cabang), update `docker-stack.yml` (Docker Secrets, `rollback_config`, resource limits), serta dokumentasi `BUGS.md` & bukti verifikasi | Commit `14d5fbc..ed1d02d`, `BUGS.md`, `bukti/swarm-services.txt`, `bukti/health-multi-hostname.txt`, `bukti/non-root-user.txt` |
