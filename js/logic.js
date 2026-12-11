/* Logika inti Inventory Sederhana.
   Semua fungsi di sini murni (tidak menyentuh DOM / localStorage),
   jadi bisa dipakai di browser dan dites langsung pakai Node.
   Format UMD: di Node jadi module.exports, di browser jadi window.InvLogic. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.InvLogic = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function formatRupiah(n) {
    n = Math.round(Number(n) || 0);
    return 'Rp' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function cariBarang(list, kode) {
    return list.find(function (b) { return b.kode === kode; }) || null;
  }

  function validasiBarang(barang, list) {
    var err = [];
    if (!barang.kode || !String(barang.kode).trim()) err.push('Kode barang wajib diisi');
    if (!barang.nama || !String(barang.nama).trim()) err.push('Nama barang wajib diisi');
    if (!barang.kategori || !String(barang.kategori).trim()) err.push('Kategori wajib diisi');
    if (!barang.satuan || !String(barang.satuan).trim()) err.push('Satuan wajib diisi');
    if (!(Number(barang.harga_beli) >= 0)) err.push('Harga beli harus angka >= 0');
    if (!(Number(barang.harga_jual) >= 0)) err.push('Harga jual harus angka >= 0');
    if (!(Number(barang.stok) >= 0) || !Number.isInteger(Number(barang.stok))) err.push('Stok harus bilangan bulat >= 0');
    if (!(Number(barang.stok_min) >= 0) || !Number.isInteger(Number(barang.stok_min))) err.push('Stok minimum harus bilangan bulat >= 0');
    if (list && list.some(function (b) { return b.kode === barang.kode; })) {
      err.push('Kode ' + barang.kode + ' sudah dipakai barang lain');
    }
    return err;
  }

  function tambahBarang(list, barang) {
    var err = validasiBarang(barang, list);
    if (err.length) return { ok: false, errors: err };
    var baru = {
      kode: String(barang.kode).trim(),
      nama: String(barang.nama).trim(),
      kategori: String(barang.kategori).trim(),
      satuan: String(barang.satuan).trim(),
      harga_beli: Number(barang.harga_beli),
      harga_jual: Number(barang.harga_jual),
      stok: Number(barang.stok),
      stok_min: Number(barang.stok_min)
    };
    return { ok: true, list: list.concat([baru]), barang: baru };
  }

  function hapusBarang(list, kode) {
    if (!cariBarang(list, kode)) return { ok: false, errors: ['Barang ' + kode + ' tidak ditemukan'] };
    return { ok: true, list: list.filter(function (b) { return b.kode !== kode; }) };
  }

  /* Catat mutasi stok. jenis: 'masuk' atau 'keluar'.
     Mengembalikan list barang baru + catatan mutasi, tanpa mengubah list lama. */
  function catatMutasi(list, mutasi) {
    var barang = cariBarang(list, mutasi.kode);
    if (!barang) return { ok: false, errors: ['Barang ' + mutasi.kode + ' tidak ditemukan'] };
    if (mutasi.jenis !== 'masuk' && mutasi.jenis !== 'keluar') {
      return { ok: false, errors: ['Jenis mutasi harus masuk atau keluar'] };
    }
    var jumlah = Number(mutasi.jumlah);
    if (!Number.isInteger(jumlah) || jumlah <= 0) {
      return { ok: false, errors: ['Jumlah harus bilangan bulat lebih dari 0'] };
    }
    if (mutasi.jenis === 'keluar' && jumlah > barang.stok) {
      return { ok: false, errors: ['Stok ' + barang.nama + ' tidak cukup (tersisa ' + barang.stok + ' ' + barang.satuan + ')'] };
    }
    var baru = list.map(function (b) {
      if (b.kode !== mutasi.kode) return b;
      var salinan = Object.assign({}, b);
      salinan.stok = mutasi.jenis === 'masuk' ? b.stok + jumlah : b.stok - jumlah;
      return salinan;
    });
    var catatan = {
      id: mutasi.id || ('M' + Date.now()),
      tanggal: mutasi.tanggal || new Date().toISOString().slice(0, 10),
      kode: mutasi.kode,
      nama: barang.nama,
      jenis: mutasi.jenis,
      jumlah: jumlah,
      keterangan: (mutasi.keterangan || '').trim()
    };
    return { ok: true, list: baru, mutasi: catatan };
  }

  function hitungNilaiStok(list) {
    return list.reduce(function (total, b) { return total + b.stok * b.harga_beli; }, 0);
  }

  function hitungNilaiJual(list) {
    return list.reduce(function (total, b) { return total + b.stok * b.harga_jual; }, 0);
  }

  function cekStokMenipis(barang) {
    return barang.stok <= barang.stok_min;
  }

  function daftarMenipis(list) {
    return list.filter(cekStokMenipis);
  }

  function filterBarang(list, query, kategori) {
    var q = (query || '').trim().toLowerCase();
    return list.filter(function (b) {
      var cocokKategori = !kategori || kategori === 'semua' || b.kategori === kategori;
      var cocokQuery = !q || b.nama.toLowerCase().indexOf(q) !== -1 ||
        b.kode.toLowerCase().indexOf(q) !== -1;
      return cocokKategori && cocokQuery;
    });
  }

  function daftarKategori(list) {
    var set = {};
    list.forEach(function (b) { set[b.kategori] = true; });
    return Object.keys(set).sort();
  }

  function ringkasan(list, riwayat, tanggal) {
    var hari = tanggal || new Date().toISOString().slice(0, 10);
    var masukHariIni = 0, keluarHariIni = 0;
    riwayat.forEach(function (m) {
      if (m.tanggal !== hari) return;
      if (m.jenis === 'masuk') masukHariIni += m.jumlah;
      if (m.jenis === 'keluar') keluarHariIni += m.jumlah;
    });
    return {
      totalBarang: list.length,
      totalStok: list.reduce(function (t, b) { return t + b.stok; }, 0),
      nilaiStok: hitungNilaiStok(list),
      nilaiJual: hitungNilaiJual(list),
      menipis: daftarMenipis(list).length,
      masukHariIni: masukHariIni,
      keluarHariIni: keluarHariIni
    };
  }

  function rekapKategori(list) {
    var rekap = {};
    list.forEach(function (b) {
      if (!rekap[b.kategori]) rekap[b.kategori] = { kategori: b.kategori, jumlahBarang: 0, totalStok: 0, nilaiStok: 0 };
      rekap[b.kategori].jumlahBarang += 1;
      rekap[b.kategori].totalStok += b.stok;
      rekap[b.kategori].nilaiStok += b.stok * b.harga_beli;
    });
    return Object.keys(rekap).sort().map(function (k) { return rekap[k]; });
  }

  function keCSV(baris, kolom) {
    function sel(v) {
      var s = String(v == null ? '' : v);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }
    var out = [kolom.map(sel).join(',')];
    baris.forEach(function (r) {
      out.push(kolom.map(function (k) { return sel(r[k]); }).join(','));
    });
    return out.join('\n');
  }

  return {
    formatRupiah: formatRupiah,
    cariBarang: cariBarang,
    validasiBarang: validasiBarang,
    tambahBarang: tambahBarang,
    hapusBarang: hapusBarang,
    catatMutasi: catatMutasi,
    hitungNilaiStok: hitungNilaiStok,
    hitungNilaiJual: hitungNilaiJual,
    cekStokMenipis: cekStokMenipis,
    daftarMenipis: daftarMenipis,
    filterBarang: filterBarang,
    daftarKategori: daftarKategori,
    ringkasan: ringkasan,
    rekapKategori: rekapKategori,
    keCSV: keCSV
  };
});
