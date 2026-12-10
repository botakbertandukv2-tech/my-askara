# ASKARA AI — General Assistant

Aplikasi chat AI general dengan desain Light Premium. Frontend statis dan API serverless Vercel; API key Pollinations hanya berada di server.

## Fitur
- Chat general berbahasa Indonesia dan multi-turn context.
- Pemilih model dimuat dari endpoint model Pollinations.
- Riwayat chat disimpan lokal di browser.
- Tema terang/gelap dan layout mobile.
- API key tidak dikirim ke browser.

## Persiapan
1. Buat secret key di https://enter.pollinations.ai.
2. Pastikan key memiliki izin model teks yang ingin digunakan. Model dan harga/akses dapat berubah; cek katalog resmi: https://gen.pollinations.ai/docs.
3. Upload seluruh isi folder ini ke repository GitHub.
4. Import repository ke Vercel.
5. Di Vercel → Project → Settings → Environment Variables, tambahkan:
   - Name: `POLLINATIONS_API_KEY`
   - Value: secret key Pollinations kamu (`sk_...`)
   - Environments: Production, Preview, Development sesuai kebutuhan.
6. Redeploy setelah menambahkan atau mengubah Environment Variable.

## Jalankan lokal
Perlu Node.js 20+ dan Vercel CLI:
```bash
npm install -g vercel
vercel dev
```
Buat file `.env.local` berdasarkan `.env.example`, lalu isi `POLLINATIONS_API_KEY`. Jangan commit `.env.local`.

## Struktur
```text
askara-ai/
├── api/
│   ├── chat.js
│   └── models.js
├── index.html
├── app.js
├── style.css
├── package.json
├── vercel.json
├── .env.example
└── README.md
```

## Catatan penting
- Jangan pernah menaruh secret key di `app.js`, `index.html`, atau variabel `VITE_*`/`NEXT_PUBLIC_*`.
- Jangan membagikan secret key melalui screenshot, chat publik, atau repository.
- Model yang tampil di dropdown bukan jaminan gratis. Harga, saldo, batas penggunaan, dan izin mengikuti akun serta katalog Pollinations.
- Riwayat percakapan disimpan di browser/perangkat yang sedang digunakan; belum ada akun/login atau sinkronisasi cloud.
- Endpoint chat menggunakan non-streaming response untuk versi awal.
