# 📊 PlusMinus — Personal Finance Tracker App

<p align="center">
  <img src="plusminus_app_mockup.png" alt="PlusMinus App Dashboard Mockup" width="100%" />
</p>

**PlusMinus** adalah aplikasi pencatatan keuangan pribadi modern berbasis mobile (Android & iOS). Aplikasi ini dirancang untuk memudahkan pengguna melacak **pemasukan (+ Plus)** dan **pengeluaran (- Minus)** secara real-time, menyajikan analisis statistik yang informatif, serta memiliki antarmuka yang bersih, responsif, dan dinamis dengan animasi yang halus.

---

## 🚀 Fitur Utama

- **Dashboard Finansial:** Ringkasan saldo total, total pemasukan, dan total pengeluaran bulanan.
- **Visualisasi Statistik Interaktif:** 
  - **Pie Chart:** Analisis persentase pengeluaran berdasarkan kategori.
  - **Bubble Chart:** Visualisasi pengeluaran dinamis untuk membantu menganalisis kategori yang paling dominan.
- **Pencatatan Transaksi Cepat:** Tambah dan hapus transaksi (pemasukan & pengeluaran) dengan memilih kategori, catatan tambahan, dan nominal.
- **Sistem Warna Kategori Terpusat:** Penandaan warna visual yang konsisten untuk setiap kategori (`getCategoryColor`) di seluruh halaman aplikasi.
- **Autentikasi Aman:** 
  - Pendaftaran & masuk akun lokal menggunakan **JWT (JSON Web Token)** dan enkripsi **bcrypt**.
  - Integrasi login cepat via **Google OAuth**.
  - Pembatasan laju request (**Express Rate Limit**) pada endpoint sensitif untuk keamanan optimal.
- **Navigasi Intuitif:** Tab bar modern yang rapi menggunakan set ikon dari Phosphor & Lucide.

---

## 🛠️ Tech Stack

Aplikasi ini dibagi menjadi dua bagian: **Mobile App (Frontend)** dan **Express API (Backend)**.

### 📱 Frontend (Mobile App)
* **Framework Utama:** [React Native](https://reactnative.dev/) dengan [Expo](https://expo.dev/) (SDK 54)
* **Routing & Navigasi:** Expo Router (File-based routing)
* **Bahasa Pemrograman:** TypeScript
* **Animasi:** [Moti](https://moti.fyi/) & React Native Reanimated (micro-animations & transitions)
* **Grafik & Data:** [React Native Gifted Charts](https://github.com/Abhinandan-Kushwaha/react-native-gifted-charts)
* **Penyimpanan Lokal:** Expo Secure Store (untuk menyimpan token JWT secara aman)
* **Ikon:** Phosphor React Native & Lucide React Native
* **HTTP Client:** Axios

### ⚙️ Backend (API Server)
* **Runtime Environment:** [Node.js](https://nodejs.org/) dengan [Express.js](https://expressjs.com/)
* **Database ORM:** [Prisma ORM](https://www.prisma.io/)
* **Database Engine:** MySQL
* **Autentikasi & Keamanan:**
  - JSON Web Token (JWT) untuk session tokens.
  - `bcrypt` untuk enkripsi password.
  - `express-rate-limit` untuk perlindungan dari serangan brute-force.
  - Google Auth Library untuk memverifikasi Google Token ID.
* **Development Tool:** Nodemon (auto-restart server saat code berubah)

---

## 💻 Cara Install & Run

### 📋 Prasyarat (Prerequisites)
Sebelum memulai, pastikan perangkat Anda sudah terinstal:
- [Node.js](https://nodejs.org/) (versi LTS terbaru direkomendasikan)
- [MySQL Server](https://www.mysql.com/) (atau via XAMPP/Laragon)
- Smartphone fisik dengan aplikasi [Expo Go](https://expo.dev/go) (tersedia di Play Store/App Store) atau emulator Android/iOS.

---

### 1. Konfigurasi & Menjalankan Backend

1. **Masuk ke direktori backend:**
   ```bash
   cd plusminus-backend
   ```

2. **Instal dependensi:**
   ```bash
   npm install
   ```

3. **Konfigurasi Environment Variables (`.env`):**
   Buat file bernama `.env` di dalam direktori `plusminus-backend/` dan sesuaikan nilainya:
   ```env
   # Koneksi Database MySQL
   DATABASE_URL="mysql://root:@localhost:3306/plusminus_db"

   # Secret Key JWT untuk enkripsi token
   JWT_SECRET="isi-dengan-secret-key-pilihanmu"

   # Google Client ID (jika menggunakan login Google)
   GOOGLE_CLIENT_ID="your-google-oauth-client-id"
   ```

4. **Siapkan Database MySQL:**
   - Jalankan MySQL server Anda (misalnya melalui XAMPP Control Panel).
   - Buat database baru bernama `plusminus_db` melalui phpMyAdmin atau SQL Client Anda.
   - Sinkronisasi schema database menggunakan Prisma:
     ```bash
     npx prisma db push
     ```

5. **Jalankan API Server:**
   - Untuk mode **Development** (dengan auto-reload):
     ```bash
     npm run dev
     ```
   - Untuk mode **Production**:
     ```bash
     npm start
     ```
   - Server akan berjalan di `http://localhost:3000`.

---

### 2. Konfigurasi & Menjalankan Frontend (PlusMinus-app)

1. **Masuk ke direktori app:**
   ```bash
   cd ../PlusMinus-app
   ```

2. **Instal dependensi:**
   ```bash
   npm install
   ```

3. **Konfigurasi Alamat API (`constants/config.ts`):**
   Buka file [constants/config.ts](file:///c:/xampp/htdocs/rasid/aplikasi%20plusminus/PlusMinus-app/constants/config.ts) dan sesuaikan `API_BASE_URL` dengan alamat IP lokal komputer Anda agar smartphone fisik / emulator dapat mengakses backend:
   ```typescript
   // Ubah IP di bawah sesuai dengan IP Address komputer/laptop Anda di jaringan WiFi yang sama
   export const API_BASE_URL = 'http://192.168.x.x:3000';
   
   export const GOOGLE_WEB_CLIENT_ID = 'your-google-oauth-client-id';
   ```
   > 💡 *Catatan: Jika menjalankan di Emulator Android, Anda juga bisa menggunakan `http://10.0.2.2:3000`.*

4. **Jalankan Aplikasi Expo:**
   ```bash
   npx expo start
   ```

5. **Hubungkan Perangkat:**
   - **Expo Go (Smartphone Fisik):** Buka aplikasi Expo Go, kemudian scan QR Code yang tampil di terminal. Pastikan smartphone dan laptop Anda terhubung ke jaringan Wi-Fi yang sama.
   - **Android Emulator:** Tekan tombol `a` di terminal.
   - **iOS Simulator:** Tekan tombol `i` di terminal.

---

## 🎨 Kode Warna Kategori yang Konsisten

Untuk konsistensi visual, aplikasi ini menggunakan palet warna terstandarisasi untuk setiap kategori transaksi:

| Kategori | Warna | Hex Code |
| :--- | :--- | :--- |
| **Makanan** | 🔴 Merah | `#EF5350` |
| **Transportasi** | 🟠 Oranye | `#FF9800` |
| **Belanja** | 🟣 Ungu | `#AB47BC` |
| **Tagihan** | 🔵 Biru | `#29B6F6` |
| **Hiburan** | 🟢 Hijau | `#66BB6A` |
| **Kesehatan** | 🩷 Pink | `#EC407A` |
| **Pendidikan** | 🟡 Amber | `#FFA726` |
| **Gaji** | 🩵 Teal | `#26A69A` |
| **Bonus** | 💜 Deep Purple | `#7E57C2` |
| **Freelance** | 💙 Light Blue | `#42A5F5` |
| **Investasi** | 🩵 Cyan | `#26C6DA` |

---

## ⚙️ Lisensi & Kontribusi

Proyek ini dibangun untuk tujuan portofolio dan pencatatan keuangan pribadi secara mandiri. Kontribusi dalam bentuk bug report, perbaikan bug, atau penambahan fitur baru (seperti *date picker*, *edit transaction*, dll.) sangat diapresiasi!
