# Dory-Agile-Project

---

# HiDoc: Big Solution for Your Health. 

---

HiDoc adalah platform kesehatan terpadu yang dirancang untuk mempermudah akses layanan medis dengan menghubungkan pasien, dokter, dan apotek dalam satu ekosistem digital yang praktis. Melalui platform ini, pasien bisa berkonsultasi secara *real-time* dengan dokter tepercaya, mendapatkan resep digital, hingga membeli obat di toko kesehatan yang stok dan tanggal kedaluwarsanya dikelola secara akurat oleh sistem. Fokus utama HiDoc adalah membangun transparansi dan kecepatan melalui fitur rekam medis terintegrasi dan pelacakan pesanan, sehingga proses berobat menjadi lebih cerdas, aman, dan efisien bagi semua orang.

---

Fitur dalam HiDoc
#### (Sisi User/Patient)
1.	Registrasi & Login:
Sign-up untuk user bisa sebagai patient atau doctor
2.	Cari Dokter (Search & Filter):
Mencari dokter berdasarkan nama atau kategori spesialisasi (Umum, Spesialis Anak, Kulit, dll).
3.	Detail Profil Dokter:
Melihat pengalaman kerja (tahun), almamater, dan nomor STR dokter.
4.	Chat/Konsultasi:
Antarmuka pesan teks untuk berkonsultasi dengan dokter secara real-time.
5.	Unggah Foto di Chat:
Mengirim gambar (misal: kondisi luka atau gejala fisik) saat sesi chat berlangsung.
6.	Sistem Rating & Ulasan:
Memberikan bintang dan testimoni setelah sesi konsultasi berakhir.
7.	Toko Kesehatan:
Katalog obat dan produk kesehatan yang dikategorikan (Obat Bebas, Vitamin, dll).
8.	Tebus Resep:
Fitur mengunggah foto resep fisik dari dokter luar agar bisa dibeli obatnya di sistem.
9.	Keranjang Belanja (Cart):
Menampung daftar obat sebelum melakukan pembayaran.
10.	Checkout & Pembayaran:
Proses penyelesaian pesanan obat (dengan status menunggu verifikasi).
11.	Lacak Pesanan:
Melihat status pengiriman obat (Diproses, Dikirim, Selesai).
12.	Riwayat Transaksi:
Daftar histori semua chat dokter dan pembelian obat yang pernah dilakukan.
13. Rekam Medis:
Melihat kembali catatan diagnosis dan instruksi dari dokter di sesi sebelumnya.
14. Fitur Smart (BMI Calculator, Symptom Checker, dan Reminder):
Pengukuran BMI dan Cek Gejala untuk membantu menentukan kebutuhan pasien serta pengingat minum obat untuk mengingatkan pasien.
#### (Sisi Dokter)
15.	Manajemen Status Praktik:
Mengubah status menjadi "Tersedia" atau "Sibuk" untuk menerima chat.
16. Daftar Konsultasi Masuk:
Antrean pasien yang menunggu untuk segera ditangani.
17. Input Catatan Medis (Soap Notes):
Dokter menuliskan hasil pemeriksaan dan saran medis di akhir chat.
18. Pembuatan Resep Digital:
Memilih daftar obat dari database untuk diberikan kepada pasien sebagai rekomendasi resmi.
#### (Sisi Admin Cabang)
19. Manajemen Produk & Stok (Inventory):
Menambah, mengedit, atau menghapus stok obat yang dijual + Pengingat ketika ada stok obat yang habis.
20. Update Status Logistik:
Mengubah status pesanan dari gudang ke pengiriman.
#### (Sisi Super Admin)
21. Verifikasi Akun Dokter:
Meninjau nomor STR dan dokumen pendaftaran dokter baru untuk memberikan persetujuan (approval) sebelum mereka bisa mulai praktik di aplikasi.
22. Manajemen Data Rumah Sakit dan Spesialisasi:
Menambah, mengedit, atau menghapus daftar utama rumah sakit rujukan dan kategori spesialisasi medis yang berlaku secara nasional di seluruh aplikasi.
23. Kelola Data Kategori & Produk:
Mengatur katalog utama (master data) untuk nama obat, deskripsi, foto produk, harga dasar, diskon, dan pengelompokan kategori yang menjadi standar untuk seluruh cabang.
24. Registrasi Akun Admin:
Membuat dan mengelola akun akses (email & password) serta menetapkan role untuk Admin Cabang (Branch Admin) di berbagai daerah operasional.

## Feature Finishing Timeline:

## Sprint 1: User Authentication & Core Identity
Fokus: Membangun gerbang utama aplikasi, hierarki pengguna, dan data master referensi (fondasi sebelum dokter bisa dicari atau produk bisa dijual).

1. Registrasi & Login [Patient & Doctor]
23. Registrasi Akun Admin [Super Admin]
20. Verifikasi Akun Dokter [Super Admin]
21. Manajemen Data Rumah Sakit dan Spesialisasi [Super Admin]

## Sprint 2: Discovery & Inventory Architecture
Fokus: Membangun katalog (baik tenaga medis maupun produk) beserta sistem pencarian dan manajemen stok di masing-masing cabang.

2. Cari Dokter (Search & Filter) [Patient]
3. Detail Profil Dokter [Patient]
22. Kelola Data Kategori & Produk [Super Admin]
18. Manajemen Produk & Stok (Inventory) [Branch Admin]
7. Toko Kesehatan [Patient]

## Sprint 3: Consultation & Real-time Engagement
Fokus: Menjalankan alur core telemedisin, mulai dari pasien masuk antrean, sesi chat, hingga penulisan rekam medis dan resep.

14. Manajemen Status Praktik [Doctor]
15. Daftar Konsultasi Masuk [Doctor]
4. Chat/Konsultasi [Patient & Doctor]
5. Unggah Foto di Chat [Patient & Doctor]
16. Input Catatan Medis (Soap Notes) [Doctor]
17. Pembuatan Resep Digital [Doctor / Branch Admin]
13. Rekam Medis [Patient]
24. Fitur Smart [Patient]

## Sprint 4: Transaction, Logistics & Feedback
Fokus: Penyelesaian alur belanja (E-Commerce), konfirmasi logistik, serta pengumpulan ulasan dari pasien untuk menjaga kualitas dokter.

8. Tebus Resep [Patient]
9. Keranjang Belanja (Cart) [Patient]
10. Checkout & Pembayaran [Patient]
19. Update Status Logistik [Branch Admin]
11. Lacak Pesanan [Patient]
12. Riwayat Transaksi [Patient]
6. Sistem Rating & Ulasan [Patient]
