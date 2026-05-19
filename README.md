# Projek Artikel

Aplikasi web artikel berbasis React + Vite dengan fitur autentikasi Firebase, panel admin, dan manajemen konten.

## Fitur

- Baca dan jelajahi artikel
- Autentikasi pengguna (login & register) via Firebase
- Panel admin untuk membuat dan mengelola artikel
- Manajemen pengguna
- Tampilan responsif

## Tech Stack

- **Frontend:** React 19, React Router, Vite
- **Auth & Database:** Firebase
- **Styling:** CSS
- **Server:** Nginx (via Docker)

---

## Menjalankan dengan Docker

Cara paling mudah tanpa perlu install Node.js atau dependensi apapun.

### Prasyarat

- [Docker](https://www.docker.com/products/docker-desktop) sudah terinstall

### Pull dan jalankan image

```bash
docker run -p 3000:80 renmher/projek:latest
```

Buka browser ke `http://localhost:3000`

### Menjalankan di background

```bash
docker run -d -p 3000:80 --name projek-artikel renmher/projek:latest
```

Untuk menghentikan:
```bash
docker stop projek-artikel
```

---

## Menjalankan secara lokal (Development)

### Prasyarat

- Node.js 20+
- npm

### Instalasi

```bash
# Clone repository
git clone https://github.com/renmher/projek_artikel.git
cd projek_artikel

# Install dependensi
npm install

# Salin file environment
cp .env.local.example .env.local
# Isi dengan konfigurasi Firebase kamu
```

### Konfigurasi Firebase

Buat project di [Firebase Console](https://console.firebase.google.com), lalu isi file `.env.local`:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

### Jalankan dev server

```bash
npm run dev
```

Buka `http://localhost:5173`

---

## Build Docker Image Sendiri

```bash
# Clone repo
git clone https://github.com/renmher/projek_artikel.git
cd projek_artikel

# Build image
docker build -t projek-artikel .

# Jalankan
docker run -p 3000:80 projek-artikel
```

---

## Docker Hub

Image tersedia di: [hub.docker.com/r/renmher/projek](https://hub.docker.com/r/renmher/projek)

```bash
docker pull renmher/projek:latest
```
