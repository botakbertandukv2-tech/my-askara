# ASKARA AI

Starter project Askara AI: antarmuka orb 3D, chat teks, input suara browser, dan jawaban suara browser. Backend API berjalan sebagai Vercel Function — tidak perlu VPS.

## Persiapan
- Node.js 20 atau lebih baru
- Akun Vercel
- API key dari penyedia AI yang mendukung format OpenAI Chat Completions

## Jalankan lokal
```bash
npm install
cp .env.example .env
```
Isi `.env` dengan API key dan model yang tersedia dari provider pilihanmu, lalu:
```bash
npm run dev
```
Buka alamat lokal yang ditampilkan Vite. Endpoint `/api` berjalan paling mudah melalui Vercel CLI saat pengembangan lokal:
```bash
npm i -g vercel
vercel dev
```

## Deploy ke Vercel
1. Ekstrak ZIP ini.
2. Upload folder project ke repository GitHub.
3. Di Vercel pilih **Add New → Project**, lalu import repository tersebut.
4. Framework preset: Vite (biasanya terdeteksi otomatis).
5. Di **Project → Settings → Environment Variables**, tambahkan:
   - `AI_API_KEY` = API key provider AI kamu
   - `AI_BASE_URL` = URL dasar API OpenAI-compatible provider (default OpenRouter)
   - `AI_MODEL` = ID model yang tersedia di akun provider
   - `APP_URL` = URL website Askara AI (opsional)
6. Deploy ulang setelah mengubah Environment Variables.

## Catatan
- API key hanya dibaca oleh `api/chat.js` di server, bukan dikirim ke browser.
- Jangan commit file `.env` dan jangan tempel API key di chat, screenshot, atau kode frontend.
- Jika API key pernah terlanjur dibagikan, cabut/revoke key tersebut di dashboard provider lalu buat key baru.
- Mikrofon dan speech synthesis bergantung pada dukungan browser dan izin pengguna. Gunakan HTTPS (Vercel sudah menyediakan HTTPS).
- Speech recognition pada browser tertentu dapat memerlukan koneksi internet.
- Versi ini belum memiliki login, penyimpanan riwayat, streaming jawaban, maupun percakapan realtime dua arah.
