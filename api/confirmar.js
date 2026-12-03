// Público: guarda la confirmación de asistencia o una canción sugerida desde la invitación.
// POST /api/confirmar  { tipo: "confirmacion" | "cancion", codigo, ... }
// Si el mismo invitado responde dos veces, queda la última respuesta.
const crypto = require('crypto');
const { redis, KEYS, hayBase, buscarInvitado, leerBody, texto } = require('./_db');

const MAX_CANCIONES = 1000;

async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).end(); }
  if (!hayBase()) return res.status(500).json({ error: 'Falta conectar la base' });

  let b;
  try { b = leerBody(req); } catch (e) { return res.status(400).json({ error: 'Datos inválidos' }); }
  const codigo = texto(b.codigo, 20);

  try {
    const g = codigo ? await buscarInvitado(codigo) : null;
    const base = { codigo: g ? codigo : '', invitado: g ? g.name : '', at: new Date().toISOString() };

    if (b.tipo === 'cancion') {
      const cancion = texto(b.cancion, 200);
      if (!cancion) return res.status(400).json({ error: 'Falta la canción' });
      await redis(['LPUSH', KEYS.canciones, JSON.stringify({ ...base, nombre: texto(b.nombre, 80), cancion })]);
      await redis(['LTRIM', KEYS.canciones, '0', String(MAX_CANCIONES - 1)]);
      return res.status(200).json({ ok: true });
    }

    if (b.tipo === 'confirmacion') {
      const asiste = b.asiste === 'Sí' ? 'Sí' : b.asiste === 'No' ? 'No' : '';
      const nombre = texto(b.nombre, 80);
      if (!asiste || !nombre) return res.status(400).json({ error: 'Faltan datos' });
      const acompanante = asiste === 'Sí' && g && g.plusOne ? texto(b.acompanante, 80) : '';
      const r = {
        ...base,
        nombre,
        asiste,
        cantidad: asiste === 'Sí' ? (acompanante ? 2 : 1) : 0,
        acompanante,
        dieta: asiste === 'Sí' ? texto(b.dieta, 120) : '',
        dieta_acompanante: acompanante ? texto(b.dieta_acompanante, 120) : '',
        mensaje: texto(b.mensaje, 1000),
      };
      // Sin código válido (link genérico o viejo) se guarda aparte, para revisarlo a mano.
      const campo = g ? codigo : 'sin-codigo:' + crypto.randomBytes(4).toString('hex');
      await redis(['HSET', KEYS.rsvp, campo, JSON.stringify(r)]);
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ error: 'Tipo inválido' });
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e) });
  }
}

module.exports = handler;
