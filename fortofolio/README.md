# Portfolio Personal — Galih Ramadhan

Website personal portfolio modern, responsif, dan interaktif bertema dark-mode (hitam, merah crimson, dan putih) untuk memperkenalkan profil **Galih Ramadhan**, Mahasiswa Teknik Informatika **Universitas Teknologi Bandung** (Angkatan 2025).

## Struktur Folder

```text
d:\fortofolio\
├── index.html               # Struktur semantik HTML5 (6 section + modal interaktif)
├── css\
│   └── styles.css           # Styling dark-mode, layout responsif & animasi scroll
├── assets\
│   ├── images\
│   │   └── galih.png        # Foto profil Galih Ramadhan
│   └── music\
│       └── lagu.mpeg        # Background music lokal
├── js\
│   ├── music.js             # Controller audio, volume & visualisasi Web Audio API
│   ├── projects.js          # Data detail arsitektur & simulator interaktif 4 proyek
│   └── main.js              # Navigasi, scrollspy, canvas, filter, modal, form & clipboard
└── README.md
```

## Cara Menjalankan

1. **Jalankan lewat local server Python (Disarankan untuk Web Audio API `AnalyserNode`)**:
   ```bash
   python -m http.server 8000
   ```
   Lalu buka `http://localhost:8000` di browser.
2. **Atau buka langsung**: Klik dua kali file `index.html` di browser modern (Chrome, Edge, Firefox).

## Cara Kustomisasi

- **Background Music**: Taruh file musik lokal Anda di `assets/music/` lalu ubah `src` di objek `MUSIC_CONFIG` pada bagian paling atas file `js/music.js` (misalnya `assets/music/lagu.mpeg`).
- **Foto Profil**: Simpan foto Anda di `assets/images/` (misalnya `profile.jpg`) lalu ubah atribut `src` pada elemen `<img id="profile-img">` di `index.html`.
- **Kontak**: Perbarui alamat email, nomor WhatsApp (`wa.me/...`), username Instagram, dan tautan LinkedIn pada section `#contact` di `index.html` serta pada handler tombol kirim WhatsApp/Email di `js/main.js`.
