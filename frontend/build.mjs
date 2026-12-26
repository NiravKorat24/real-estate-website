// Turns sites.json into the finished pages.  Run:  node build.mjs   (no packages needed)
import { readFileSync, writeFileSync } from 'node:fs';
const BASE = 'https://real-estate-website-u4ko.vercel.app'; // change this when you add your own domain
const P = JSON.parse(readFileSync('sites.json', 'utf8')), IM = JSON.parse(readFileSync('images.json', 'utf8'));
const TEL = '+919090129012', TELS = '+91 90901 29012', WA = '919090129012', MAIL = 'silvassagroupsurat2017@gmail.com';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const t = (en, gu) => `<span class="en">${en}</span><span class="gu" lang="gu">${gu}</span>`;
const wa = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
const pic = (n, alt, sizes, o = {}) => { const i = IM[n], b = i.w.at(-1); return `<img src="assets/img/${n}-${i.w[0]}.webp" srcset="${i.w.map((w) => `assets/img/${n}-${w}.webp ${w}w`).join(', ')}" sizes="${sizes}" width="${b}" height="${Math.round(b / i.r)}" alt="${esc(alt)}"${o.eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`; };

const selling = P.filter((p) => p.status === 'selling'), sold = P.filter((p) => p.status === 'sold');
const TYPE = { '2 BHK': '2 BHK flats|2 BHK ફ્લેટ', '3 BHK': '3 BHK flats|3 BHK ફ્લેટ', 'Industrial plots': 'Industrial plots|ઇન્ડસ્ટ્રિયલ પ્લોટ', 'Residential plots': 'Residential plots|રહેણાંક પ્લોટ' };
const type = (p) => t(...TYPE[p.type].split('|'));
const areaGu = (s) => s.replace(' to ', ' થી ').replace(' and ', ' અને ').replace('sq ft', 'ચો. ફૂટ').replace('sq m', 'ચો. મી.').replace('plots', 'પ્લોટ');
const area = (p) => t(p.area, areaGu(p.area)), loc = (p) => t(p.location, p.locationGu), nm = (p) => t(p.name, p.nameGu);
const badge = (p) => p.status === 'sold' ? `<b class="tag sold">${t('Sold out', 'વેચાઈ ગયું')}</b>` : `<b class="tag open">${t('Selling now', 'વેચાણ ચાલુ')}</b>`;
const AM = { '2 basement parking': 'બે બેઝમેન્ટ પાર્કિંગ', '24/7 security': '24/7 સુરક્ષા', '24/7 water and power backup': '24/7 પાણી અને પાવર બેકઅપ', '24/7 water supply': '24/7 પાણી', 'Attractive entrance gate': 'આકર્ષક પ્રવેશદ્વાર', 'Banquet hall for functions': 'પ્રસંગો માટે બેન્ક્વેટ હોલ', 'Basement parking': 'બેઝમેન્ટ પાર્કિંગ', 'CCTV security': 'CCTV સુરક્ષા', 'CCTV system': 'CCTV સિસ્ટમ', 'Children’s play area': 'બાળકો માટે રમતનું મેદાન', 'Continuous water supply': 'સતત પાણી પુરવઠો', 'Double basement parking': 'ડબલ બેઝમેન્ટ પાર્કિંગ', 'Exclusive penthouses': 'પેન્ટહાઉસ', 'Gated community': 'ગેટેડ કમ્યુનિટી', 'Generator backup': 'જનરેટર બેકઅપ', 'Grand entrance lobby': 'ભવ્ય એન્ટ્રન્સ લોબી', 'Grand entry gate': 'ભવ્ય પ્રવેશદ્વાર', 'Ground floor commercial shops': 'ગ્રાઉન્ડ ફ્લોર પર દુકાનો', 'High-speed lift': 'હાઇ-સ્પીડ લિફ્ટ', 'High-speed lift facility': 'હાઇ-સ્પીડ લિફ્ટ', 'Internal roads': 'આંતરિક રોડ', 'Landscaped garden': 'લેન્ડસ્કેપ ગાર્ડન', 'Lift facility': 'લિફ્ટ', 'Modern elevators': 'આધુનિક લિફ્ટ', 'Multipurpose garden': 'મલ્ટીપર્પઝ ગાર્ડન', 'Parking area': 'પાર્કિંગ', 'Parking space': 'પાર્કિંગ', 'Power backup': 'પાવર બેકઅપ', 'Reception & waiting area': 'રિસેપ્શન અને વેઇટિંગ એરિયા', 'Reserved parking': 'રિઝર્વ્ડ પાર્કિંગ', 'Secure gated campus': 'સુરક્ષિત ગેટેડ કેમ્પસ', 'Security cabin': 'સિક્યોરિટી કેબિન', 'Security system': 'સુરક્ષા સિસ્ટમ', 'Senior citizens sitting': 'વડીલો માટે બેઠક', 'Street lights': 'સ્ટ્રીટ લાઇટ' };

const ico = {
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 1.9a8.1 8.1 0 1 1-4.3 15l-.3-.2-2.9.8.8-2.8-.2-.3A8.1 8.1 0 0 1 12 3.900Zm-3.500 4.100c-.2 0-.5.1-.7.4-.3.300-.9.900-.9 2.100s.9 2.500 1 2.600c.1.200 1.800 2.800 4.400 3.800 2.100.900 2.600.700 3 .600.500 0 1.500-.600 1.700-1.200.2-.600.200-1.100.100-1.200l-.5-.3-1.700-.8c-.200-.1-.400-.1-.600.100l-.7.900c-.1.200-.300.200-.500.100a6.600 6.600 0 0 1-3.300-2.900c-.200-.300 0-.400.100-.500l.500-.600.300-.500v-.400l-.8-1.800c-.200-.400-.400-.400-.600-.400h-.300Z"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
};

const head = (title, desc, file, extra = '', img = 'og-home.jpg') => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${BASE}/${file === 'index.html' ? '' : file}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${BASE}/assets/${img}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#06264f">
<link rel="icon" href="assets/favicon.png">
<link rel="preload" href="fonts/anek-latin-latin-wdth-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css">
<script>try{if(localStorage.sgLang==='gu')document.documentElement.dataset.lang='gu'}catch(e){}</script>
${extra}</head>
<body>
<a class="skip" href="#main">Skip to content</a>`;
const nav = (on) => [['index.html', 'Home', 'હોમ'], ['projects.html', 'Projects', 'પ્રોજેક્ટ્સ'], ['contact.html', 'Contact', 'સંપર્ક']].map(([h, a, b]) => `<a href="${h}"${on === h ? ' aria-current="page"' : ''}>${t(a, b)}</a>`).join('');
const header = (on) => `
<header class="top">
  <a class="brand" href="index.html" aria-label="Silvassa Group home"><img src="assets/img/logo.webp" width="285" height="287" alt=""><strong>${t('Silvassa Group', 'સિલવાસા ગ્રુપ')}</strong></a>
  <nav id="nav" aria-label="Main">${nav(on)}</nav>
  <button class="lang" type="button" data-lang-switch><span class="en" lang="gu">ગુજરાતી</span><span class="gu">English</span></button>
  <a class="call" href="tel:${TEL}">${TELS}</a>
  <a class="btn" href="contact.html">${t('Book a site visit', 'સાઇટ વિઝિટ બુક કરો')}</a>
  <button class="menu" type="button" aria-expanded="false" aria-controls="nav" aria-label="Menu"><i></i><i></i></button>
</header>`;
const footer = (msg = 'Hello Silvassa Group, I would like to know about your available projects.') => `
<footer>
  <div class="wrap foot">
    <div><strong class="big">${t('Silvassa Group', 'સિલવાસા ગ્રુપ')}</strong><p>${t('Residential and commercial property in Surat, built with trust, quality and an eye on the future.', 'વિશ્વાસ, ગુણવત્તા અને ભવિષ્યના વિકાસ સાથે રેસિડેન્શિયલ અને કોમર્શિયલ મિલ્કતોનું સુવ્યવસ્થિત નિર્માણ')}</p></div>
    <div><h2>${t('Talk to us', 'સંપર્ક કરો')}</h2><a href="tel:${TEL}">${TELS}</a><a href="${wa(msg)}" target="_blank" rel="noopener">WhatsApp</a><a href="mailto:${MAIL}">${MAIL}</a></div>
    <div><h2>${t('Hours', 'સમય')}</h2><p>${t('Every day, 9:30 am to 6:30 pm', 'દરરોજ, સવારે 9:30 થી સાંજે 6:30')}</p><a href="https://www.instagram.com/silvassa__group" target="_blank" rel="noopener">Instagram</a></div>
    <div><h2>${t('Selling now', 'વેચાણ ચાલુ')}</h2>${selling.map((p) => `<a href="${p.slug}.html">${nm(p)}</a>`).join('')}</div>
  </div>
  <p class="wrap legal">${t('© 2026 Silvassa Group. Images and 3D models are artistic impressions. Plans and specifications may change.', '© 2026 સિલવાસા ગ્રુપ. ચિત્રો અને 3D મોડેલ કલાત્મક રજૂઆત છે. પ્લાન અને વિગતોમાં ફેરફાર થઈ શકે છે.')}</p>
</footer>
<a class="float" href="${wa(msg)}" target="_blank" rel="noopener" aria-label="Chat with Silvassa Group on WhatsApp">${ico.wa}<span>WhatsApp</span></a>
<script src="js/main.js"></script>`;

const card = (p, sizes) => `<a class="card" href="${p.slug}.html" data-status="${p.status}" data-type="${esc(p.type)}">
  <figure>${pic(p.gallery[0], `${p.name}, ${p.location}`, sizes)}</figure>
  <div><h3>${nm(p)}</h3><p>${type(p)}, ${area(p)}</p><p class="mute">${loc(p)}</p>${badge(p)}</div></a>`;

const visitForm = (p) => `
<form class="form" data-lead data-project="${p ? esc(p.name) : ''}" novalidate>
  <label>${t('Your name', 'તમારું નામ')}<input id="lead-name" name="name" autocomplete="name" required></label>
  <label>${t('Mobile number', 'મોબાઇલ નંબર')}<input id="lead-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required></label>
  ${p ? '' : `<label>${t('Project', 'પ્રોજેક્ટ')}<select id="lead-project" name="project"><option value="Any available project">Any available project</option>${selling.map((s) => `<option>${s.name}</option>`).join('')}</select></label>`}
  <label>${t('Preferred date', 'પસંદગીની તારીખ')}<input id="lead-date" name="date" type="date"></label>
  <label class="full">${t('Anything we should know? (optional)', 'બીજું કંઈ જણાવવું છે? (વૈકલ્પિક)')}<textarea id="lead-note" name="note" rows="2"></textarea></label>
  <p class="err full" role="alert"></p>
  <button class="btn" type="submit">${t('Request a site visit', 'સાઇટ વિઝિટ માટે વિનંતી')}</button>
  <div class="done full" role="status" hidden></div>
</form>`;

const tour = (p, cls = 'btn') => p.tour ? `<a class="${cls}" href="${p.tour}" target="_blank" rel="noopener">${t('Explore in 3D', '3D માં જુઓ')}</a>` : '';

/* ---------- home ---------- */
const pins = P.map((p) => `<button type="button" class="pin ${p.status}" data-pin="${p.model}" data-go="${p.model}">${nm(p).replaceAll('Silvassa ', '').replaceAll('સિલવાસા ', '')}</button>`).join('');
const info = P.map((p) => `<article class="info" data-info="${p.model}" hidden>${pic(p.gallery[0], '', '340px')}<div><h2>${nm(p)}</h2>${badge(p)}<p>${type(p)}, ${area(p)}<br>${loc(p)}</p><a class="btn" href="${p.slug}.html">${t('View project', 'પ્રોજેક્ટ જુઓ')}</a>${tour(p, 'btn ghost')}<button type="button" class="link" data-go="">${t('Back to the map', 'નકશા પર પાછા')}</button></div></article>`).join('');
const ld = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'RealEstateAgent', name: 'Silvassa Group', url: BASE, logo: `${BASE}/assets/img/logo.webp`, telephone: TEL, email: MAIL, areaServed: 'Surat, Gujarat', address: { '@type': 'PostalAddress', addressLocality: 'Surat', addressRegion: 'Gujarat', addressCountry: 'IN' }, openingHours: 'Mo-Su 09:30-18:30', sameAs: ['https://www.instagram.com/silvassa__group'] })}</script>\n`;
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], cap = (n) => { const s = NUM[n] ?? String(n); return s[0].toUpperCase() + s.slice(1); };
const home = head('Silvassa Group | 2 and 3 BHK flats and plots in Surat', `Silvassa Group builds 2 and 3 BHK flats and plots in Mota Varachha, Kosad and Saniya Hemad, Surat. ${cap(selling.length)} projects are selling now. Explore them in 3D.`, 'index.html', ld) + header('index.html') + `
<main id="main">
<section class="hero" data-scene="city" data-time="dusk">
  <img class="still" src="assets/img/hero.webp" alt="" width="1440" height="828">
  <div class="stage">${pins}</div>
  <div class="say">
    <h1>${t('Your next home on Surat’s Outer Ring Road', 'સુરતના આઉટર રિંગ રોડ પર તમારું નવું ઘર')}</h1>
    <p>${t(`${cap(P.length)} Silvassa projects, ${NUM[selling.length]} selling now. Tap a building to visit it.`, `સિલવાસાના ${P.length} પ્રોજેક્ટ, ${selling.length} માં વેચાણ ચાલુ. જોવા માટે બિલ્ડિંગ પર ટેપ કરો.`)}</p>
    <a class="btn" href="#selling">${t('See what’s selling', 'વેચાણ ચાલુ પ્રોજેક્ટ જુઓ')}</a>
  </div>
  ${info}
  <div class="tools"><button type="button" data-time-switch aria-pressed="false"><span class="to-day">${t('Switch to day', 'દિવસ જુઓ')}</span><span class="to-dusk">${t('Switch to evening', 'સાંજ જુઓ')}</span></button><small>${t('Real locations. Buildings enlarged to be seen.', 'વાસ્તવિક સ્થળ. બિલ્ડિંગ મોટાં બતાવ્યાં છે.')}</small></div>
</section>

<section class="wrap band" id="selling">
  <h2>${t('Selling now', 'વેચાણ ચાલુ')}</h2>
  <div class="row4">${selling.map((p) => card(p, '(max-width:700px) 78vw, (max-width:1100px) 45vw, 300px')).join('')}</div>
</section>

<section class="blue"><div class="wrap about">
  <div class="film"><video muted loop playsinline preload="none" poster="assets/img/poster-group-${IM['poster-group'].w[0]}.webp" data-auto aria-label="Short film of Silvassa Group projects"><source src="assets/video/group.mp4" type="video/mp4"></video></div>
  <div>
    <h2>${t('Building in Surat since 2010', '2010 થી સુરતમાં નિર્માણ')}</h2>
    <p class="lead">${t('We build flats families live in and plots that businesses and homeowners build on. Most of our work stands within a few minutes of each other in Mota Varachha, so you can see our finished buildings on the same day you visit a new one.', 'અમે પરિવારો માટે ફ્લેટ અને વ્યવસાય તથા ઘર માટે પ્લોટ વિકસાવીએ છીએ. અમારા મોટા ભાગના પ્રોજેક્ટ મોટા વરાછામાં એકબીજાની નજીક છે, તેથી નવી સાઇટ જોવા આવો ત્યારે તે જ દિવસે અમારા તૈયાર બિલ્ડિંગ પણ જોઈ શકો.')}</p>
    <dl><div><dt>${P.length}</dt><dd>${t('projects', 'પ્રોજેક્ટ')}</dd></div><div><dt>${sold.length}</dt><dd>${t('completed and sold out', 'પૂર્ણ અને વેચાઈ ગયા')}</dd></div><div><dt>${selling.length}</dt><dd>${t('selling now', 'વેચાણ ચાલુ')}</dd></div></dl>
  </div>
</div></section>

<section class="wrap band">
  <h2>${t('Completed and sold out', 'પૂર્ણ થયેલા પ્રોજેક્ટ')}</h2>
  <ul class="list">${sold.map((p) => `<li><a href="${p.slug}.html">${pic(p.gallery[0], '', '120px')}<strong>${nm(p)}</strong><span>${type(p)}</span><span>${area(p)}</span><span>${loc(p)}</span></a></li>`).join('')}</ul>
</section>

<section class="sky"><div class="wrap split">
  <div><h2>${t('What is your property worth?', 'તમારી મિલકતની કિંમત કેટલી?')}</h2><p class="lead">${t('Tell us where it is and what it is. The details open in WhatsApp for you to send, and our team replies there.', 'મિલકત ક્યાં છે અને કેવી છે તે જણાવો. વિગતો WhatsApp માં ખૂલશે, અને અમારી ટીમ ત્યાં જ જવાબ આપશે.')}</p></div>
  <form class="form" data-valuation>
    <label>${t('Your name', 'તમારું નામ')}<input id="val-name" name="Name" autocomplete="name"></label>
    <label>${t('Area or society', 'વિસ્તાર અથવા સોસાયટી')}<input id="val-place" name="Location"></label>
    <label class="full">${t('Property details', 'મિલકતની વિગતો')}<textarea id="val-details" name="Property" rows="2"></textarea></label>
    <a class="btn" href="${wa('Hello Silvassa Group, I would like a valuation for my property.')}" target="_blank" rel="noopener">${ico.wa}${t('Send on WhatsApp', 'WhatsApp પર મોકલો')}</a>
  </form>
</div></section>
</main>` + footer() + `
<script type="module" src="js/start3d.js"></script>
</body>
</html>`;
writeFileSync('index.html', home);

/* ---------- projects ---------- */
const chips = [['all', 'All', 'બધા'], ['selling', 'Selling now', 'વેચાણ ચાલુ'], ['sold', 'Sold out', 'વેચાઈ ગયા'], ['2 BHK', '2 BHK', '2 BHK'], ['3 BHK', '3 BHK', '3 BHK'], ['plots', 'Plots', 'પ્લોટ']];
writeFileSync('projects.html', head('Projects in Surat | Silvassa Group', `All ${P.length} Silvassa Group projects: 2 and 3 BHK flats, residential plots and industrial plots in Surat, with plans, photos and availability.`, 'projects.html') + header('projects.html') + `
<main id="main" class="wrap page">
  <h1>${t('Projects', 'પ્રોજેક્ટ્સ')}</h1>
  <div class="chips" role="group" aria-label="Filter projects">${chips.map(([v, a, b], i) => `<button type="button" data-filter="${v}" aria-pressed="${!i}">${t(a, b)}</button>`).join('')}</div>
  <p class="count" role="status"></p>
  <div class="grid">${[...selling, ...sold].map((p) => card(p, '(max-width:700px) 92vw, (max-width:1100px) 45vw, 400px')).join('')}</div>
</main>` + footer() + '\n</body>\n</html>');

/* ---------- contact ---------- */
writeFileSync('contact.html', head('Book a site visit | Silvassa Group, Surat', `Book a site visit with Silvassa Group. Call or WhatsApp ${TELS}, every day from 9:30 am to 6:30 pm.`, 'contact.html') + header('contact.html') + `
<main id="main" class="page">
  <div class="wrap split contact">
    <div>
      <h1>${t('Come and see it in person', 'રૂબરૂ આવીને જુઓ')}</h1>
      <p class="lead">${t('Pick a project and a date. We’ll call to confirm the time.', 'પ્રોજેક્ટ અને તારીખ પસંદ કરો. સમય નક્કી કરવા અમે ફોન કરીશું.')}</p>
      <p class="ways"><a href="tel:${TEL}">${t('Call', 'કૉલ કરો')} ${TELS}</a><a href="${wa('Hello Silvassa Group, I would like to book a site visit.')}" target="_blank" rel="noopener">${t('Message on WhatsApp', 'WhatsApp પર મેસેજ કરો')}</a><a href="mailto:${MAIL}">${MAIL}</a></p>
      <p class="mute">${t('Open every day, 9:30 am to 6:30 pm', 'દરરોજ ખુલ્લું, સવારે 9:30 થી સાંજે 6:30')}</p>
    </div>
    ${visitForm()}
  </div>
  <section class="wrap band"><h2>${t('Find our sites', 'અમારી સાઇટ શોધો')}</h2>
    <ul class="sites">${selling.map((p) => `<li><h3>${nm(p)}</h3><p>${esc(p.address)}</p><a class="link" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(p.mapQuery)}" target="_blank" rel="noopener">${t('Open in Google Maps', 'Google Maps માં ખોલો')}</a></li>`).join('')}</ul></section>
</main>` + footer('Hello Silvassa Group, I would like to book a site visit.') + '\n</body>\n</html>');

/* ---------- one page per project ---------- */
for (const p of P) {
  const isSold = p.status === 'sold', kin = selling.filter((s) => s !== p).sort((a, b) => (b.type === p.type) - (a.type === p.type) || (b.location === p.location) - (a.location === p.location)).slice(0, 3);
  const ask = isSold ? `Hello Silvassa Group, ${p.name} is sold out. Please share similar projects that are available.` : `Hello Silvassa Group, I am interested in ${p.name} (${p.type}, ${p.area}, ${p.location}). Please share the price, availability and possession date.`;
  const facts = [[t('Type', 'પ્રકાર'), type(p)], [t(p.type === 'Industrial plots' ? 'Plots' : p.type === 'Residential plots' ? 'Plot size' : 'Area', p.type.includes('plots') ? 'પ્લોટ' : 'ક્ષેત્રફળ'), area(p) + (p.areaSqm ? `<br><small>${t(p.areaSqm, areaGu(p.areaSqm))}</small>` : '')], [t('Location', 'સ્થળ'), loc(p)],
    [t('Price', 'કિંમત'), isSold ? t('Sold out', 'વેચાઈ ગયું') : p.price ? esc(p.price) : t('On request', 'સંપર્ક કરો')]];
  if (p.possession) facts.push([t('Possession', 'પઝેશન'), esc(p.possession)]);
  if (p.rera) facts.push(['RERA', `${esc(p.rera)}<br><small>gujrera.gujarat.gov.in</small>`]);
  const brochure = !p.brochure ? '' : isSold ? `<a class="btn ghost" href="${p.brochure}" target="_blank" rel="noopener">${t('Open brochure (PDF)', 'બ્રોશર ખોલો (PDF)')}</a>` : `<button type="button" class="btn ghost" data-brochure="${p.brochure}">${t('Get the brochure', 'બ્રોશર મેળવો')}</button>`;
  writeFileSync(`${p.slug}.html`, head(`${p.name} | ${p.type} in ${p.location}, Surat`, `${p.name}: ${p.type}, ${p.area}, ${p.location}, Surat. ${isSold ? 'Sold out. See plans, photos and similar projects.' : 'Selling now. See plans, photos and a 3D model, and book a site visit.'}`, `${p.slug}.html`, '', `img/${p.gallery[0]}-${IM[p.gallery[0]].w[0]}.webp`) + header('projects.html') + `
<main id="main">
<section class="lead-in">
  <div class="stage3d" data-scene="model" data-model="${p.model}" data-time="${isSold ? 'day' : 'dusk'}">
    <div class="still">${pic(p.gallery[0], p.name, '(max-width:900px) 100vw, 58vw', { eager: 1 })}</div>
    <div class="tools"><button type="button" data-plan><span class="to-plan">${t('View site plan', 'સાઇટ પ્લાન જુઓ')}</span><span class="to-model">${t('View model', 'મોડેલ જુઓ')}</span></button><button type="button" data-turn="-0.6" aria-label="Turn left">↺</button><button type="button" data-turn="0.6" aria-label="Turn right">↻</button><button type="button" data-time-switch><span class="to-day">${t('Switch to day', 'દિવસ જુઓ')}</span><span class="to-dusk">${t('Switch to evening', 'સાંજ જુઓ')}</span></button><small>${p.model === 'meritto' ? t('Layout follows the aerial render. Drag to turn.', 'લેઆઉટ એરિયલ રેન્ડર મુજબ. ફેરવવા માટે ખેંચો.') : t('Layout follows the site plan. Drag to turn.', 'લેઆઉટ સાઇટ પ્લાન મુજબ. ફેરવવા માટે ખેંચો.')}</small></div>
  </div>
  <div class="title">
    ${badge(p)}<h1>${nm(p)}</h1><p class="lead"><span class="en">${p.overview}</span><span class="gu" lang="gu">${p.overviewGu.slice(0, 3).join('. ')}.</span></p>
    <dl class="facts">${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
    <p class="acts"><a class="btn" href="${wa(ask)}" target="_blank" rel="noopener">${ico.wa}${isSold ? t('Ask for similar homes', 'આવા બીજા ઘર વિશે પૂછો') : t('Ask on WhatsApp', 'WhatsApp પર પૂછો')}</a>${tour(p, 'btn ghost')}${brochure}</p>
  </div>
</section>
<section class="band gal"><div class="wrap"><h2>${t('Photos and renders', 'ફોટો અને રેન્ડર')}</h2></div>
  <div class="strip" tabindex="0" role="group" aria-label="Photos of ${p.name}">${p.gallery.map((g, i) => `<button type="button" data-zoom="assets/img/${g}-${IM[g].w.at(-1)}.webp" style="aspect-ratio:${IM[g].r}">${pic(g, `${p.name}, image ${i + 1}`, '(max-width:700px) 80vw, 600px')}</button>`).join('')}${p.video ? `<video controls playsinline preload="none" poster="assets/img/${p.poster}-${IM[p.poster].w[0]}.webp" aria-label="${p.name} film"><source src="${p.video}" type="video/mp4"></video>` : ''}</div>
</section>
<section class="wrap band"><h2>${t('Plans', 'પ્લાન')}</h2>
  ${p.plans.length ? `<div class="plans">${p.plans.map((g, i) => `<button type="button" data-zoom="assets/img/${g}-${IM[g].w.at(-1)}.webp">${pic(g, `${p.name}, plan ${i + 1}`, '(max-width:700px) 92vw, 400px')}</button>`).join('')}</div>` : `<p class="lead">${t('Ask us for the floor plan and we’ll send it on WhatsApp.', 'ફ્લોર પ્લાન માટે અમને પૂછો, અમે WhatsApp પર મોકલીશું.')}</p><a class="btn ghost" href="${wa(`Hello Silvassa Group, please send me the floor plan for ${p.name}.`)}" target="_blank" rel="noopener">${t('Request the floor plan', 'ફ્લોર પ્લાન મંગાવો')}</a>`}
</section>
<section class="blue"><div class="wrap split">
  <div><h2>${t('On site', 'સુવિધાઓ')}</h2><ul class="ticks">${p.amenities.map((a) => `<li>${t(esc(a), AM[a] ?? esc(a))}</li>`).join('')}</ul></div>
  <div><h2>${t('Where it is', 'ક્યાં છે')}</h2><p class="lead">${esc(p.address)}</p><div class="map" data-map="https://www.google.com/maps?q=${encodeURIComponent(p.mapQuery)}&amp;output=embed"><button type="button" class="btn light">${t('Show the map', 'નકશો બતાવો')}</button><a class="link" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(p.mapQuery)}" target="_blank" rel="noopener">${t('Open in Google Maps', 'Google Maps માં ખોલો')}</a></div></div>
</div></section>
${isSold ? `<section class="wrap band"><h2>${t('Available instead', 'હાલ ઉપલબ્ધ')}</h2><div class="grid">${kin.map((k) => card(k, '(max-width:700px) 92vw, 400px')).join('')}</div></section>` : `<section class="sky"><div class="wrap split"><div><h2>${t('Visit the site', 'સાઇટ જોવા આવો')}</h2><p class="lead">${t('Leave your number and a date that suits you. We’ll call to confirm the time.', 'તમારો નંબર અને અનુકૂળ તારીખ આપો. સમય નક્કી કરવા અમે ફોન કરીશું.')}</p><p><a class="link" href="tel:${TEL}">${t('Or call', 'અથવા કૉલ કરો')} ${TELS}</a></p></div>${visitForm(p)}</div></section>`}
</main>
<dialog id="zoom"><button type="button" class="close" aria-label="Close">${ico.x}</button><img alt=""></dialog>
${!isSold && p.brochure ? `<dialog id="brochure"><button type="button" class="close" aria-label="Close">${ico.x}</button><h2>${t('Get the brochure', 'બ્રોશર મેળવો')}</h2><p>${t(`Leave your name and number to open the ${p.name} brochure. Our team may call you about this project.`, 'બ્રોશર ખોલવા તમારું નામ અને નંબર આપો. અમારી ટીમ આ પ્રોજેક્ટ વિશે તમને ફોન કરી શકે છે.')}</p><form class="form" data-lead data-kind="brochure" data-project="${p.name}" novalidate><label class="full">${t('Your name', 'તમારું નામ')}<input id="br-name" name="name" autocomplete="name" required></label><label class="full">${t('Mobile number', 'મોબાઇલ નંબર')}<input id="br-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required></label><p class="err full" role="alert"></p><button class="btn" type="submit">${t('Get the brochure', 'બ્રોશર મેળવો')}</button><div class="done full" role="status" hidden></div></form></dialog>` : ''}` + footer(ask) + `
<script type="module" src="js/start3d.js"></script>
</body>
</html>`);
}

/* old links (site.html?id=6) keep working */
writeFileSync('site.html', `<!DOCTYPE html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Silvassa Group</title><script>location.replace((${JSON.stringify(Object.fromEntries(P.map((p) => [p.id, p.slug + '.html'])))})[new URLSearchParams(location.search).get('id')]||'projects.html')</script><a href="projects.html">See all projects</a>`);
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', 'projects.html', 'contact.html', ...P.map((p) => p.slug + '.html')].map((u) => `\n<url><loc>${BASE}/${u}</loc></url>`).join('')}\n</urlset>\n`);
writeFileSync('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);
const noRera = selling.filter((p) => !p.rera).map((p) => p.name);
console.log(`Built ${P.length + 3} pages.`); if (noRera.length) console.warn('No RERA number yet for: ' + noRera.join(', ') + '. Add it in sites.json, then run this again.');
