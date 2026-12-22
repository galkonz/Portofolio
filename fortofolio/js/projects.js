/**
 * Data detail proyek, tujuan proyek, teknologi, dan simulasi alur kerja (preview front-end).
 * Catatan untuk Galih: Anda dapat menambahkan properti `repoUrl` atau `demoUrl` ketika repository/link sudah tersedia.
 */
(function () {
  'use strict';

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRupiah(amount) {
    return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
  }

  const PROJECTS = {
    warungin: {
      id: 'warungin',
      categoryLabel: 'WEB INFORMATION SYSTEM // AKUNTANSI WARUNG',
      title: 'Warungin',
      summary:
        'Sistem Informasi Akuntansi sederhana berbasis web untuk membantu pengelolaan keuangan, stok barang, utang pelanggan, dan laporan usaha warung.',
      goal:
        'Membantu pencatatan operasional warung secara digital agar arus kas, persediaan barang, dan catatan utang pelanggan lebih tertata serta mudah dipantau.',
      architecture:
        'Antarmuka web responsif menggunakan HTML, CSS, dan JavaScript yang dirancang untuk terintegrasi dengan struktur basis data relasional MySQL untuk pencatatan transaksi, stok, dan piutang pelanggan.',
      stack: ['HTML & CSS', 'JavaScript', 'MySQL', 'Database Management', 'CRUD'],
      features: [
        'Pencatatan transaksi keuangan harian (pemasukan dan pengeluaran).',
        'Pemantauan stok barang dan pencatatan utang pelanggan (kasbon) secara terstruktur.',
        'Ringkasan laporan usaha sederhana untuk membantu pemilik warung melihat kondisi kas.',
        'Desain antarmuka bersih yang mudah digunakan.'
      ],
      renderDemo: function (container, notify) {
        const entries = [
          { id: 1, date: '2026-12-08', desc: 'Penjualan Harian Sembako', category: 'keuangan-masuk', amount: 1450000 },
          { id: 2, date: '2026-12-09', desc: 'Restok Produk Minuman', category: 'stok-keluar', amount: 620000 },
          { id: 3, date: '2026-12-10', desc: 'Catat Utang Pelanggan (Pak Budi)', category: 'utang-pelanggan', amount: 185000 }
        ];
        let nextId = 4;

        function getBadge(cat) {
          if (cat === 'keuangan-masuk') return 'Pemasukan';
          if (cat === 'utang-pelanggan') return '<span class="c-red">Utang Pelanggan</span>';
          return '<span class="c-muted">Belanja Stok</span>';
        }

        function render() {
          const totalIn = entries.filter((e) => e.category === 'keuangan-masuk').reduce((acc, e) => acc + e.amount, 0);
          const totalStockOut = entries.filter((e) => e.category === 'stok-keluar').reduce((acc, e) => acc + e.amount, 0);
          const totalDebt = entries.filter((e) => e.category === 'utang-pelanggan').reduce((acc, e) => acc + e.amount, 0);

          container.innerHTML = `
            <div class="sim-box">
              <div class="sim-header">
                <span class="mono-tag">PREVIEW ALUR WARUNGIN</span>
                <small class="c-muted">Simulasi pencatatan keuangan, stok &amp; utang</small>
              </div>
              <div class="sim-summary-grid">
                <div class="sim-stat-card">
                  <small>Pemasukan Kas</small>
                  <strong>${formatRupiah(totalIn)}</strong>
                </div>
                <div class="sim-stat-card">
                  <small>Belanja Stok</small>
                  <strong>${formatRupiah(totalStockOut)}</strong>
                </div>
                <div class="sim-stat-card">
                  <small>Utang Pelanggan</small>
                  <strong class="c-red">${formatRupiah(totalDebt)}</strong>
                </div>
              </div>
              <form class="sim-controls" id="sim-warungin-form">
                <input type="text" class="sim-input" name="desc" placeholder="Keterangan (mis. Beli Stok / Utang)" required style="flex: 1 1 180px;" />
                <select class="sim-select" name="category" aria-label="Kategori pencatatan">
                  <option value="keuangan-masuk">Pemasukan</option>
                  <option value="stok-keluar">Belanja Stok</option>
                  <option value="utang-pelanggan">Utang Pelanggan</option>
                </select>
                <input type="number" class="sim-input" name="amount" placeholder="Nominal (Rp)" min="1000" step="500" required style="width: 140px;" />
                <button type="submit" class="btn btn-sm btn-primary">Catat</button>
              </form>
              <div class="sim-table-wrap">
                <table class="sim-table">
                  <thead>
                    <tr>
                      <th>Tanggal</th>
                      <th>Keterangan</th>
                      <th>Kategori</th>
                      <th>Nominal</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${entries
                      .map(
                        (item) => `
                      <tr>
                        <td>${escapeHTML(item.date)}</td>
                        <td>${escapeHTML(item.desc)}</td>
                        <td>${getBadge(item.category)}</td>
                        <td>${formatRupiah(item.amount)}</td>
                        <td><button type="button" class="sim-mini-btn" data-del-id="${item.id}">Hapus</button></td>
                      </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            </div>
          `;

          const form = container.querySelector('#sim-warungin-form');
          form.addEventListener('submit', function (e) {
            e.preventDefault();
            const fd = new FormData(form);
            const desc = String(fd.get('desc') || '').trim();
            const category = String(fd.get('category') || 'keuangan-masuk');
            const amount = Number(fd.get('amount') || 0);
            if (!desc || amount <= 0) return;

            entries.unshift({
              id: nextId++,
              date: '2026-12-11',
              desc: desc,
              category: category,
              amount: amount
            });
            notify('Catatan simulasi Warungin ditambahkan.');
            render();
          });

          container.querySelectorAll('[data-del-id]').forEach((btn) => {
            btn.addEventListener('click', function () {
              const delId = Number(btn.getAttribute('data-del-id'));
              const idx = entries.findIndex((x) => x.id === delId);
              if (idx !== -1) {
                entries.splice(idx, 1);
                render();
              }
            });
          });
        }

        render();
      }
    },

    'crud-mahasiswa': {
      id: 'crud-mahasiswa',
      categoryLabel: 'PYTHON PROGRAM // PENGOLAHAN DATA',
      title: 'Python CRUD Mahasiswa',
      summary:
        'Program pengelolaan data mahasiswa menggunakan operasi Create, Read, Update, dan Delete.',
      goal:
        'Melatih penerapan struktur data (list & dictionary), validasi input NIM agar unik, dan siklus pengelolaan data dasar menggunakan Python.',
      architecture:
        'Struktur fungsi modular di Python yang memisahkan menu interaktif, validasi data mahasiswa, pencarian berdasarkan kata kunci, serta operasi pembaruan dan penghapusan record.',
      stack: ['Python', 'CRUD Operations', 'Pengolahan Data', 'Problem Solving'],
      features: [
        'Create: Menambahkan data mahasiswa baru dengan pengecekan NIM.',
        'Read & Search: Menampilkan daftar mahasiswa dan mencari data berdasarkan NIM atau nama.',
        'Update: Mengubah data nama atau program studi mahasiswa secara akurat.',
        'Delete: Menghapus record data mahasiswa yang dipilih.'
      ],
      renderDemo: function (container, notify) {
        const students = [
          { nim: '2505101', nama: 'Galih Ramadhan', prodi: 'Teknik Informatika' },
          { nim: '2505102', nama: 'Raka Pratama', prodi: 'Teknik Informatika' },
          { nim: '2505103', nama: 'Nadia Putri', prodi: 'Sistem Informasi' }
        ];
        let keyword = '';
        let editingNim = null;

        function render() {
          const filtered = students.filter(
            (s) =>
              s.nim.toLowerCase().includes(keyword.toLowerCase()) ||
              s.nama.toLowerCase().includes(keyword.toLowerCase()) ||
              s.prodi.toLowerCase().includes(keyword.toLowerCase())
          );
          const editTarget = editingNim ? students.find((s) => s.nim === editingNim) : null;

          container.innerHTML = `
            <div class="sim-box">
              <div class="sim-header">
                <span class="mono-tag">PREVIEW ALUR PYTHON CRUD</span>
                <input type="search" class="sim-input" id="sim-crud-search" placeholder="Cari NIM / Nama..." value="${escapeHTML(keyword)}" />
              </div>
              <form class="sim-controls" id="sim-crud-form">
                <input type="text" class="sim-input" name="nim" placeholder="NIM (mis. 2505104)" value="${editTarget ? escapeHTML(editTarget.nim) : ''}" ${editTarget ? 'readonly' : ''} required style="width: 145px;" />
                <input type="text" class="sim-input" name="nama" placeholder="Nama Mahasiswa" value="${editTarget ? escapeHTML(editTarget.nama) : ''}" required style="flex: 1 1 160px;" />
                <input type="text" class="sim-input" name="prodi" placeholder="Program Studi" value="${editTarget ? escapeHTML(editTarget.prodi) : ''}" required style="flex: 1 1 140px;" />
                <button type="submit" class="btn btn-sm btn-primary">${editTarget ? 'Simpan Edit' : 'Tambah'}</button>
                ${editTarget ? '<button type="button" class="btn btn-sm btn-ghost" id="sim-crud-cancel">Batal</button>' : ''}
              </form>
              <div class="sim-table-wrap">
                <table class="sim-table">
                  <thead>
                    <tr>
                      <th>NIM</th>
                      <th>Nama</th>
                      <th>Program Studi</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${
                      filtered.length
                        ? filtered
                            .map(
                              (mhs) => `
                        <tr>
                          <td><code>${escapeHTML(mhs.nim)}</code></td>
                          <td>${escapeHTML(mhs.nama)}</td>
                          <td>${escapeHTML(mhs.prodi)}</td>
                          <td>
                            <button type="button" class="sim-mini-btn" data-edit-nim="${escapeHTML(mhs.nim)}">Edit</button>
                            <button type="button" class="sim-mini-btn" data-del-nim="${escapeHTML(mhs.nim)}">Hapus</button>
                          </td>
                        </tr>`
                            )
                            .join('')
                        : '<tr><td colspan="4" class="c-muted">Data mahasiswa tidak ditemukan.</td></tr>'
                    }
                  </tbody>
                </table>
              </div>
            </div>
          `;

          const searchEl = container.querySelector('#sim-crud-search');
          searchEl.addEventListener('input', function () {
            keyword = searchEl.value;
            render();
            const refreshedSearch = container.querySelector('#sim-crud-search');
            refreshedSearch.focus();
            refreshedSearch.setSelectionRange(keyword.length, keyword.length);
          });

          const form = container.querySelector('#sim-crud-form');
          form.addEventListener('submit', function (e) {
            e.preventDefault();
            const fd = new FormData(form);
            const nim = String(fd.get('nim') || '').trim();
            const nama = String(fd.get('nama') || '').trim();
            const prodi = String(fd.get('prodi') || '').trim();
            if (!nim || !nama || !prodi) return;

            if (editingNim) {
              const target = students.find((s) => s.nim === editingNim);
              if (target) {
                target.nama = nama;
                target.prodi = prodi;
                notify('Data NIM ' + editingNim + ' diperbarui.');
              }
              editingNim = null;
            } else {
              if (students.some((s) => s.nim === nim)) {
                notify('NIM ' + nim + ' sudah terdaftar!');
                return;
              }
              students.push({ nim: nim, nama: nama, prodi: prodi });
              notify('Mahasiswa baru berhasil ditambahkan.');
            }
            render();
          });

          const cancelBtn = container.querySelector('#sim-crud-cancel');
          if (cancelBtn) {
            cancelBtn.addEventListener('click', function () {
              editingNim = null;
              render();
            });
          }

          container.querySelectorAll('[data-edit-nim]').forEach((btn) => {
            btn.addEventListener('click', function () {
              editingNim = btn.getAttribute('data-edit-nim');
              render();
            });
          });

          container.querySelectorAll('[data-del-nim]').forEach((btn) => {
            btn.addEventListener('click', function () {
              const targetNim = btn.getAttribute('data-del-nim');
              const idx = students.findIndex((s) => s.nim === targetNim);
              if (idx !== -1) {
                students.splice(idx, 1);
                if (editingNim === targetNim) editingNim = null;
                notify('Data NIM ' + targetNim + ' dihapus.');
                render();
              }
            });
          });
        }

        render();
      }
    },

    'vending-machine': {
      id: 'vending-machine',
      categoryLabel: 'PYTHON SIMULATION // LOGIKA PERCABANGAN',
      title: 'Python Vending Machine',
      summary:
        'Program simulasi mesin penjual otomatis menggunakan logika percabangan dan perhitungan.',
      goal:
        'Menerapkan logika percabangan (if-elif-else), perulangan transaksi, validasi saldo terhadap harga item, serta perhitungan kembalian secara otomatis.',
      architecture:
        'Program simulasi CLI berbasis Python yang memetakan kode pilihan produk, mengecek ketersediaan stok, memvalidasi jumlah uang masuk, dan menghitung selisih kembalian.',
      stack: ['Python', 'Logika Percabangan', 'Perhitungan', 'Problem Solving'],
      features: [
        'Daftar item dengan kode slot, harga satuan, dan jumlah stok.',
        'Percabangan validasi kecukupan saldo dan ketersediaan stok item.',
        'Perhitungan uang kembalian secara otomatis setelah transaksi berhasil.',
        'Pesan umpan balik kondisi error seperti stok habis atau saldo kurang.'
      ],
      renderDemo: function (container) {
        const items = [
          { code: 'A1', name: 'Air Mineral 600ml', price: 5000, stock: 5 },
          { code: 'A2', name: 'Kopi Kaleng', price: 8000, stock: 4 },
          { code: 'B1', name: 'Teh Botol', price: 6000, stock: 3 },
          { code: 'B2', name: 'Cokelat Bar', price: 10000, stock: 2 }
        ];
        let balance = 0;
        let selectedCode = 'A2';
        let message = 'Pilih item dan masukkan saldo untuk menguji logika percabangan.';

        function render() {
          const selected = items.find((i) => i.code === selectedCode);

          container.innerHTML = `
            <div class="sim-box">
              <div class="sim-header">
                <span class="mono-tag">PREVIEW ALUR VENDING MACHINE</span>
                <strong>Saldo Anda: <span class="c-red">${formatRupiah(balance)}</span></strong>
              </div>
              <div class="vending-items">
                ${items
                  .map(
                    (item) => `
                  <button type="button" class="vending-item-btn ${item.code === selectedCode ? 'selected' : ''}" data-slot="${item.code}" ${item.stock === 0 ? 'disabled' : ''}>
                    <div style="display:flex; justify-content:space-between; margin-bottom:0.25rem;">
                      <strong>[${item.code}] ${escapeHTML(item.name)}</strong>
                      <span class="c-red">${formatRupiah(item.price)}</span>
                    </div>
                    <small class="c-muted">Stok tersisa: ${item.stock}</small>
                  </button>`
                  )
                  .join('')}
              </div>
              <div class="sim-controls">
                <button type="button" class="btn btn-sm btn-outline" data-add-cash="5000">+ Rp 5.000</button>
                <button type="button" class="btn btn-sm btn-outline" data-add-cash="10000">+ Rp 10.000</button>
                <button type="button" class="btn btn-sm btn-outline" data-add-cash="20000">+ Rp 20.000</button>
                <button type="button" class="btn btn-sm btn-primary" id="vending-buy">Beli [${selected ? selected.code : '-'}]</button>
                <button type="button" class="btn btn-sm btn-ghost" id="vending-reset">Reset</button>
              </div>
              <div class="sim-log">&gt; ${escapeHTML(message)}</div>
            </div>
          `;

          container.querySelectorAll('[data-slot]').forEach((btn) => {
            btn.addEventListener('click', function () {
              selectedCode = btn.getAttribute('data-slot');
              const item = items.find((i) => i.code === selectedCode);
              message = 'Slot [' + selectedCode + '] dipilih: ' + item.name + ' (' + formatRupiah(item.price) + ').';
              render();
            });
          });

          container.querySelectorAll('[data-add-cash]').forEach((btn) => {
            btn.addEventListener('click', function () {
              const cash = Number(btn.getAttribute('data-add-cash'));
              balance += cash;
              message = 'Saldo ditambahkan ' + formatRupiah(cash) + '. Total saldo: ' + formatRupiah(balance) + '.';
              render();
            });
          });

          container.querySelector('#vending-buy').addEventListener('click', function () {
            const item = items.find((i) => i.code === selectedCode);
            if (!item || item.stock <= 0) {
              message = 'Gagal: Stok slot [' + selectedCode + '] sedang habis.';
            } else if (balance < item.price) {
              message = 'Saldo kurang! Dibutuhkan ' + formatRupiah(item.price - balance) + ' lagi.';
            } else {
              const change = balance - item.price;
              item.stock -= 1;
              balance = 0;
              message =
                'Berhasil mengeluarkan ' +
                item.name +
                '! Kembalian: ' +
                formatRupiah(change) +
                '. Sisa stok: ' +
                item.stock +
                '.';
            }
            render();
          });

          container.querySelector('#vending-reset').addEventListener('click', function () {
            items[0].stock = 5;
            items[1].stock = 4;
            items[2].stock = 3;
            items[3].stock = 2;
            balance = 0;
            selectedCode = 'A2';
            message = 'Mesin di-reset ke kondisi awal.';
            render();
          });
        }

        render();
      }
    },

    'penjualan-elektronik': {
      id: 'penjualan-elektronik',
      categoryLabel: 'INFORMATION SYSTEM CONCEPT // DATA & TRANSAKSI',
      title: 'Sistem Penjualan Elektronik',
      summary:
        'Konsep sistem informasi penjualan produk elektronik dengan pengelolaan data produk dan transaksi.',
      goal:
        'Merancang alur analisis sistem informasi, relasi tabel produk dan detail transaksi di database, serta penghitungan total penjualan secara terstruktur.',
      architecture:
        'Perancangan sistem berbasis relasi entitas (tabel produk, transaksi, dan detail transaksi) yang mendukung pencatatan katalog barang elektronik, keranjang belanja, dan pembaruan stok.',
      stack: ['Analisis Sistem', 'MySQL', 'Database Management', 'Python / Java'],
      features: [
        'Pengelolaan katalog barang elektronik (kode produk, nama, harga, stok).',
        'Validasi kuantitas pembelian agar sesuai dengan stok tersedia.',
        'Perhitungan subtotal per item dan total pembayaran transaksi.',
        'Konsep pembaruan stok produk setelah transaksi selesai dicatat.'
      ],
      renderDemo: function (container, notify) {
        const catalog = [
          { sku: 'EL-01', name: 'Mouse Wireless', price: 245000, stock: 8 },
          { sku: 'EL-02', name: 'Keyboard Mechanical', price: 580000, stock: 5 },
          { sku: 'EL-03', name: 'Headset Gaming', price: 420000, stock: 6 },
          { sku: 'EL-04', name: 'SSD NVMe 512GB', price: 790000, stock: 4 }
        ];
        const cart = [];
        let lastReceipt = 'Tambahkan produk ke daftar transaksi lalu klik Checkout.';

        function render() {
          const total = cart.reduce((acc, item) => acc + item.price * item.qty, 0);

          container.innerHTML = `
            <div class="sim-box">
              <div class="sim-header">
                <span class="mono-tag">PREVIEW ALUR PENJUALAN ELEKTRONIK</span>
                <strong>Total Transaksi: <span class="c-red">${formatRupiah(total)}</span></strong>
              </div>
              <form class="sim-controls" id="sim-pos-form">
                <select class="sim-select" name="sku" aria-label="Pilih produk elektronik" style="flex: 1 1 200px;">
                  ${catalog
                    .map(
                      (p) =>
                        `<option value="${p.sku}" ${p.stock === 0 ? 'disabled' : ''}>${escapeHTML(p.name)} — ${formatRupiah(p.price)} (Stok: ${p.stock})</option>`
                    )
                    .join('')}
                </select>
                <input type="number" class="sim-input" name="qty" value="1" min="1" max="10" style="width: 82px;" aria-label="Jumlah beli" />
                <button type="submit" class="btn btn-sm btn-primary">+ Tambah</button>
                <button type="button" class="btn btn-sm btn-outline" id="pos-checkout" ${cart.length === 0 ? 'disabled' : ''}>Checkout</button>
              </form>
              <div class="sim-table-wrap">
                <table class="sim-table">
                  <thead>
                    <tr>
                      <th>SKU</th>
                      <th>Produk</th>
                      <th>Qty</th>
                      <th>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${
                      cart.length
                        ? cart
                            .map(
                              (c) => `
                        <tr>
                          <td><code>${escapeHTML(c.sku)}</code></td>
                          <td>${escapeHTML(c.name)}</td>
                          <td>${c.qty}</td>
                          <td>${formatRupiah(c.price * c.qty)}</td>
                        </tr>`
                            )
                            .join('')
                        : '<tr><td colspan="4" class="c-muted">Daftar item transaksi masih kosong.</td></tr>'
                    }
                  </tbody>
                </table>
              </div>
              <div class="sim-log">&gt; ${escapeHTML(lastReceipt)}</div>
            </div>
          `;

          const form = container.querySelector('#sim-pos-form');
          form.addEventListener('submit', function (e) {
            e.preventDefault();
            const fd = new FormData(form);
            const sku = String(fd.get('sku') || '');
            const qty = Number(fd.get('qty') || 1);
            const prod = catalog.find((p) => p.sku === sku);
            if (!prod || qty <= 0) return;

            const existing = cart.find((c) => c.sku === sku);
            const alreadyQty = existing ? existing.qty : 0;
            if (alreadyQty + qty > prod.stock) {
              lastReceipt = 'Stok ' + prod.name + ' tidak mencukupi (sisa ' + prod.stock + ').';
              render();
              return;
            }

            if (existing) {
              existing.qty += qty;
            } else {
              cart.push({ sku: prod.sku, name: prod.name, price: prod.price, qty: qty });
            }
            lastReceipt = 'Ditambahkan: ' + qty + 'x ' + prod.name + ' ke transaksi.';
            render();
          });

          container.querySelector('#pos-checkout').addEventListener('click', function () {
            if (!cart.length) return;
            cart.forEach((c) => {
              const prod = catalog.find((p) => p.sku === c.sku);
              if (prod) prod.stock = Math.max(0, prod.stock - c.qty);
            });
            lastReceipt = 'Simulasi selesai! Total transaksi: ' + formatRupiah(total) + '. Stok produk diperbarui.';
            cart.length = 0;
            notify('Simulasi transaksi penjualan elektronik selesai.');
            render();
          });
        }

        render();
      }
    }
  };

  window.PORTFOLIO_PROJECTS = PROJECTS;
})();
