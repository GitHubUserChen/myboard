export default async function handler(req, res) {
  const { term = "" } = req.query || {};
  const country = ["cn", "hk", "tw", "us"].includes(req.query?.country) ? req.query.country : "us";
  if (!term || String(term).length > 200) return res.status(400).json({ results: [] });
  try {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=${country}&media=music&entity=song&limit=25`;
    const r = await fetch(url, { headers: { "User-Agent": "MyBoard/1.0" } });
    if (!r.ok) return res.status(502).json({ results: [] });   // 403 = rate limited; the page then asks Apple directly
    const data = await r.json();
    res.setHeader("Cache-Control", "s-maxage=86400, stale-while-revalidate=604800");
    return res.status(200).json(data);
  } catch (e) {
    return res.status(502).json({ results: [] });
  }
}
