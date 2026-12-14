/* Vietnam → Cambodia route page: map + day-by-day timeline.
   Content lives in vn-kh-route.js. */

const $ = (s) => document.querySelector(s);

// How each kind of travel is drawn: solid = scooter, dashed = bus/train, dotted = flight, blue = boat.
const MODE = {
  scooter: { name: 'Scooter', icon: '🛵', color: '#1d1a3a', dash: null },
  bus:     { name: 'Bus',     icon: '🚌', color: '#1d1a3a', dash: '9 9' },
  train:   { name: 'Train',   icon: '🚆', color: '#1d1a3a', dash: '9 9' },
  flight:  { name: 'Flight',  icon: '✈️', color: '#1d1a3a', dash: '1 10' },
  boat:    { name: 'Boat',    icon: '🚤', color: '#1c8ff0', dash: null },
};

const stopByN = Object.fromEntries(STOPS.map((s) => [s.n, s]));
const legById = Object.fromEntries(LEGS.map((l) => [l.id, l]));
const dayByD = Object.fromEntries(DAYS.map((d) => [d.d, d]));
const place = (k) => (typeof k === 'number' ? stopByN[k] : WAYPOINTS[k]);
const hlOf = (d) => HIGHLIGHTS.find((h) => h.days.includes(d));
const date = (d) => new Date(2027, 2, d);
const weekday = (d) => date(d).toLocaleDateString('en-CA', { weekday: 'short' });
const span = (days) => (days.length > 1 ? `Mar ${days[0]}–${days[days.length - 1]}` : `Mar ${days[0]}`);
const isWide = () => window.innerWidth > 820;

function km(a, b) {
  const R = 6371, r = Math.PI / 180;
  const h = Math.sin((b.lat - a.lat) * r / 2) ** 2 +
    Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lng - a.lng) * r / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/* ---------- map ---------- */
const map = L.map('map', { zoomControl: false, minZoom: 4 });
L.control.zoom({ position: 'bottomleft' }).addTo(map);
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
  maxZoom: 18,
  attribution: 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, USGS, &copy; OpenStreetMap contributors',
}).addTo(map);

const hasSize = () => { const s = map.getSize(); return s.x > 0 && s.y > 0; };
const pad = () => (isWide()
  ? { paddingTopLeft: [60, 100], paddingBottomRight: [490, 40] }
  : { paddingTopLeft: [30, 30], paddingBottomRight: [30, 30] });
const allBounds = L.latLngBounds(STOPS.map((s) => [s.lat, s.lng]));
map.fitBounds(allBounds, pad());
map.on('resize', (e) => {
  if (e.oldSize.x === 0 || e.oldSize.y === 0) map.fitBounds(allBounds, { ...pad(), animate: false });
});

// Legend
const legend = L.control({ position: 'bottomleft' });
legend.onAdd = () => {
  const el = L.DomUtil.create('div', 'legend');
  const row = (m, label) => {
    const s = MODE[m];
    return `<div><svg width="38" height="8" aria-hidden="true"><line x1="4" y1="4" x2="34" y2="4" stroke="${s.color}" stroke-width="4" stroke-linecap="round" ${s.dash ? `stroke-dasharray="${s.dash}"` : ''}/></svg>${label}</div>`;
  };
  el.innerHTML = row('scooter', 'Scooter') + row('bus', 'Bus / train') + row('flight', 'Flight') + row('boat', 'Boat');
  return el;
};
legend.addTo(map);

// Route lines
const lines = {};
LEGS.forEach((l) => {
  const a = place(l.from), b = place(l.to), s = MODE[l.mode];
  const line = L.polyline([[a.lat, a.lng], [b.lat, b.lng]], {
    color: s.color, weight: 4, opacity: 0.85, dashArray: s.dash, lineCap: 'round',
  }).addTo(map);
  line.bindTooltip(`${s.icon} ${l.label} · Mar ${l.day}`, { sticky: true, className: 'pin-tip' });
  line.on('click', () => selectDay(l.day, true));
  lines[l.id] = line;
});

// Pins
const markers = {};
const daysAt = (n) => DAYS.filter((d) => d.stop === n).map((d) => d.d);
function pinIcon(s, active) {
  return L.divIcon({
    className: 'pin-wrap', iconSize: [38, 46], iconAnchor: [19, 44],
    html: `<div class="pin in-trip ${active ? 'active' : ''}" style="--c:${ROUTE_COUNTRIES[s.country].color}"><span>${s.n}</span></div>`,
  });
}
STOPS.forEach((s) => {
  const m = L.marker([s.lat, s.lng], { icon: pinIcon(s, false), title: s.name, riseOnHover: true }).addTo(map);
  const ds = daysAt(s.n);
  m.bindTooltip(`${s.n}. ${s.name} · ${ds.map((d) => 'Mar ' + d).join(', ')}`, { direction: 'top', offset: [0, -42], className: 'pin-tip' });
  m.on('click', () => selectStop(s.n, true));
  markers[s.n] = m;
});

/* ---------- timeline ---------- */
function moveChip(mode, label) {
  const s = MODE[mode];
  return `<span class="mv" style="--lc:${s.color}"><svg width="22" height="6" aria-hidden="true"><line x1="3" y1="3" x2="19" y2="3" stroke="${s.color}" stroke-width="3" stroke-linecap="round" ${s.dash ? `stroke-dasharray="${s.dash === '9 9' ? '5 4' : '1 5'}"` : ''}/></svg>${s.icon} ${label}</span>`;
}

function renderTimeline() {
  const total = LEGS.reduce((sum, l) => sum + km(place(l.from), place(l.to)), 0);

  const hls = HIGHLIGHTS.map((h) => `
    <button class="hl-card" data-go="${h.days[0]}">
      <span class="hl-emoji">${h.emoji}</span>
      <b>${h.name}</b>
      <small>${span(h.days)}</small>
    </button>`).join('');

  const book = BOOK_EARLY.slice().sort((a, b) => a.day - b.day).map((b) => `
    <li><button class="date-chip" data-go="${b.day}">Mar ${b.day}</button>
      <div><b>${b.name}</b><small>${b.note}</small></div></li>`).join('');

  let lastCountry = null;
  const days = DAYS.map((day) => {
    const s = stopByN[day.stop], co = ROUTE_COUNTRIES[s.country];
    let brk = '';
    if (s.country !== lastCountry) {
      brk = `<div class="country-break" style="--c:${co.color}">${co.flag} ${lastCountry ? 'Into ' : ''}${co.name}</div>`;
      lastCountry = s.country;
    }
    const hl = hlOf(day.d);
    const chips = (day.legs || []).map((id) => moveChip(legById[id].mode, legById[id].label))
      .concat((day.extra || []).map(([m, label]) => moveChip(m, label)));
    if (day.overnight) chips.push('<span class="mv night">🌙 Sleep on board</span>');
    return brk + `
      <article class="day ${hl ? 'hl' : ''}" id="day-${day.d}" data-day="${day.d}" tabindex="0">
        <div class="day-date"><small>Mar</small><b>${day.d}</b><small>${weekday(day.d)}</small></div>
        <div class="day-body">
          <div class="day-top">
            <button class="num" style="--c:${co.color}" data-stop="${s.n}" aria-label="Show ${s.name} on the map">${s.n}</button>
            <b>${s.name}</b>
            ${hl ? `<span class="star">★ Highlight</span>` : ''}
          </div>
          ${day.title ? `<h4>${day.title}</h4>` : ''}
          <p>${day.text}</p>
          ${chips.length ? `<div class="chips-row">${chips.join('')}</div>` : ''}
        </div>
      </article>`;
  }).join('');

  $('#timeline').innerHTML = `
    <div class="trip-head">
      <div><h2>30 days, 2 countries</h2>
        <small>${STOPS.length} stops · ~${Math.round(total / 50) * 50} km in straight lines · Mar 1–30, 2027</small></div>
    </div>
    <div class="body" id="tlBody">
      <h3 class="tl-h">Trip highlights</h3>
      <div class="hl-row">${hls}</div>

      <section class="box">
        <h3>⏰ Book early</h3>
        <ul>${book}</ul>
      </section>

      <section class="box warn">
        <h3>🛂 Crossing into Cambodia</h3>
        <p>${BORDER_NOTE}</p>
      </section>

      <h3 class="tl-h">Day by day</h3>
      <div class="days">${days}</div>
    </div>`;
}

/* ---------- selection ---------- */
let sel = null; // { stop, legs: [], days: [] }

function apply() {
  const active = sel || { stop: null, legs: [], days: [] };
  STOPS.forEach((s) => {
    markers[s.n].setIcon(pinIcon(s, s.n === active.stop));
    markers[s.n].setZIndexOffset(s.n === active.stop ? 1000 : 0);
    markers[s.n].setOpacity(sel && s.n !== active.stop ? 0.75 : 1);
  });
  LEGS.forEach((l) => {
    const on = active.legs.includes(l.id);
    lines[l.id].setStyle({ weight: on ? 7 : 4, opacity: sel && !on ? 0.3 : 0.9 });
    if (on) lines[l.id].bringToFront();
  });
  document.querySelectorAll('.day').forEach((el) => {
    el.classList.toggle('sel', active.days.includes(+el.dataset.day));
  });
}

function scrollToDay(d) {
  const el = document.getElementById('day-' + d);
  // On phones the map's fly animation cancels a smooth page scroll, so jump there instead.
  if (el) el.scrollIntoView({ behavior: isWide() ? 'smooth' : 'auto', block: 'start' });
}

function fit(points, maxZoom) {
  if (!hasSize() || !points.length) return;
  map.flyToBounds(L.latLngBounds(points), { ...pad(), maxZoom, duration: 0.7 });
}

function selectDay(d, scroll) {
  const day = dayByD[d];
  const legs = day.legs || [];
  sel = { stop: day.stop, legs, days: [d] };
  apply();
  const pts = [[stopByN[day.stop].lat, stopByN[day.stop].lng]];
  legs.forEach((id) => {
    const l = legById[id];
    [place(l.from), place(l.to)].forEach((p) => pts.push([p.lat, p.lng]));
  });
  fit(pts, 9);
  if (scroll) scrollToDay(d);
}

function selectStop(n, scroll) {
  const ds = daysAt(n);
  sel = { stop: n, legs: [], days: ds };
  apply();
  const s = stopByN[n];
  fit([[s.lat, s.lng]], 9);
  if (scroll && ds.length) scrollToDay(ds[0]);
}

/* ---------- events ---------- */
document.addEventListener('click', (e) => {
  const stopBtn = e.target.closest('[data-stop]');
  if (stopBtn) { e.stopPropagation(); selectStop(+stopBtn.dataset.stop, false); return; }
  const go = e.target.closest('[data-go]');
  if (go) { selectDay(+go.dataset.go, true); return; }
  const day = e.target.closest('.day');
  if (day) selectDay(+day.dataset.day, false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && sel) { sel = null; apply(); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('day')) {
    e.preventDefault(); selectDay(+e.target.dataset.day, false);
  }
});

renderTimeline();
apply();
