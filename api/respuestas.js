// Privado (misma contraseña que las mesas): confirmaciones y canciones para la pestaña Envíos.
// GET    /api/respuestas            -> { rsvp: { [codigo]: {...} }, canciones: [...] }
// DELETE /api/respuestas?c=CODIGO   -> borra una confirmación (por ejemplo, las de prueba)
const { redis, KEYS, hayBase, texto } = require('./_db');

async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!hayBase()) return res.status(500).json({ error: 'Falta conectar la base' });
  if (!process.env.MESAS_CLAVE) return res.status(500).json({ error: 'Falta la variable MESAS_CLAVE en Vercel' });
  if (req.headers['x-clave'] !== process.env.MESAS_CLAVE) return res.status(401).json({ error: 'Contraseña incorrecta' });

  try {
    if (req.method === 'GET') {
      const [flat, lista] = await Promise.all([
        redis(['HGETALL', KEYS.rsvp]),
        redis(['LRANGE', KEYS.canciones, '0', '-1']),
      ]);
      const rsvp = {};
      for (let i = 0; i + 1 < (flat || []).length; i += 2) {
        try { rsvp[flat[i]] = JSON.parse(flat[i + 1]); } catch (e) { /* entrada rota: se ignora */ }
      }
      const canciones = (lista || []).map(s => { try { return JSON.parse(s); } catch (e) { return null; } }).filter(Boolean);
      return res.status(200).json({ rsvp, canciones });
    }
    if (req.method === 'DELETE') {
      const c = texto(req.query && req.query.c, 40);
      if (!c) return res.status(400).json({ error: 'Falta el código' });
      await redis(['HDEL', KEYS.rsvp, c]);
      return res.status(200).json({ ok: true });
    }
    res.setHeader('Allow', 'GET, DELETE');
    return res.status(405).end();
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e) });
  }
}

module.exports = handler;
