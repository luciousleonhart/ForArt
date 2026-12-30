# For Fourtyia Arteuary 💌

Website pengakuan perasaan (*confession*) yang interaktif, mobile-first (cocok dibuka lewat scan QR code di HP), dan siap di-host gratis di **GitHub Pages** tanpa perlu install atau build apa pun.

## Cara Edit Sebelum Upload

Cukup buka dan edit file **`config.js`**:
1. **`senderName`**: Ganti `"[Namamu]"` dengan namamu atau inisialmu (tampil di bawah `"Always,"` dan di kartu tanggal jadian). Kosongkan `""` jika ingin berhenti di `"Always,"`.
2. **`whatsappNumber`** *(opsional)*: Isi nomor WhatsApp format internasional tanpa `+` atau `0` di depan (contoh: `"6281234567890"`) supaya muncul tombol **"Send my answer on WhatsApp ♥"** di layar akhir. Jika dikosongkan, tombolnya otomatis disembunyikan.
3. **`dateIdeas`**, **`psNote`**, & **`photoPrompt`**: Bebas diubah sesuai selera (termasuk ajakan foto Polaroid setelah dia klik **Yes** / **Sure**).

## Cara Upload ke GitHub & Aktifkan GitHub Pages

1. Buat repository baru di GitHub (misalnya bernama `for-fourtyia` dan set **Public** agar GitHub Pages gratis aktif).
2. Upload semua file dari folder ini (`index.html`, `styles.css`, `script.js`, `config.js`) ke root repository tersebut. *(File `qr-generator.html` dan `README.md` boleh ikut atau disimpan lokal saja di PC.)*
3. Masuk ke tab **Settings** → **Pages** di repository GitHub kamu.
4. Pada bagian **Build and deployment** → **Source**, pilih **Deploy from a branch**.
5. Pilih branch **`main`** dan folder **`/ (root)`**, lalu klik **Save**.
6. Tunggu 1–2 menit, GitHub akan memberikan link seperti:
   `https://usernamekamu.github.io/for-fourtyia/`

## Cara Buat QR Code

1. Buka file **`qr-generator.html`** langsung di browser (klik 2x dari File Explorer).
2. Tempel link GitHub Pages kamu ke kolom URL.
3. Pilih gaya kartu QR (`Kartu Estetik` atau `QR Polos`), lalu klik **Download QR Card (PNG)**.

## Catatan Penting Saat Testing

Saat kamu mencoba menekan tombol **Yes** atau **Sure**, browser di HP/PC kamu akan menyimpan tanggal percobaan tersebut di `localStorage` supaya counter hubungan tetap berjalan saat halaman di-refresh.

- Untuk mengulang dari amplop tertutup setelah testing, klik **"Reset preview"** di bagian paling bawah layar akhir, atau buka URL dengan tambahan `?reset=1` (contoh: `https://usernamekamu.github.io/for-fourtyia/?reset=1`).
- Di HP Fourtyia nanti (yang belum pernah membuka halaman ini), amplop akan mulai dari awal dan tanggal jadiannya otomatis terkunci sesuai waktu nyata saat dia menekan **Yes** atau **Sure**!
