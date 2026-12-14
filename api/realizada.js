export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ success: false });
  const data = req.body;
  if (!data?.email || !Number.isInteger(data.acertos) || data.acertos < 0 ||
      data.acertos > 12 || !Number.isFinite(data.nota) || !Number.isFinite(data.desconto)) {
    return res.status(400).json({ success: false });
  }
  const success = await sendMake(data);
  return res.status(success ? 200 : 502).json({ success });
}

async function sendMake(data) {
  const destination = '9snkvt1x9ar3a5w3kf4kpcoyqziol9i6';
  if (!/^\S+@[^\s@]+\.\S+$/.test(data.email || '')) return false;
  const fields = ['nome', 'name', 'email', 'telefone', 'phone', 'whatsapp', 'formacao',
    'graduacao', 'education', 'area', 'education_area', 'utm_source', 'utm_medium',
    'utm_campaign', 'utm_content', 'utm_term', 'nota', 'acertos', 'desconto'];
  const payload = Object.fromEntries(fields.map(field => [field, data[field] ?? '']));
  if (Object.values(payload).some(value =>
    !['string', 'number'].includes(typeof value) || String(value).length > 500)) return false;
  try {
    const response = await fetch('https://hook.us1.make.com/' + destination, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        nome: payload.nome || payload.name,
        telefone: payload.telefone || payload.phone || payload.whatsapp,
        formacao: payload.formacao || payload.graduacao || payload.education,
        area: payload.area || payload.education_area,
        data_inscricao: new Date().toISOString()
      }),
      signal: AbortSignal.timeout(2500)
    });
    if (!response.ok) console.error('Make rejeitou o envio', response.status);
    return response.ok;
  } catch {
    console.error('Falha de comunicação com Make');
    return false;
  }
}
