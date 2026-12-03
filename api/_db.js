// Utilidades compartidas por las funciones de /api (los archivos que empiezan con "_" no son rutas en Vercel).
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

const KEYS = {
  mesas: 'casorio:mesas',          // estado del organizador (invitados, mesas, códigos)
  rsvp: 'casorio:rsvp',            // hash: código del invitado -> última confirmación (JSON)
  canciones: 'casorio:canciones',  // lista de canciones sugeridas (JSON)
};

const hayBase = () => Boolean(URL_ && TOKEN);

async function redis(cmd) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

// Busca al invitado por su código dentro del estado de las mesas.
async function buscarInvitado(codigo) {
  if (!codigo) return null;
  const raw = await redis(['GET', KEYS.mesas]);
  if (!raw) return null;
  const guests = (JSON.parse(raw).state || {}).guests || [];
  return guests.find(g => g.code && g.code === codigo) || null;
}

const leerBody = req => (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {});
const texto = (v, max) => String(v == null ? '' : v).trim().slice(0, max);

module.exports = { redis, KEYS, hayBase, buscarInvitado, leerBody, texto };
