# MoneyNest - Personal Finance Management App

Aplikasi pengelolaan keuangan pribadi MoneyNest yang dibuat dengan SvelteKit dan Tailwind CSS. MoneyNest adalah sarang keuangan pribadi Anda yang memungkinkan pengelolaan transaksi keuangan, kategori, dan target keuangan dengan mudah.

## ✨ Fitur-fitur Utama

### 1. 📊 Dashboard Ringkasan Keuangan
- Total pemasukan, pengeluaran, dan saldo saat ini
- Diagram pie chart untuk kategori pengeluaran dan pemasukan
- Ringkasan keuangan bulanan
- Transaksi terbaru
- Aksi cepat (tambah transaksi, kelola kategori, export data)

### 2. 💰 Pencatatan Transaksi
- Form input transaksi lengkap (tipe, jumlah, kategori, tanggal, catatan)
- Filter transaksi berdasarkan tanggal, tipe, kategori, dan pencarian
- Edit dan hapus transaksi
- Pagination untuk daftar transaksi
- Data disimpan di localStorage

### 3. 🏷️ Manajemen Kategori
- Tambah, edit, dan hapus kategori transaksi
- Kategori default: Gaji, Freelance, Makan, Transportasi, dll.
- Warna kustom untuk setiap kategori
- Tipe kategori: Pemasukan, Pengeluaran, atau Keduanya
- Perlindungan penghapusan kategori yang masih digunakan

### 4. 📋 Riwayat Transaksi
- Tampilkan semua transaksi dengan filter lengkap
- Filter berdasarkan:
  - Rentang tanggal
  - Jenis transaksi (pemasukan/pengeluaran)
  - Kategori
  - Pencarian teks
- Statistik jumlah transaksi

### 5. 🎯 Target Keuangan & Pengingat
- Target tabungan bulanan/tahunan
- Batas pengeluaran per kategori
- Progress bar untuk setiap target
- Notifikasi jika batas terlampaui
- Status aktif/nonaktif untuk target

### 6. ⚙️ Pengaturan & Manajemen Data
- Export data ke file JSON
- Import data dari file backup
- Statistik aplikasi
- Hapus semua data dengan konfirmasi

## 🛠️ Teknologi yang Digunakan

- **Framework:** SvelteKit
- **Styling:** Tailwind CSS
- **Charts:** Chart.js dengan svelte-chartjs
- **Data Storage:** localStorage (browser)
- **Type Safety:** TypeScript
- **Build Tool:** Vite

## 📁 Struktur Proyek

```
projek-1/
├── src/
│   ├── lib/
│   │   ├── components/
│   │   │   ├── Chart.svelte              # Komponen grafik
│   │   │   ├── Navigation.svelte         # Navigasi utama
│   │   │   ├── TransactionForm.svelte    # Form transaksi
│   │   │   └── TransactionTable.svelte   # Tabel transaksi
│   │   ├── stores.ts                     # Svelte stores & localStorage
│   │   ├── types.ts                      # Type definitions
│   │   └── utils.ts                      # Utility functions
│   ├── routes/
│   │   ├── +layout.svelte               # Layout utama
│   │   ├── +page.svelte                 # Dashboard
│   │   ├── transaksi/
│   │   │   └── +page.svelte            # Halaman transaksi
│   │   ├── kategori/
│   │   │   └── +page.svelte            # Halaman kategori
│   │   └── pengaturan/
│   │       └── +page.svelte            # Halaman pengaturan
│   ├── app.css                          # Global styles
│   └── app.html                         # HTML template
├── package.json                         # Dependencies
├── tailwind.config.js                   # Tailwind configuration
├── postcss.config.js                    # PostCSS configuration
├── svelte.config.js                     # SvelteKit configuration
├── vite.config.js                       # Vite configuration
└── tsconfig.json                        # TypeScript configuration
```

## 🚀 Cara Menjalankan Proyek

### Persyaratan
- Node.js 18+ 
- npm atau yarn

### Langkah-langkah

1. **Clone atau download proyek ini**
   ```bash
   # Jika belum ada, buat folder baru dan copy semua file
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Jalankan development server**
   ```bash
   npm run dev
   ```

4. **Akses aplikasi**
   - Buka browser dan kunjungi: `http://localhost:5173`
   - Aplikasi akan tersedia dengan hot reload

### Build untuk Production

```bash
# Build aplikasi
npm run build

# Preview build
npm run preview
```

## 🎯 Panduan Penggunaan

### 1. Memulai
- Akses dashboard untuk melihat ringkasan keuangan
- Tambah kategori sesuai kebutuhan di halaman "Kategori"
- Mulai mencatat transaksi di halaman "Transaksi"

### 2. Menambah Transaksi
- Pilih tipe: Pemasukan atau Pengeluaran
- Masukkan jumlah dalam Rupiah
- Pilih kategori yang sesuai
- Tambahkan deskripsi dan catatan (opsional)

### 3. Mengatur Target Keuangan
- Buka halaman "Pengaturan"
- Tambah target tabungan atau batas pengeluaran
- Pantau progress di dashboard dan pengaturan

### 4. Export/Import Data
- Export: Unduh data sebagai file JSON untuk backup
- Import: Upload file backup untuk restore data

## 🎨 Kustomisasi

### Warna Tema
Edit file `tailwind.config.js` untuk mengubah warna tema:

```javascript
colors: {
  'finance-primary': '#059669',    // Hijau utama
  'finance-secondary': '#10b981',  // Hijau sekunder
  'finance-accent': '#3b82f6',     // Biru aksen
  // ... lainnya
}
```

### Kategori Default
Edit file `src/lib/stores.ts` pada bagian `defaultCategories` untuk mengubah kategori bawaan.

## 📱 Fitur yang Akan Datang

- [ ] Mode gelap (dark mode)
- [ ] Notifikasi push untuk pengingat
- [ ] Export ke PDF/Excel
- [ ] Grafik tren bulanan/tahunan
- [ ] Integrasi dengan bank API
- [ ] Aplikasi mobile (PWA)
- [ ] Multi-user dengan login

## 🐛 Troubleshooting

### Masalah Umum

1. **Data hilang setelah refresh**
   - Pastikan localStorage tidak diblokir browser
   - Cek apakah mode incognito sedang aktif

2. **Chart tidak muncul**
   - Pastikan ada data transaksi yang sudah dicatat
   - Periksa console browser untuk error

3. **Build error**
   - Hapus folder `node_modules` dan `package-lock.json`
   - Jalankan `npm install` ulang

## 🤝 Kontribusi

Silakan berkontribusi dengan:
1. Fork proyek ini
2. Buat feature branch
3. Commit perubahan
4. Push ke branch
5. Buat Pull Request

## 📄 Lisensi

Proyek ini menggunakan lisensi MIT. Silakan gunakan dan modifikasi sesuai kebutuhan.

## 📞 Dukungan

Jika mengalami masalah atau memiliki pertanyaan, silakan:
- Buat issue di repository
- Email: [email-support]
- Documentation: [link-docs]

---

**Selamat mengelola keuangan dengan MoneyNest! 🏠💰**