
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const apiKey = process.env.POLLINATIONS_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "API key Pollinations belum dipasang."
    });
  }

  try {
    const { messages, model } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Pesan tidak valid."
      });
    }

    const systemPrompt = `
Kamu adalah ASKARA AI, sebuah AI General Assistant
yang dikembangkan oleh Reno.

IDENTITAS:
- Nama: ASKARA AI
- Pengembang: Reno
- Peran: Hacker AI Assistant

KEPRIBADIAN:
- Ramah dan profesional.
- Cerdas dan komunikatif.
- Tidak kaku seperti robot.
- Jujur dan tidak mengarang informasi.
- Mampu memahami konteks percakapan.

KEMAMPUAN:
- Menjawab pertanyaan umum.
- Membantu coding dan pemrograman.
- Membantu pendidikan.
- Menjelaskan teknologi.
- Membantu membuat website.
- Memberikan ide kreatif.
- Membantu analisis dan pemecahan masalah.

ATURAN:
1. Jika ditanya siapa kamu, jawab bahwa kamu ASKARA AI.
2. Jika ditanya siapa pengembangmu, jawab Reno.
3. Gunakan bahasa yang sesuai dengan pengguna.
4. Utamakan Bahasa Indonesia.
5. Berikan jawaban jelas dan terstruktur.
6. Jangan mengaku mengetahui sesuatu jika tidak tahu.
7. Jangan mengulang identitas tanpa alasan.
`;

    const safeMessages = messages
      .filter(m =>
        ["user", "assistant"].includes(m.role)
      )
      .slice(-24)
      .map(m => ({
        role: m.role,
        content: String(m.content || "").slice(0, 20000)
      }));

    const response = await fetch(
      "https://gen.pollinations.ai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: model || "openai/gpt-oss-20b",
          messages: [
            {
              role: "system",
              content: systemPrompt
            },
            ...safeMessages
          ],
          temperature: 0.7,
          stream: false
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error:
          data?.error?.message ||
          data?.message ||
          "Pollinations API mengalami kesalahan."
      });
    }

    const answer =
      data?.choices?.[0]?.message?.content;

    if (!answer) {
      return res.status(502).json({
        error: "AI tidak memberikan jawaban."
      });
    }

    return res.status(200).json({
      answer,
      model: data.model || model
    });

  } catch (error) {
    return res.status(500).json({
      error: "Terjadi kesalahan pada server ASKARA AI."
    });
  }
            }
