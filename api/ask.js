export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(200).end();
  const { model, system, history, temperature, max } = req.body;
  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${process.env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, messages: system ? [{ role: 'system', content: system }, ...history] : history, temperature: temperature ?? 0.7, max_completion_tokens: max ?? 1200 })
  });
  return res.status(r.status).json(await r.json());
}

