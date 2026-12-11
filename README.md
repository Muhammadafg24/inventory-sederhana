# Inventory Sederhana

Halo, saya Aditiya. Ini aplikasi inventory / stok barang buat toko kecil yang saya bikin sebagai proyek besar pertama saya — aplikasi utuh, bukan satu fitur doang. Cocok buat toko kelontong, toko ATK, atau usaha kecil yang selama ini nyatet stok di buku.

Tidak perlu install apa-apa, tidak perlu server, tidak perlu database. Buka file-nya di browser, langsung jalan. Data tersimpan di browser (localStorage), jadi aman buat dipakai sehari-hari di satu laptop.

## Cara Jalanin

```bash
# Cara paling gampang: buka langsung
# Klik dua kali file index.html, atau:
python3 -m http.server 8000
# lalu buka http://localhost:8000 di browser
```

Bisa juga langsung dibuka lewat GitHub Pages kalau sudah diaktifkan di repo ini (Settings → Pages → deploy dari branch main).

## Fitur

- **Dashboard** — ringkasan sekilas: jumlah jenis barang, total unit stok, nilai stok (harga beli), barang yang menipis, sama stok masuk/keluar hari ini.
- **Daftar Barang** — tambah barang baru, cari berdasarkan nama/kode, filter per kategori, hapus barang. Barang yang stoknya sudah di bawah minimum ditandai "Menipis".
- **Stok Masuk / Keluar** — catat kulakan, penjualan, atau barang rusak. Stok keluar tidak bisa melebihi stok yang ada, aplikasi akan menolak kalau kurang.
- **Riwayat** — semua mutasi stok tercatat dengan tanggal dan keterangan, bisa diekspor ke CSV.
- **Laporan** — rekap per kategori (jumlah barang, total unit, nilai stok), perkiraan laba kotor kalau semua stok terjual, dan tombol cetak.
- **Ekspor CSV** — daftar barang dan riwayat stok bisa diunduh sebagai CSV, gampang dibuka di Excel / Google Sheets.
- **Data contoh** — sudah terisi 20 barang toko kelontong/ATK dalam 5 kategori, plus 5 riwayat mutasi, jadi bisa langsung dicoba. Ada tombol "Reset ke Data Contoh" di halaman Laporan kalau mau mulai dari awal lagi.

## Struktur File

```text
index.html              Halaman utama aplikasi (5 tampilan: Dashboard, Barang, Mutasi, Riwayat, Laporan)
css/style.css           Semua tampilan aplikasi, responsif + gaya cetak
js/logic.js             Logika inti: hitung nilai stok, cek stok menipis, catat mutasi, ekspor CSV
js/data.js              Data contoh (20 barang, 5 riwayat mutasi)
js/app.js               Logika tampilan: render tabel, form, simpan ke localStorage
data/contoh-barang.csv  Data contoh yang sama dalam format CSV
tests/test-logic.js     Tes otomatis untuk js/logic.js (17 tes)
```

Saya sengaja memisahkan `js/logic.js` dari tampilan, jadi semua rumus stok cuma ada di satu tempat — gampang dites, dan kalau nanti mau dipindah ke backend juga gampang.

## Tes Lokal

```bash
node tests/test-logic.js
```

Hasilnya: **17 dari 17 tes lolos.** Yang dites: hitung nilai stok dan nilai jual, deteksi stok menipis, tambah barang (termasuk penolakan kode duplikat dan harga negatif), catat mutasi masuk/keluar (termasuk penolakan stok keluar yang melebihi stok), hapus barang, filter dan pencarian, ringkasan dashboard, rekap per kategori, dan ekspor CSV (termasuk koma dan tanda petik di dalam nama barang).

Saya juga sudah ngecek aplikasinya dibuka lewat server lokal: halaman utama, CSS, dan ketiga file JS semuanya ter-load (HTTP 200).

## Catatan

- Ini proyek konsep buat portfolio, datanya contoh — bukan data toko beneran.
- Data tersimpan di localStorage browser masing-masing, jadi kalau ganti browser atau hapus data browser, datanya hilang. Buat cadangan, pakai tombol Ekspor CSV secara berkala.
- Kalau mau dipakai toko beneran, langkah berikutnya: login multi-user, simpan data di server/database, sama laporan per periode (mingguan/bulanan).
