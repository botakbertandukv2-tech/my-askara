
export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");

    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const response = await fetch(
      "https://gen.pollinations.ai/text/models",
      {
        method: "GET",
        headers: {
          "Accept": "application/json"
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: "Gagal mengambil daftar model Pollinations."
      });
    }

    return res.status(200).json(data);

  } catch (error) {
    console.error("Models API Error:", error);

    return res.status(500).json({
      error: "Terjadi kesalahan saat mengambil model AI."
    });
  }
}
