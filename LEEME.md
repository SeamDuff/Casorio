# Casorio: mesas + invitación (Vercel + Upstash)

## Qué hay en el sitio
- `/` → organizador de mesas, con dos pestañas:
  - **Mesas**: arrastrar invitados a las mesas (como siempre).
  - **Envíos**: mandar la invitación por WhatsApp a cada invitado y ver quién confirmó.
- `/invitacion/?c=CODIGO` → la invitación personalizada de cada invitado (nombre, si viene con +1, confirmación y canciones).

## Archivos
- `index.html`: organizador de mesas + pestaña Envíos.
- `invitacion/index.html` y `invitacion/fotos/`: la invitación.
- `api/mesas.js`: lee y guarda las mesas (con contraseña).
- `api/invitado.js`: público, le dice a la invitación el nombre y si tiene +1 según el código del link.
- `api/confirmar.js`: público, guarda confirmaciones y canciones (si alguien responde dos veces, queda la última).
- `api/respuestas.js`: con contraseña, la pestaña Envíos lee de acá las respuestas y canciones (y puede borrar una, por ejemplo las de prueba).
- `api/_db.js`: conexión a la base, compartida por las funciones.

## Configuración en Vercel (ya hecha)
- Base Upstash conectada al proyecto (`KV_REST_API_URL`, `KV_REST_API_TOKEN`).
- Variable `MESAS_CLAVE` con la contraseña de las mesas.

## Cómo se usa
1. Cargar a todos en la pestaña Mesas: botón **Importar Excel / CSV** con la planilla modelo (columnas `Nombre, Apellido, +1, Acompañante, Grupo, Celular, Notas, Mesa`; el saludo usa solo el Nombre), o "Pegar lista". Una fila por invitación: si una pareja recibe un solo link, va en una fila con +1. Si se vuelve a importar la planilla, los que ya estaban (mismo nombre) se actualizan y mantienen su link.
2. Cada invitado tiene un código propio que se crea solo. Su link aparece al editarlo y en la pestaña Envíos.
3. En **Envíos**: cargar el celular (ej. `11 2345 6789`), tocar **WhatsApp** → se abre el chat con el mensaje listo y queda marcada como enviada. Los textos de los mensajes se editan arriba (`{nombre}` y `{link}` se completan solos).
4. Las confirmaciones aparecen solas: en Envíos (con acompañante, comida y mensaje) y en Mesas (✓ o "no viene"). Quien no viene no se saca solo de la mesa: se marca para que lo saquen ustedes.
5. Filtros útiles: "Enviadas sin respuesta" (para mandar el **Recordatorio**) y "Confirmaron y sin mesa".

## Ojo
- No borrar y volver a crear a un invitado después de mandarle el link: el código nuevo es distinto y el link viejo deja de reconocerlo (igual su respuesta llega, en "Respuestas sin invitado en la lista").
- Los links viejos de `generar-links.html` (`?i=` o `?n=`) siguen andando, pero esas respuestas no quedan asociadas a nadie de la lista.
