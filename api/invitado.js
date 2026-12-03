// Público: devuelve el nombre y si tiene +1 para el código del link de la invitación.
// GET /api/invitado?c=CODIGO  ->  { nombre, mas1, acompanante }
const { hayBase, buscarInvitado, texto } = require('./_db');

async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).end(); }
  if (!hayBase()) return res.status(500).json({ error: 'Falta conectar la base' });
  try {
    const g = await buscarInvitado(texto(req.query && req.query.c, 20));
    if (!g) return res.status(404).json({ error: 'No encontramos esa invitación' });
    return res.status(200).json({ nombre: g.name || '', mas1: !!g.plusOne, acompanante: g.plusOneName || '' });
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e) });
  }
}

module.exports = handler;
