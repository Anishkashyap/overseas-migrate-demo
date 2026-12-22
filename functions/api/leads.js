const reply = (status, body = { ok: false }) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  if (!env.TURNSTILE_SITE_KEY || !env.TURNSTILE_SECRET_KEY ||
      !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(env.SHEET_URL) ||
      !(env.LEAD_SECRET?.length >= 32)) return reply(503);
  if (request.method === 'GET') return reply(200, { sitekey: env.TURNSTILE_SITE_KEY });
  if (request.method !== 'POST') return reply(405);
  if (request.headers.get('Origin') !== url.origin) return reply(403);
  if (!/^application\/json\b/i.test(request.headers.get('content-type'))) return reply(415);
  if (!(Number(request.headers.get('content-length') ?? Infinity) <= 8192)) return reply(413);
  const data = await request.json().catch(() => null);
  if (!data || data.website || data.consent !== true ||
      !/^[a-f0-9-]{36}$/.test(String(data.id)) || typeof data.id !== 'string' ||
      typeof data.token !== 'string' || !data.token || data.token.length > 2048) return reply(400);
  const lead = { id: data.id, consent: true };
  for (const key of ['name','email','phone','country','reason','qualification','page']) {
    const value = data[key];
    if (typeof value !== 'string' || !value.trim() || value.length > 254 ||
        /[\x00-\x1f\x7f]/.test(value)) return reply(400);
    lead[key] = value.trim();
  }
  if (!/^\p{L}[\p{L} .'’-]{1,99}$/u.test(lead.name) ||
      !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(lead.email) ||
      !/^\+?[\d ().-]{7,30}$/.test(lead.phone) ||
      !/^\d{7,15}$/.test(lead.phone.replace(/\D/g,'')) ||
      !/^\/(?:(?:index|about|contact)(?:\.html|\/)?)?$/.test(lead.page) ||
      !['UK','Canada','Australia','US','Germany','Dubai','Japan','Europe'].includes(lead.country) ||
      !['High School (10th)','Higher Secondary (12th)','Diploma','Bachelor’s Degree','Master’s Degree','Doctorate (PhD)','Other'].includes(lead.qualification) ||
      !['Study / Education','Tourism / Visit','Work / Employment','Permanent Residency / Immigration','Business','Family / Visiting Relatives','Other'].includes(lead.reason)) return reply(400);
  try {
    const check = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: data.token }),
      signal: AbortSignal.timeout(8000)
    });
    const proof = await check.json();
    if (!check.ok || !proof.success || proof.hostname !== url.hostname || proof.action !== 'consultation') return reply(403);
    const saved = await fetch(env.SHEET_URL, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: env.LEAD_SECRET, lead }), signal: AbortSignal.timeout(25000)
    });
    const result = await saved.json();
    if (saved.ok && result.ok === true && result.id === lead.id) return reply(200, { ok: true });
    return reply(result.limited ? 429 : 502);
  } catch {
    return reply(502);
  }
}
