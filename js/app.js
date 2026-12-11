/* Inventory Sederhana — logika tampilan.
   Data disimpan di localStorage (kunci 'inv_sederhana_v1').
   Semua hitungan stok memakai js/logic.js, jadi tidak ada rumus ganda. */
(function () {
  'use strict';
  var L = window.InvLogic;
  var STORAGE_KEY = 'inv_sederhana_v1';

  var state = { barang: [], riwayat: [] };
  var view = 'dashboard';
  var cari = '';
  var filterKategori = 'semua';

  function simpan() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function muat() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      var data = JSON.parse(raw);
      if (!Array.isArray(data.barang) || !Array.isArray(data.riwayat)) return false;
      state = data;
      return true;
    } catch (e) {
      return false;
    }
  }

  function resetContoh() {
    state = {
      barang: JSON.parse(JSON.stringify(window.CONTOH_BARANG)),
      riwayat: JSON.parse(JSON.stringify(window.CONTOH_RIWAYAT))
    };
    simpan();
  }

  function el(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function tampilkanPesan(teks, sukses) {
    var p = el('pesan');
    p.textContent = teks;
    p.className = 'pesan ' + (sukses ? 'ok' : 'error');
    p.style.display = 'block';
    setTimeout(function () { p.style.display = 'none'; }, 4000);
  }

  function unduhCSV(namaFile, isi) {
    var blob = new Blob([isi], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = namaFile;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  /* ---------- Render: Dashboard ---------- */
  function renderDashboard() {
    var r = L.ringkasan(state.barang, state.riwayat);
    el('stat-barang').textContent = r.totalBarang;
    el('stat-stok').textContent = r.totalStok;
    el('stat-nilai').textContent = L.formatRupiah(r.nilaiStok);
    el('stat-menipis').textContent = r.menipis;
    el('stat-masuk').textContent = r.masukHariIni + ' item';
    el('stat-keluar').textContent = r.keluarHariIni + ' item';

    var menipis = L.daftarMenipis(state.barang);
    var tbody = el('tabel-menipis');
    if (!menipis.length) {
      tbody.innerHTML = '<tr><td colspan="4">Semua stok aman, tidak ada barang yang menipis.</td></tr>';
    } else {
      tbody.innerHTML = menipis.map(function (b) {
        return '<tr><td>' + esc(b.kode) + '</td><td>' + esc(b.nama) + '</td>' +
          '<td><span class="badge bahaya">' + b.stok + ' ' + esc(b.satuan) + '</span></td>' +
          '<td>min. ' + b.stok_min + '</td></tr>';
      }).join('');
    }

    var terbaru = state.riwayat.slice().sort(function (a, b) {
      return (b.tanggal + b.id).localeCompare(a.tanggal + a.id);
    }).slice(0, 5);
    var tbody2 = el('tabel-aktivitas');
    if (!terbaru.length) {
      tbody2.innerHTML = '<tr><td colspan="5">Belum ada mutasi stok.</td></tr>';
    } else {
      tbody2.innerHTML = terbaru.map(barisRiwayat).join('');
    }
  }

  /* ---------- Render: Barang ---------- */
  function isiFilterKategori() {
    var select = el('filter-kategori');
    var cats = L.daftarKategori(state.barang);
    var html = '<option value="semua">Semua kategori</option>';
    cats.forEach(function (c) {
      html += '<option value="' + esc(c) + '"' + (filterKategori === c ? ' selected' : '') + '>' + esc(c) + '</option>';
    });
    select.innerHTML = html;
  }

  function renderBarang() {
    isiFilterKategori();
    var hasil = L.filterBarang(state.barang, cari, filterKategori);
    var tbody = el('tabel-barang');
    el('jumlah-barang').textContent = hasil.length + ' dari ' + state.barang.length + ' barang';
    if (!hasil.length) {
      tbody.innerHTML = '<tr><td colspan="7">Tidak ada barang yang cocok. Coba ubah kata kunci atau tambah barang baru.</td></tr>';
      return;
    }
    tbody.innerHTML = hasil.map(function (b) {
      var badge = L.cekStokMenipis(b)
        ? '<span class="badge bahaya">Menipis</span>'
        : '<span class="badge aman">Aman</span>';
      return '<tr><td>' + esc(b.kode) + '</td><td>' + esc(b.nama) + '</td>' +
        '<td>' + esc(b.kategori) + '</td>' +
        '<td>' + b.stok + ' ' + esc(b.satuan) + ' ' + badge + '</td>' +
        '<td>' + L.formatRupiah(b.harga_beli) + '</td>' +
        '<td>' + L.formatRupiah(b.harga_jual) + '</td>' +
        '<td><button class="btn kecil bahaya" data-hapus="' + esc(b.kode) + '">Hapus</button></td></tr>';
    }).join('');
  }

  /* ---------- Render: Riwayat ---------- */
  function barisRiwayat(m) {
    var label = m.jenis === 'masuk'
      ? '<span class="badge masuk">Masuk</span>'
      : '<span class="badge keluar">Keluar</span>';
    return '<tr><td>' + esc(m.tanggal) + '</td><td>' + esc(m.kode) + '</td>' +
      '<td>' + esc(m.nama) + '</td><td>' + label + '</td>' +
      '<td>' + m.jumlah + '</td><td>' + esc(m.keterangan || '-') + '</td></tr>';
  }

  function renderRiwayat() {
    var semua = state.riwayat.slice().sort(function (a, b) {
      return (b.tanggal + b.id).localeCompare(a.tanggal + a.id);
    });
    var tbody = el('tabel-riwayat');
    if (!semua.length) {
      tbody.innerHTML = '<tr><td colspan="6">Belum ada mutasi stok.</td></tr>';
      return;
    }
    tbody.innerHTML = semua.map(barisRiwayat).join('');
  }

  /* ---------- Render: Laporan ---------- */
  function renderLaporan() {
    var rekap = L.rekapKategori(state.barang);
    var tbody = el('tabel-laporan');
    tbody.innerHTML = rekap.map(function (r) {
      return '<tr><td>' + esc(r.kategori) + '</td><td>' + r.jumlahBarang + '</td>' +
        '<td>' + r.totalStok + '</td><td>' + L.formatRupiah(r.nilaiStok) + '</td></tr>';
    }).join('');
    var r = L.ringkasan(state.barang, state.riwayat);
    el('laporan-total-nilai').textContent = L.formatRupiah(r.nilaiStok);
    el('laporan-total-jual').textContent = L.formatRupiah(r.nilaiJual);
    el('laporan-laba').textContent = L.formatRupiah(r.nilaiJual - r.nilaiStok);
  }

  function renderMutasi() {
    var select = el('mutasi-kode');
    select.innerHTML = state.barang.map(function (b) {
      return '<option value="' + esc(b.kode) + '">' + esc(b.kode) + ' — ' + esc(b.nama) +
        ' (stok: ' + b.stok + ' ' + esc(b.satuan) + ')</option>';
    }).join('');
    el('mutasi-tanggal').value = new Date().toISOString().slice(0, 10);
  }

  function render() {
    document.querySelectorAll('.nav-btn').forEach(function (btn) {
      btn.classList.toggle('aktif', btn.dataset.view === view);
    });
    document.querySelectorAll('.view').forEach(function (v) {
      v.classList.toggle('aktif', v.id === 'view-' + view);
    });
    if (view === 'dashboard') renderDashboard();
    if (view === 'barang') renderBarang();
    if (view === 'mutasi') renderMutasi();
    if (view === 'riwayat') renderRiwayat();
    if (view === 'laporan') renderLaporan();
  }

  /* ---------- Event ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    if (!muat()) resetContoh();

    document.querySelectorAll('.nav-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        view = btn.dataset.view;
        render();
      });
    });

    el('cari-barang').addEventListener('input', function (e) {
      cari = e.target.value;
      renderBarang();
    });
    el('filter-kategori').addEventListener('change', function (e) {
      filterKategori = e.target.value;
      renderBarang();
    });

    el('form-tambah').addEventListener('submit', function (e) {
      e.preventDefault();
      var barang = {
        kode: el('t-kode').value.trim(),
        nama: el('t-nama').value.trim(),
        kategori: el('t-kategori').value.trim(),
        satuan: el('t-satuan').value.trim(),
        harga_beli: Number(el('t-beli').value),
        harga_jual: Number(el('t-jual').value),
        stok: Number(el('t-stok').value),
        stok_min: Number(el('t-min').value)
      };
      var hasil = L.tambahBarang(state.barang, barang);
      if (!hasil.ok) { tampilkanPesan(hasil.errors.join('. '), false); return; }
      state.barang = hasil.list;
      simpan();
      e.target.reset();
      tampilkanPesan('Barang ' + barang.nama + ' berhasil ditambah.', true);
      render();
    });

    el('tabel-barang').addEventListener('click', function (e) {
      var kode = e.target.getAttribute && e.target.getAttribute('data-hapus');
      if (!kode) return;
      if (!confirm('Hapus barang ' + kode + '? Riwayat mutasinya tetap tersimpan.')) return;
      var hasil = L.hapusBarang(state.barang, kode);
      if (!hasil.ok) { tampilkanPesan(hasil.errors.join('. '), false); return; }
      state.barang = hasil.list;
      simpan();
      tampilkanPesan('Barang ' + kode + ' dihapus.', true);
      render();
    });

    el('form-mutasi').addEventListener('submit', function (e) {
      e.preventDefault();
      var hasil = L.catatMutasi(state.barang, {
        kode: el('mutasi-kode').value,
        jenis: el('mutasi-jenis').value,
        jumlah: Number(el('mutasi-jumlah').value),
        tanggal: el('mutasi-tanggal').value,
        keterangan: el('mutasi-keterangan').value
      });
      if (!hasil.ok) { tampilkanPesan(hasil.errors.join('. '), false); return; }
      state.barang = hasil.list;
      state.riwayat.push(hasil.mutasi);
      simpan();
      e.target.reset();
      tampilkanPesan('Stok ' + (hasil.mutasi.jenis === 'masuk' ? 'masuk' : 'keluar') +
        ' ' + hasil.mutasi.jumlah + ' x ' + hasil.mutasi.nama + ' tercatat.', true);
      render();
    });

    el('btn-export-barang').addEventListener('click', function () {
      var csv = L.keCSV(state.barang, ['kode', 'nama', 'kategori', 'satuan', 'harga_beli', 'harga_jual', 'stok', 'stok_min']);
      unduhCSV('daftar-barang.csv', csv);
      tampilkanPesan('Daftar barang diekspor ke CSV.', true);
    });

    el('btn-export-riwayat').addEventListener('click', function () {
      var csv = L.keCSV(state.riwayat, ['id', 'tanggal', 'kode', 'nama', 'jenis', 'jumlah', 'keterangan']);
      unduhCSV('riwayat-stok.csv', csv);
      tampilkanPesan('Riwayat stok diekspor ke CSV.', true);
    });

    el('btn-reset').addEventListener('click', function () {
      if (!confirm('Kembalikan semua data ke data contoh? Data yang sudah diubah akan hilang.')) return;
      resetContoh();
      tampilkanPesan('Data dikembalikan ke data contoh.', true);
      render();
    });

    el('btn-cetak').addEventListener('click', function () { window.print(); });

    render();
  });
})();
