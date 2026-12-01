// Genera un archivo de calendario (.ics) con los recordatorios de la semana.
// En el iPhone, al abrirlo, Calendario ofrece "Añadir todo" y avisa a la hora indicada.
// Los eventos llegan codificados en la URL (base64url de JSON), así no se guarda nada en el servidor.

function esc(s) {
  return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n').slice(0, 900);
}

function stamp(d) {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

export async function GET(request) {
  const url = new URL(request.url);
  const raw = url.searchParams.get('d') || '';
  if (raw.length > 12000) return new Response('Demasiados datos', { status: 413 });
  let events;
  try {
    events = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'));
    if (!Array.isArray(events)) throw new Error();
  } catch {
    return new Response('Datos no válidos', { status: 400 });
  }
  const now = stamp(new Date());
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Chef Privado//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE', 'TZID:Europe/Madrid',
    'BEGIN:STANDARD', 'DTSTART:19701025T030000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'TZNAME:CET', 'END:STANDARD',
    'BEGIN:DAYLIGHT', 'DTSTART:19700329T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'TZNAME:CEST', 'END:DAYLIGHT',
    'END:VTIMEZONE'];
  for (const e of events.slice(0, 40)) {
    if (!/^\d{8}T\d{6}$/.test(e.start || '')) continue;
    const dur = Math.max(5, Math.min(600, Number(e.dur) || 10));
    lines.push('BEGIN:VEVENT',
      `UID:${esc(e.id || Math.random().toString(36).slice(2))}@chefprivado`,
      `DTSTAMP:${now}`,
      `DTSTART;TZID=Europe/Madrid:${e.start}`,
      `DURATION:PT${dur}M`,
      `SUMMARY:${esc(e.title || 'Chef Privado')}`,
      `DESCRIPTION:${esc(e.desc || '')}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(e.title || 'Chef Privado')}`, 'TRIGGER:PT0M', 'END:VALARM',
      'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return new Response(lines.join('\r\n'), {
    headers: { 'content-type': 'text/calendar; charset=utf-8', 'content-disposition': 'inline; filename="chef-privado.ics"', 'cache-control': 'no-store' },
  });
}
