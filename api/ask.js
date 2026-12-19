export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  try {
    const b = req.body || {};
    let messages = b.messages;
    if (!messages) {
      messages = [];
      if (b.system) messages.push({ role: 'system', content: b.system });
      if (Array.isArray(b.history)) messages.push(...b.history);
    }
    const payload = {
      model: b.model,
      messages,
      stream: !!b.stream,
      temperature: b.temperature,
      max_completion_tokens: b.max_completion_tokens || b.max || undefined,
    };
    if (b.reasoning_effort) payload.reasoning_effort = b.reasoning_effort;
    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${process.env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    res.setHeader('Content-Type', groqRes.headers.get('content-type') || 'application/json');
    res.status(groqRes.status);
    const buf = await groqRes.arrayBuffer();
    return res.send(Buffer.from(buf));
  } catch (e) { return res.status(500).json({ error: e.message }); }
}
