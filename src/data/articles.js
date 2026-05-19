export const articles = [
  {
    id: "install-docker-ubuntu",
    title: "Cara Install Docker di Ubuntu 22.04 / 24.04",
    summary: "Panduan lengkap langkah demi langkah menginstal Docker Engine di sistem operasi Ubuntu.",
    category: "DevOps",
    date: "2024-05-12",
    readTime: "5 min read",
    author: "Admin",
    content: `
# Panduan Lengkap Install Docker di Ubuntu

Docker adalah platform terbuka yang memungkinkan developer untuk membangun, mengirim, dan menjalankan aplikasi di dalam container. Menggunakan container memastikan bahwa aplikasi bekerja seragam terlepas dari lingkungan di mana ia dijalankan.

Artikel ini akan memandu Anda cara menginstal Docker Engine di Ubuntu.

## Prasyarat
- Server dengan OS Ubuntu 22.04 atau yang lebih baru.
- Akses root atau user dengan hak akses \`sudo\`.

## Langkah 1: Update Sistem
Sebelum memulai instalasi, pastikan semua paket di sistem Anda up-to-date.
\`\`\`bash
sudo apt update
sudo apt upgrade -y
\`\`\`

## Langkah 2: Install Dependensi yang Diperlukan
Docker membutuhkan beberapa paket agar apt bisa menggunakan repositori melalui HTTPS.
\`\`\`bash
sudo apt install apt-transport-https ca-certificates curl software-properties-common -y
\`\`\`

## Langkah 3: Tambahkan GPG Key Resmi Docker
Tambahkan GPG key dari Docker untuk memastikan keaslian paket yang akan diunduh.
\`\`\`bash
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
\`\`\`

## Langkah 4: Tambahkan Repositori Docker
Selanjutnya, tambahkan repositori Docker ke dalam daftar sumber APT.
\`\`\`bash
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
\`\`\`

## Langkah 5: Install Docker Engine
Update kembali indeks paket dan instal Docker.
\`\`\`bash
sudo apt update
sudo apt install docker-ce docker-ce-cli containerd.io -y
\`\`\`

## Langkah 6: Verifikasi Instalasi
Pastikan Docker telah berjalan dengan baik.
\`\`\`bash
sudo systemctl status docker
\`\`\`
Jika instalasi berhasil, Anda akan melihat status \`active (running)\`.

### (Opsional) Menjalankan Docker Tanpa Sudo
Jika Anda tidak ingin selalu mengetikkan \`sudo\` saat menjalankan perintah Docker, tambahkan user Anda ke grup \`docker\`:
\`\`\`bash
sudo usermod -aG docker \${USER}
\`\`\`
Setelah itu, silakan *logout* dan *login* kembali agar perubahan ini aktif.

## Kesimpulan
Selamat! Anda telah berhasil menginstal Docker di mesin Ubuntu Anda. Sekarang Anda siap untuk mulai menggunakan containerisasi untuk mendeploy aplikasi Anda.
    `
  },
  {
    id: "pengenalan-kubernetes",
    title: "Pengenalan Kubernetes (K8s) untuk Pemula",
    summary: "Memahami konsep dasar orkestrasi container menggunakan Kubernetes.",
    category: "Cloud",
    date: "2024-05-10",
    readTime: "8 min read",
    author: "Admin",
    content: `
# Pengenalan Kubernetes

Kubernetes adalah platform open-source untuk mengotomatisasi deployment, scaling, dan manajemen aplikasi yang dikontainerisasi.

## Konsep Dasar K8s
- **Pod**: Unit terkecil dalam Kubernetes yang menampung satu atau lebih container.
- **Node**: Mesin fisik atau virtual tempat berjalannya Pod.
- **Cluster**: Kumpulan Node yang dikelola oleh sebuah Master Node.

Tunggu tutorial selanjutnya untuk praktik langsung!
    `
  }
];
