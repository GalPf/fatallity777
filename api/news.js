// Vercel Serverless Function  ->  GET /api/news?q=futebol&lang=pt
// A chave fica na variavel de ambiente CURRENTS_API_KEY (nunca no HTML).
module.exports = async (req, res) => {
  const key = process.env.CURRENTS_API_KEY;
  if (!key) return res.status(500).json({ erro: 'CURRENTS_API_KEY nao configurada' });

  const q = String(req.query.q || 'futebol').slice(0, 60);
  const lang = /^[a-z]{2}$/.test(req.query.lang || '') ? req.query.lang : 'pt';
  const url = 'https://api.currentsapi.services/v1/search?' +
    new URLSearchParams({ keywords: q, language: lang, page_size: '30', apiKey: key });

  try {
    const r = await fetch(url);
    const d = await r.json();
    if (d.status !== 'ok') return res.status(502).json({ erro: 'Falha na Currents API' });
    const noticias = (d.news || []).map(n => ({
      id: n.id, titulo: n.title, resumo: n.description,
      url: n.url, imagem: n.image && n.image !== 'None' ? n.image : null,
      fonte: n.author || '', data: n.published
    }));
    // cache de 5 min no CDN: protege o limite diario da API gratuita
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    res.status(200).json({ noticias });
  } catch (e) {
    res.status(500).json({ erro: 'Erro ao buscar noticias' });
  }
};
