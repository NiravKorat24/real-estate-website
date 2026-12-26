// Starts the 3D view on the home page and on project pages.
import { createScene } from './scene.js';

const host = document.querySelector('[data-scene]');
if (host) {
  const city = host.dataset.scene === 'city', stage = host.querySelector('.stage') ?? host;
  const cards = [...host.querySelectorAll('[data-info]')];
  let scene = null;
  const GU = { Garden: 'ગાર્ડન', Entry: 'પ્રવેશ', Shops: 'દુકાનો', Parking: 'પાર્કિંગ', 'Tower A': 'ટાવર A', 'Tower B': 'ટાવર B', 'Tower C': 'ટાવર C', 'Building A': 'બિલ્ડિંગ A', 'Building B': 'બિલ્ડિંગ B', 'Three towers': 'ત્રણ ટાવર', 'Sports court': 'સ્પોર્ટ્સ કોર્ટ', 'Play area': 'રમતનું મેદાન', 'Silvassa Hill': 'સિલવાસા હિલ', 'Common plot': 'કોમન પ્લોટ' };
  const labels = (en) => [['en', en], ['gu', GU[en] ?? en]].map(([c, t]) => Object.assign(document.createElement('span'), { className: c, textContent: t }));

  function pick(key) {
    scene.focus(key);
    host.classList.toggle('picked', !!key);
    for (const c of cards) c.hidden = c.dataset.info !== key;
    for (const p of host.querySelectorAll('.pin')) p.classList.toggle('on', p.dataset.pin === key);
  }

  scene = createScene(stage, { mode: host.dataset.scene, model: host.dataset.model, time: host.dataset.time, onPick: pick, labels });
  if (scene) {
    stage.classList.add('ready'); host.classList.add('ready');
    host.addEventListener('click', (e) => {
      const go = e.target.closest('[data-go]'), turn = e.target.closest('[data-turn]'), time = e.target.closest('[data-time-switch]'), flat = e.target.closest('[data-plan]');
      if (flat) { const on = host.dataset.view !== 'plan'; host.dataset.view = on ? 'plan' : 'model'; scene.plan(on); }
      if (go) { pick(go.dataset.go); if (!go.dataset.go) host.querySelector('.say .btn').focus({ preventScroll: true }); }
      if (turn) scene.turn(+turn.dataset.turn);
      if (time) { host.dataset.time = host.dataset.time === 'dusk' ? 'day' : 'dusk'; scene.setTime(host.dataset.time); }
    });
    if (city) addEventListener('keydown', (e) => { if (e.key === 'Escape' && host.classList.contains('picked')) pick(''); });
  } else host.classList.add('flat');
}
