// Menu, language, filters, photos, map and enquiry forms.
{
  const LEADS = 'https://script.google.com/macros/s/AKfycbwVqqXvt60rFxYjRjt5NGTOfwfOAJG4wZr9205K-SeNM8zTJBpJbB1sKwMwRZWe40U7AQ/exec';
  const WA = '919090129012';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, gu = () => root.dataset.lang === 'gu', say = (en, g) => (gu() ? g : en);
  const waLink = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;

  /* menu and language */
  const menu = $('.menu'), nav = $('#nav');
  menu.addEventListener('click', () => { const on = nav.classList.toggle('show'); menu.setAttribute('aria-expanded', on); });
  const setLang = () => { root.lang = gu() ? 'gu' : 'en'; };
  setLang();
  $('[data-lang-switch]').addEventListener('click', () => {
    if (gu()) delete root.dataset.lang; else root.dataset.lang = 'gu';
    try { localStorage.sgLang = gu() ? 'gu' : 'en'; } catch (e) { /* private mode */ }
    setLang(); count();
  });

  /* the hero has its own buttons, so the WhatsApp button waits until it is scrolled past */
  const hero = $('.hero');
  if (hero) new IntersectionObserver(([e]) => document.body.classList.toggle('at-top', e.intersectionRatio > 0.35), { threshold: [0, 0.35, 0.6] }).observe(hero);

  /* silent film plays only while visible */
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const v of $$('video[data-auto]')) { if (calm) v.controls = true; else new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => { v.controls = true; }); else v.pause(); }, { threshold: 0.3 }).observe(v); }

  /* project filter */
  const chips = $$('[data-filter]'), cards = $$('.grid .card');
  function count() {
    const el = $('.count'); if (!el) return; const n = cards.filter((c) => !c.hidden).length;
    el.textContent = say(`${n} ${n === 1 ? 'project' : 'projects'}`, `${n} પ્રોજેક્ટ`);
  }
  for (const c of chips) c.addEventListener('click', () => {
    const f = c.dataset.filter; for (const o of chips) o.setAttribute('aria-pressed', o === c);
    for (const k of cards) { const { status, type } = k.dataset; k.hidden = !(f === 'all' || f === status || f === type || (f === 'plots' && type.includes('plots'))); }
    count();
  });
  count();

  /* photos, plans and map */
  const zoom = $('#zoom');
  for (const b of $$('[data-zoom]')) b.addEventListener('click', () => { const i = $('img', zoom); i.src = b.dataset.zoom; i.alt = $('img', b).alt; zoom.showModal(); });
  for (const d of $$('dialog')) d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('.close') || (d === zoom && e.target.tagName === 'IMG')) d.close(); });
  for (const m of $$('[data-map]')) $('button', m).addEventListener('click', (e) => {
    const f = document.createElement('iframe'); f.src = m.dataset.map; f.title = 'Map'; f.referrerPolicy = 'no-referrer-when-downgrade'; m.prepend(f); e.currentTarget.remove();
  });

  /* valuation: the WhatsApp link always carries what has been typed */
  const val = $('[data-valuation]');
  if (val) { val.addEventListener('submit', (e) => e.preventDefault()); val.addEventListener('input', () => {
    const lines = ['Hello Silvassa Group, I would like a valuation for my property.', ''];
    for (const [k, v] of new FormData(val)) if (v.trim()) lines.push(`${k}: ${v.trim()}`);
    $('a.btn', val).href = waLink(lines.join('\n'));
  }); }

  /* brochure */
  const dlg = $('#brochure'), bro = $('[data-brochure]');
  if (bro) bro.addEventListener('click', () => dlg.showModal());

  /* leads: saved to the Google Sheet. "Thank you" shows only when the Sheet confirms. */
  const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  for (const d of $$('input[type=date]')) d.min = today.toISOString().slice(0, 10);

  async function save(payload) {
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
    try {
      const r = await fetch(LEADS, { method: 'POST', body: new URLSearchParams({ payload: JSON.stringify(payload) }), signal: stop.signal });
      return (await r.json()).ok === true;
    } catch (e) { return false; } finally { clearTimeout(timer); }
  }
  const link = (href, text) => { const a = document.createElement('a'); a.className = 'btn'; a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = text; return a; };

  for (const f of $$('[data-lead]')) f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(f)), err = $('.err', f), done = $('.done', f), btn = $('button[type=submit]', f);
    const name = v.name.trim(), digits = v.phone.replace(/\D/g, '').replace(/^0+/, ''), okPhone = /^(91)?[6-9]\d{9}$/.test(digits);
    f.elements.name.setAttribute('aria-invalid', !name); f.elements.phone.setAttribute('aria-invalid', !okPhone);
    err.textContent = !name ? say('Enter your name.', 'તમારું નામ લખો.') : !okPhone ? say('Enter a 10-digit Indian mobile number.', '10 અંકનો મોબાઇલ નંબર લખો.') : '';
    if (err.textContent) { f.elements[!name ? 'name' : 'phone'].focus(); return; }

    const brochure = f.dataset.kind === 'brochure', project = f.dataset.project || v.project;
    const message = brochure ? 'Asked for the brochure' : ['Site visit request', v.date && `Preferred date: ${v.date}`, v.note?.trim()].filter(Boolean).join('. ');
    btn.disabled = true; done.hidden = true;
    const ok = await save({ source: 'project_popup_enquiry', name, phone: digits, property: { name: project }, message, submittedAt: new Date().toISOString() });
    btn.disabled = false; done.replaceChildren(); done.hidden = false;
    const p = document.createElement('p');
    if (ok) p.textContent = brochure ? say('Thank you. Your brochure is ready.', 'આભાર. તમારું બ્રોશર તૈયાર છે.') : say(`Thank you, ${name}. We’ll call you to confirm the time.`, `આભાર, ${name}. સમય નક્કી કરવા અમે ફોન કરીશું.`);
    else p.textContent = say('We couldn’t confirm that your request reached us. Send it on WhatsApp so we don’t miss it.', 'તમારી વિનંતી અમને મળી કે નહીં તે ખાતરી થઈ શકી નથી. કૃપા કરીને WhatsApp પર મોકલો.');
    done.append(p);
    if (!ok) done.append(link(waLink(`Hello Silvassa Group,\n${message}\nProject: ${project}\nName: ${name}\nPhone: ${digits}`), say('Send on WhatsApp', 'WhatsApp પર મોકલો')));
    if (brochure) done.append(' ', link(bro.dataset.brochure, say('Open brochure (PDF)', 'બ્રોશર ખોલો (PDF)')));
    if (ok) f.reset();
  });
}
