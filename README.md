# Amerta Studio Booth — Admin Control Panel

**Product:** Amerta Studio Booth  
**Brand:** Amerta Studio  
**Developed by:** JGK System  

Repository ini berisi antarmuka **Admin Control Panel** untuk **Amerta Studio Booth** (React + TypeScript + Vite + Tailwind CSS v4 + Zustand).

## Fitur Utama
- **Ikhtisar & Omset (`/admin/dashboard`)** — Ringkasan finansial, metrik sesi, tren penjualan, & ekspor laporan PDF.
- **Device Monitoring (`/admin/device-monitoring`)** — Telemetri kamera, printer, Mini PC, dan peta lokasi booth.
- **Data Pelanggan (`/admin/customers`)** — Daftar sesi pelanggan & softfile.
- **Riwayat Cetak (`/admin/print-history`)** — Log job cetak & aksi reprint.
- **Booth Builder CMS (`/admin/builder/*`)** — Editor frame & slot foto, layout & alur layar (Live Booth Simulator), studio filter & 3D LUT (`.cube`), branding masthead, serta paket & harga.
- **Pengaturan Studio (`/admin/settings`)** — Konfigurasi tarif, kamera, printer, dan voucher.

## Menjalankan Secara Lokal

```bash
npm install
cp .env.example .env
npm run dev
```

## Build Produksi

```bash
npm run lint
npm run build
```
