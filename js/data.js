/* Data contoh: toko kelontong / ATK kecil.
   Dipakai saat pertama kali dibuka, dan bisa dikembalikan lewat tombol "Reset Data Contoh". */
window.CONTOH_BARANG = [
  { kode: 'ATK-001', nama: 'Pulpen Hitam 0.5', kategori: 'ATK', satuan: 'pcs', harga_beli: 1800, harga_jual: 3000, stok: 120, stok_min: 20 },
  { kode: 'ATK-002', nama: 'Buku Tulis 38 Lembar', kategori: 'ATK', satuan: 'pcs', harga_beli: 3500, harga_jual: 5000, stok: 85, stok_min: 15 },
  { kode: 'ATK-003', nama: 'Pensil 2B', kategori: 'ATK', satuan: 'pcs', harga_beli: 1500, harga_jual: 2500, stok: 200, stok_min: 30 },
  { kode: 'ATK-004', nama: 'Penghapus Putih', kategori: 'ATK', satuan: 'pcs', harga_beli: 1200, harga_jual: 2000, stok: 8, stok_min: 15 },
  { kode: 'ATK-005', nama: 'Penggaris 30 cm', kategori: 'ATK', satuan: 'pcs', harga_beli: 2500, harga_jual: 4000, stok: 45, stok_min: 10 },
  { kode: 'ATK-006', nama: 'Kertas HVS A4 (1 rim)', kategori: 'ATK', satuan: 'rim', harga_beli: 42000, harga_jual: 52000, stok: 12, stok_min: 5 },
  { kode: 'SMB-001', nama: 'Beras Premium 5 kg', kategori: 'Sembako', satuan: 'karung', harga_beli: 62000, harga_jual: 72000, stok: 25, stok_min: 10 },
  { kode: 'SMB-002', nama: 'Minyak Goreng 1 L', kategori: 'Sembako', satuan: 'botol', harga_beli: 16500, harga_jual: 19000, stok: 40, stok_min: 12 },
  { kode: 'SMB-003', nama: 'Gula Pasir 1 kg', kategori: 'Sembako', satuan: 'kg', harga_beli: 15500, harga_jual: 18000, stok: 6, stok_min: 10 },
  { kode: 'SMB-004', nama: 'Mie Instan Goreng', kategori: 'Sembako', satuan: 'pcs', harga_beli: 2800, harga_jual: 3500, stok: 150, stok_min: 24 },
  { kode: 'SMB-005', nama: 'Telur Ayam 1 kg', kategori: 'Sembako', satuan: 'kg', harga_beli: 24000, harga_jual: 28000, stok: 18, stok_min: 5 },
  { kode: 'SMB-006', nama: 'Kopi Sachet (1 renceng)', kategori: 'Sembako', satuan: 'renceng', harga_beli: 9500, harga_jual: 12000, stok: 30, stok_min: 10 },
  { kode: 'MNM-001', nama: 'Air Mineral 600 ml', kategori: 'Minuman', satuan: 'botol', harga_beli: 2800, harga_jual: 4000, stok: 96, stok_min: 24 },
  { kode: 'MNM-002', nama: 'Teh Botol 450 ml', kategori: 'Minuman', satuan: 'botol', harga_beli: 3500, harga_jual: 5000, stok: 48, stok_min: 12 },
  { kode: 'MNM-003', nama: 'Susu UHT Coklat 200 ml', kategori: 'Minuman', satuan: 'pcs', harga_beli: 4500, harga_jual: 6000, stok: 3, stok_min: 12 },
  { kode: 'MKN-001', nama: 'Keripik Singkong 250 g', kategori: 'Makanan Ringan', satuan: 'pcs', harga_beli: 8000, harga_jual: 11000, stok: 35, stok_min: 10 },
  { kode: 'MKN-002', nama: 'Biskuit Coklat 150 g', kategori: 'Makanan Ringan', satuan: 'pcs', harga_beli: 6500, harga_jual: 9000, stok: 22, stok_min: 10 },
  { kode: 'KBR-001', nama: 'Sabun Cuci Piring 400 ml', kategori: 'Kebersihan', satuan: 'botol', harga_beli: 9000, harga_jual: 12000, stok: 15, stok_min: 6 },
  { kode: 'KBR-002', nama: 'Deterjen Bubuk 800 g', kategori: 'Kebersihan', satuan: 'pcs', harga_beli: 14000, harga_jual: 18000, stok: 20, stok_min: 8 },
  { kode: 'KBR-003', nama: 'Tisu Gulung (1 pak isi 4)', kategori: 'Kebersihan', satuan: 'pak', harga_beli: 16000, harga_jual: 21000, stok: 9, stok_min: 6 }
];

window.CONTOH_RIWAYAT = [
  { id: 'M-contoh-1', tanggal: '2026-12-10', kode: 'SMB-001', nama: 'Beras Premium 5 kg', jenis: 'masuk', jumlah: 10, keterangan: 'Kulakan dari agen' },
  { id: 'M-contoh-2', tanggal: '2026-12-10', kode: 'MNM-001', nama: 'Air Mineral 600 ml', jenis: 'keluar', jumlah: 24, keterangan: 'Penjualan harian' },
  { id: 'M-contoh-3', tanggal: '2026-12-10', kode: 'ATK-002', nama: 'Buku Tulis 38 Lembar', jenis: 'keluar', jumlah: 5, keterangan: 'Penjualan harian' },
  { id: 'M-contoh-4', tanggal: '2026-12-09', kode: 'SMB-004', nama: 'Mie Instan Goreng', jenis: 'masuk', jumlah: 60, keterangan: 'Kulakan mingguan' },
  { id: 'M-contoh-5', tanggal: '2026-12-09', kode: 'MKN-001', nama: 'Keripik Singkong 250 g', jenis: 'keluar', jumlah: 8, keterangan: 'Penjualan harian' }
];
