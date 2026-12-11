/* Tes logika Inventory Sederhana. Jalanin: node tests/test-logic.js */
'use strict';
const assert = require('node:assert');
const L = require('../js/logic.js');

let lolos = 0;
function cek(nama, fn) {
  fn();
  lolos++;
  console.log('OK -', nama);
}

const barangAwal = [
  { kode: 'A-1', nama: 'Pulpen', kategori: 'ATK', satuan: 'pcs', harga_beli: 2000, harga_jual: 3000, stok: 10, stok_min: 5 },
  { kode: 'A-2', nama: 'Buku', kategori: 'ATK', satuan: 'pcs', harga_beli: 4000, harga_jual: 6000, stok: 3, stok_min: 5 },
  { kode: 'B-1', nama: 'Beras', kategori: 'Sembako', satuan: 'kg', harga_beli: 12000, harga_jual: 15000, stok: 20, stok_min: 10 }
];

cek('formatRupiah memisahkan ribuan dengan titik', () => {
  assert.strictEqual(L.formatRupiah(1500000), 'Rp1.500.000');
  assert.strictEqual(L.formatRupiah(0), 'Rp0');
});

cek('hitungNilaiStok = stok x harga beli semua barang', () => {
  // 10*2000 + 3*4000 + 20*12000 = 20000 + 12000 + 240000 = 272000
  assert.strictEqual(L.hitungNilaiStok(barangAwal), 272000);
});

cek('hitungNilaiJual = stok x harga jual semua barang', () => {
  // 10*3000 + 3*6000 + 20*15000 = 30000 + 18000 + 300000 = 348000
  assert.strictEqual(L.hitungNilaiJual(barangAwal), 348000);
});

cek('cekStokMenipis benar saat stok <= stok_min', () => {
  assert.strictEqual(L.cekStokMenipis(barangAwal[0]), false);
  assert.strictEqual(L.cekStokMenipis(barangAwal[1]), true); // 3 <= 5
});

cek('daftarMenipis hanya mengembalikan barang yang menipis', () => {
  const hasil = L.daftarMenipis(barangAwal);
  assert.strictEqual(hasil.length, 1);
  assert.strictEqual(hasil[0].kode, 'A-2');
});

cek('tambahBarang menolak kode duplikat', () => {
  const r = L.tambahBarang(barangAwal, { kode: 'A-1', nama: 'Lain', kategori: 'ATK', satuan: 'pcs', harga_beli: 100, harga_jual: 200, stok: 1, stok_min: 1 });
  assert.strictEqual(r.ok, false);
  assert.ok(r.errors.some((e) => e.includes('sudah dipakai')));
});

cek('tambahBarang menolak harga negatif dan stok bukan bulat', () => {
  const r = L.tambahBarang(barangAwal, { kode: 'C-1', nama: 'X', kategori: 'ATK', satuan: 'pcs', harga_beli: -5, harga_jual: 100, stok: 1.5, stok_min: 1 });
  assert.strictEqual(r.ok, false);
  assert.ok(r.errors.length >= 2);
});

cek('tambahBarang berhasil menambah barang baru', () => {
  const r = L.tambahBarang(barangAwal, { kode: 'C-1', nama: 'Penggaris', kategori: 'ATK', satuan: 'pcs', harga_beli: 2500, harga_jual: 4000, stok: 7, stok_min: 2 });
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.list.length, 4);
  assert.strictEqual(barangAwal.length, 3); // list lama tidak berubah
});

cek('catatMutasi masuk menambah stok dan mencatat riwayat', () => {
  const r = L.catatMutasi(barangAwal, { kode: 'A-1', jenis: 'masuk', jumlah: 5, tanggal: '2026-12-11', keterangan: 'Kulakan' });
  assert.strictEqual(r.ok, true);
  assert.strictEqual(L.cariBarang(r.list, 'A-1').stok, 15);
  assert.strictEqual(r.mutasi.jenis, 'masuk');
  assert.strictEqual(r.mutasi.jumlah, 5);
  assert.strictEqual(L.cariBarang(barangAwal, 'A-1').stok, 10); // list lama tidak berubah
});

cek('catatMutasi keluar mengurangi stok', () => {
  const r = L.catatMutasi(barangAwal, { kode: 'B-1', jenis: 'keluar', jumlah: 8, tanggal: '2026-12-11' });
  assert.strictEqual(r.ok, true);
  assert.strictEqual(L.cariBarang(r.list, 'B-1').stok, 12);
});

cek('catatMutasi keluar menolak kalau stok tidak cukup', () => {
  const r = L.catatMutasi(barangAwal, { kode: 'A-2', jenis: 'keluar', jumlah: 99, tanggal: '2026-12-11' });
  assert.strictEqual(r.ok, false);
  assert.ok(r.errors[0].includes('tidak cukup'));
});

cek('catatMutasi menolak jumlah 0 / negatif / barang tidak ada', () => {
  assert.strictEqual(L.catatMutasi(barangAwal, { kode: 'A-1', jenis: 'masuk', jumlah: 0 }).ok, false);
  assert.strictEqual(L.catatMutasi(barangAwal, { kode: 'A-1', jenis: 'masuk', jumlah: -2 }).ok, false);
  assert.strictEqual(L.catatMutasi(barangAwal, { kode: 'ZZZ', jenis: 'masuk', jumlah: 1 }).ok, false);
  assert.strictEqual(L.catatMutasi(barangAwal, { kode: 'A-1', jenis: 'pindah', jumlah: 1 }).ok, false);
});

cek('hapusBarang menghapus yang diminta saja', () => {
  const r = L.hapusBarang(barangAwal, 'A-2');
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.list.length, 2);
  assert.strictEqual(L.cariBarang(r.list, 'A-2'), null);
  assert.strictEqual(L.hapusBarang(barangAwal, 'ZZZ').ok, false);
});

cek('filterBarang mencari nama/kode dan menyaring kategori', () => {
  assert.strictEqual(L.filterBarang(barangAwal, 'pul', 'semua').length, 1);
  assert.strictEqual(L.filterBarang(barangAwal, '', 'Sembako').length, 1);
  assert.strictEqual(L.filterBarang(barangAwal, 'b', 'ATK').length, 1); // hanya 'Buku'
  assert.strictEqual(L.filterBarang(barangAwal, '', 'semua').length, 3);
});

cek('ringkasan menghitung total, nilai, menipis, dan mutasi hari ini', () => {
  const riwayat = [
    { tanggal: '2026-12-11', jenis: 'masuk', jumlah: 5 },
    { tanggal: '2026-12-11', jenis: 'keluar', jumlah: 2 },
    { tanggal: '2026-12-10', jenis: 'masuk', jumlah: 100 }
  ];
  const r = L.ringkasan(barangAwal, riwayat, '2026-12-11');
  assert.strictEqual(r.totalBarang, 3);
  assert.strictEqual(r.totalStok, 33);
  assert.strictEqual(r.nilaiStok, 272000);
  assert.strictEqual(r.menipis, 1);
  assert.strictEqual(r.masukHariIni, 5);
  assert.strictEqual(r.keluarHariIni, 2);
});

cek('rekapKategori mengelompokkan per kategori', () => {
  const r = L.rekapKategori(barangAwal);
  assert.strictEqual(r.length, 2);
  const atk = r.find((x) => x.kategori === 'ATK');
  assert.strictEqual(atk.jumlahBarang, 2);
  assert.strictEqual(atk.totalStok, 13);
  assert.strictEqual(atk.nilaiStok, 32000);
});

cek('keCSV meng-escape koma dan petik dengan benar', () => {
  const csv = L.keCSV(
    [{ kode: 'A-1', nama: 'Pulpen, Hitam "0.5"', stok: 10 }],
    ['kode', 'nama', 'stok']
  );
  assert.strictEqual(csv, 'kode,nama,stok\nA-1,"Pulpen, Hitam ""0.5""",10');
});

console.log('\nSemua ' + lolos + ' tes lolos.');
