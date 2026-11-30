# 🛡️ ExamGuard Web

**ExamGuard Web** adalah sistem pengawas ujian berbasis web dan **Progressive Web App (PWA)** yang dirancang untuk menjaga integritas pelaksanaan ujian berbasis Google Form di perangkat siswa (Android, iOS, maupun Desktop) serta memantau status peserta secara _real-time_ oleh pengawas.

---

## ✨ Fitur Utama

### 👨‍🎓 Mode Siswa

- **Konfigurasi Otomatis via Tautan/QR:** Siswa dapat memindai QR Code atau membuka tautan ujian dari pengawas yang otomatis memuat URL Google Form ke dalam aplikasi.
- **Pelacakan ruangan via Parameter URL:** Mendukung parameter `?ruangan=` (contoh: `?ruangan=1`) dan `&status=terblokir` yang tersinkronisasi secara otomatis dengan status sesi siswa.
- **Sistem Penguncian Otomatis (_Anti-Cheat_):**
  - Deteksi keluar dari mode Layar Penuh (_Fullscreen_).
  - Deteksi perpindahan tab atau membuka aplikasi lain (`visibilitychange`).
  - Deteksi mode Layar Terbelah (_Split Screen_) dan perpindahan fokus jendela (`blur` & `resize`).
  - Pemblokiran tombol pintas (_Inspect Element_, _Refresh_, _View Source_) dan klik kanan selama ujian berlangsung.
- **Persistensi Sesi:** Jika aplikasi ditutup paksa atau dimuat ulang saat ujian berlangsung, sesi akan otomatis terkunci dan mencatat pelanggaran pada riwayat.
- **Buka Kunci Pengawas:** Layar terkunci hanya dapat dibuka kembali menggunakan PIN/QR Code otorisasi dari pengawas.

### 🧑‍🏫 Mode Pengawas (`/pengawas`)

- **Generator Tautan & QR Code Ujian:** Mengonversi link Google Form menjadi tautan terenkripsi (`#exam=...`) dan QR Code siap pindai.
- **Pemantauan _Real-Time_ Multi-ruangan:** Memantau daftar siswa yang sedang aktif mengerjakan (`active`) maupun yang sedang terblokir (`locked`) berdasarkan ruangan secara langsung.
- **Arsitektur Multi-Database Firebase:** Mendukung pemisahan beban _Firebase Realtime Database_ berdasarkan ruangan untuk menjaga performa dan batas koneksi tetap optimal saat ujian massal.

### 📱 Dukungan PWA & Android APK

- Dapat diinstal langsung ke layar utama (_Add to Home Screen_) di Android dan iOS dalam mode layar penuh (_standalone_).
- Siap dikemas menjadi file `.apk` menggunakan **PWABuilder** untuk didistribusikan secara mudah melalui grup WhatsApp.

---

## 🛠️ Teknologi yang Digunakan

- **Frontend:** React + Vite
- **Styling:** Tailwind CSS (`@tailwindcss/vite`)
- **Database _Real-Time_:** Firebase Realtime Database
- **QR Scanner & Generator:** `html5-qrcode`
- **PWA:** `vite-plugin-pwa` (Workbox)
- **Hosting:** Vercel

---

## 🚀 Instalasi & Pengembangan Lokal

1. **Clone repositori ini:**

   ```bash
   git clone https://github.com/username-anda/examguard-web.git
   cd examguard-web
   ```

2. **Instal dependensi:**

   ```bash
   npm install
   ```

3. **Konfigurasi Firebase:**
   Pastikan kredensial dan pemetaan database per ruangan telah diatur di dalam file `src/utils/firebase.js`.

4. **Jalankan server pengembangan:**

   ```bash
   npm run dev
   ```

5. **Build untuk produksi:**
   ```bash
   npm run build
   ```

---

## 📂 Struktur Proyek

```text
examguard-web/
├── public/
│   ├── pwa-192x192.png        # Ikon PWA standar
│   └── pwa-512x512.png        # Ikon PWA resolusi tinggi
├── src/
│   ├── components/            # Komponen UI (Lobby, Workspace, LockOverlay, Pengawas)
│   ├── hooks/                 # Custom hooks (pemuatan script eksternal)
│   ├── utils/                 # Helper ujian & konfigurasi multi-database Firebase
│   ├── App.jsx                # Logika utama sesi, keamanan, & sinkronisasi URL/Firebase
│   └── main.jsx               # Entry point aplikasi
├── index.html                 # Meta tag PWA & judul halaman
├── vercel.json                # Konfigurasi rewrite routing SPA (/pengawas)
└── vite.config.js             # Konfigurasi Vite, Tailwind, & VitePWA
```

---

## 📲 Panduan Distribusi ke Siswa

### 1. Menggunakan Tautan PWA (Android & iOS)

Bagikan URL aplikasi (`https://examguard-web.vercel.app`) ke grup WhatsApp:

- **Android (Chrome):** Buka tautan $\rightarrow$ ketuk menu titik tiga $\rightarrow$ pilih **Instal Aplikasi / Tambahkan ke Layar Utama**.
- **iPhone/iPad (Safari):** Buka tautan $\rightarrow$ ketuk ikon **Bagikan (Share)** $\rightarrow$ pilih **Tambah ke Layar Utama**.

### 2. Menggunakan File `.apk` (Khusus Android)

1. Buka [PWABuilder](https://www.pwabuilder.com/) dan masukkan URL produksi Vercel.
2. Pilih **Package for Stores** $\rightarrow$ **Android** $\rightarrow$ **Generate Package**.
3. Ekstrak file `.zip` yang diunduh, ambil file `ExamGuard.apk`, lalu bagikan ke grup WhatsApp siswa.

---

## ⚙️ Konfigurasi Environment (`.env`)

Buat file `.env` di root direktori proyek (pastikan file ini tercantum di `.gitignore` agar tidak ter-commit ke GitHub). Aplikasi ini membagi beban koneksi ke beberapa proyek **Firebase Realtime Database** berdasarkan kelompok ruangan (`1-2-3` dan `4-5-6`):

```env
# Password Akses Halaman Pengawas (/pengawas)
VITE_PROCTOR_PASSWORD=password_pengawas_anda

# Firebase Project 1 (Untuk Ruangan 1, 2, 3)
VITE_FIREBASE_1_API_KEY=your_api_key_1
VITE_FIREBASE_1_AUTH_DOMAIN=your_project_1.firebaseapp.com
VITE_FIREBASE_1_DATABASE_URL=https://your_project_1-default-rtdb.asia-southeast1.firebasedatabase.app
VITE_FIREBASE_1_PROJECT_ID=your_project_1
VITE_FIREBASE_1_STORAGE_BUCKET=your_project_1.appspot.com
VITE_FIREBASE_1_MESSAGING_SENDER_ID=your_sender_id_1
VITE_FIREBASE_1_APP_ID=your_app_id_1

# Firebase Project 2 (Untuk Ruangan 4, 5, 6)
VITE_FIREBASE_2_API_KEY=your_api_key_2
VITE_FIREBASE_2_AUTH_DOMAIN=your_project_2.firebaseapp.com
VITE_FIREBASE_2_DATABASE_URL=https://your_project_2-default-rtdb.asia-southeast1.firebasedatabase.app
VITE_FIREBASE_2_PROJECT_ID=your_project_2
VITE_FIREBASE_2_STORAGE_BUCKET=your_project_2.appspot.com
VITE_FIREBASE_2_MESSAGING_SENDER_ID=your_sender_id_2
VITE_FIREBASE_2_APP_ID=your_app_id_2

## ⚠️ Catatan Pelaksanaan Ujian

- Pastikan siswa sudah masuk (_login_) ke akun Google mereka di browser bawaan sebelum memulai ujian apabila Google Form mewajibkan _login_, atau nonaktifkan opsi wajib _login_ pada pengaturan Google Form dan gunakan kolom isian identitas (Nama & Kelas).
- Akses halaman pengawas dapat dibuka melalui tombol **Akses Pengawas** di bagian bawah halaman utama atau langsung mengakses rute `/pengawas`.
```
