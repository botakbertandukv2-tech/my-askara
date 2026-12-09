
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      error: 'Method tidak diizinkan. Gunakan POST.'
    });
  }

  const apiKey = process.env.AI_API_KEY;
  const baseUrl = process.env.AI_BASE_URL || 'https://openrouter.ai/api/v1';
  const model = process.env.AI_MODEL || 'openai/gpt-4o-mini';

  if (!apiKey) {
    return res.status(500).json({
      error: 'AI_API_KEY belum dipasang di Environment Variables Vercel.'
    });
  }

  let message = req.body?.message;

  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({
      error: 'Pesan kosong atau format request tidak valid.'
    });
  }

  try {
    const endpoint = `${baseUrl.replace(/\/+$/, '')}/chat/completions`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://my-askara.vercel.app',
        'X-Title': 'Askara AI'
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content:
              'Kamu adalah Askara AI, asisten AI yang dikembangkan oleh Reno. ' +
              'Kamu ramah, teknis, fokus pada coding, teknologi, dan pembelajaran. ' +
              'Jawab menggunakan bahasa yang dipakai pengguna.'
          },
          {
            role: 'user',
            content: message.trim()
          }
        ],
        temperature: 0.7
      })
    });

    const result = await response.json();

    if (!response.ok) {
      console.error('OpenRouter error:', result);

      return res.status(response.status).json({
        error:
          result?.error?.message ||
          result?.message ||
          `OpenRouter mengembalikan status ${response.status}.`
      });
    }

    const reply = result?.choices?.[0]?.message?.content;

    if (!reply) {
      return res.status(502).json({
        error: 'AI tidak mengirimkan jawaban yang valid.'
      });
    }

    return res.status(200).json({ reply });

  } catch (error) {
    console.error('Askara server error:', error);

    return res.status(500).json({
      error: error.message || 'Terjadi kesalahan pada server Askara.'
    });
  }
}
