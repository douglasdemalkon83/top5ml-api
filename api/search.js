export default async function handler(req, res) {
  // CORS (para o GitHub Pages conseguir chamar)
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  try {
    const q = (req.query.q || "notebook").toString().trim();
    const mlUrl = `https://api.mercadolivre.com/sites/MLB/search?q=${encodeURIComponent(q)}&limit=50`;

    const r = await fetch(mlUrl);
    if (!r.ok) {
      return res.status(502).json({ error: "Erro ao consultar Mercado Livre", status: r.status });
    }

    const data = await r.json();

    const top5 = (data.results || [])
      .filter(p => typeof p.price === "number" && p.permalink && p.thumbnail)
      .sort((a, b) => a.price - b.price)
      .slice(0, 5)
      .map(p => ({
        id: p.id,
        title: p.title,
        price: p.price,
        thumbnail: p.thumbnail,
        permalink: p.permalink,
        condition: p.condition,
        seller_id: p.seller?.id
      }));

    return res.status(200).json({
      query: q,
      count: top5.length,
      products: top5
    });
  } catch (e) {
    return res.status(500).json({ error: "Erro interno", detail: String(e?.message || e) });
  }
}
