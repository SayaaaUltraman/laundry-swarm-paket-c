# Perbandingan Stress Test k6 (Laundry Bersih Kilat)

| Jumlah Replika | Total Request | RPS Rata-rata | Latensi Rata-rata (avg) | Latensi p(95) | Latensi max | Error (http_req_failed) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 Replika | 3.253 | 69,13/s | 166,22 ms | 471,11 ms | 4,15 s | 0,00% (0/3253) |
| 3 Replika | 3.211 | 68,61/s | 178,33 ms | 498,81 ms | 4,42 s (req) / 8,24 s (iter) | 0,00% (0/3211) |
| 5 Replika | 3.302 | 70,09/s | 158,54 ms | 454,59 ms | 3,15 s | 0,00% (0/3302) |

## Analisis Singkat
- Pada kondisi stabil, throughput berada di kisaran ~68,6–70,1 req/s dengan 0,00% error di 1, 3, maupun 5 replika.
- Penambahan replika tidak menaikkan RPS secara signifikan karena skenario memakai sleep(1) per VU, endpoint /health ringan, serta trafik melalui jalur Tailscale (100.124.115.43:3002).
- Sempat terjadi kegagalan koneksi TCP (connectex) pada percobaan sebelumnya sebelum kondisi jaringan/layanan kembali normal.
