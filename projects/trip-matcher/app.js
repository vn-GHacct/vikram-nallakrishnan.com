{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const EXAMPLES = ['Old towns by the sea in June, no crowds', 'Great food and nightlife on a budget', 'Warm beach in February, cheap', 'Hiking and wine in Europe, not too hot', 'Snow and skiing in January'];
const APPS = [
  ['ChatGPT', q => 'https://chatgpt.com/?q=' + q],
  ['Claude', q => 'https://claude.ai/new?q=' + q],
  ['Perplexity', q => 'https://www.perplexity.ai/search?q=' + q],
  ['Gemini', () => 'https://gemini.google.com/app'],
];
// Budget currencies: code, name, and the country codes that start with it chosen.
const MONEY = [
  ['USD', 'US dollar', 'US PR EC SV PA'], ['EUR', 'Euro', 'AT BE BG CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK'], ['GBP', 'British pound', 'GB'],
  ['AED', 'UAE dirham', 'AE'], ['AUD', 'Australian dollar', 'AU'], ['BRL', 'Brazilian real', 'BR'], ['CAD', 'Canadian dollar', 'CA'], ['CHF', 'Swiss franc', 'CH LI'],
  ['CNY', 'Chinese yuan', 'CN'], ['DKK', 'Danish krone', 'DK'], ['HKD', 'Hong Kong dollar', 'HK'], ['IDR', 'Indonesian rupiah', 'ID'], ['INR', 'Indian rupee', 'IN'],
  ['JPY', 'Japanese yen', 'JP'], ['KRW', 'South Korean won', 'KR'], ['MXN', 'Mexican peso', 'MX'], ['MYR', 'Malaysian ringgit', 'MY'], ['NOK', 'Norwegian krone', 'NO'],
  ['NZD', 'New Zealand dollar', 'NZ'], ['PHP', 'Philippine peso', 'PH'], ['PLN', 'Polish zloty', 'PL'], ['SEK', 'Swedish krona', 'SE'], ['SGD', 'Singapore dollar', 'SG'],
  ['THB', 'Thai baht', 'TH'], ['TRY', 'Turkish lira', 'TR'], ['ZAR', 'South African rand', 'ZA'],
];
const about = p => ABOUT[PLACES.indexOf(p)];
const useF = /-(US|LR|KY|BS|BZ|PW)$/.test(navigator.language || ''), deg = c => useF ? Math.round(c * 9 / 5 + 32) : c, unit = useF ? '°F' : '°C';
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const avg = a => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
// Month numbers to words: [10, 11, 0] becomes "November to January".
function span(ms) {
  if (ms.length === 12) return 'any month';
  const has = new Set(ms), out = [];
  for (const m of ms) if (!has.has((m + 11) % 12)) { let e = m; while (has.has((e + 1) % 12)) e = (e + 1) % 12; out.push(m === e ? MONTHS[m] : `${MONTHS[m]} to ${MONTHS[e]}`); }
  return list(out);
}

const cap = s => s[0].toUpperCase() + s.slice(1);
const SEASONS = [['Spring', '2,3,4'], ['Summer', '5,6,7'], ['Fall', '8,9,10'], ['Winter', '0,1,11']];
const PRICES = { cheap: 'Low prices', lux: 'High-end' };
const POPULAR = ['beach', 'island', 'mountains', 'nature', 'food', 'night', 'history', 'art', 'quiet', 'city', 'family', 'carfree', 'wine', 'ski'];
const START = EXAMPLES[0], PAGE = 6;
// q is the search now on screen. The words, the menus and the "Looking for" line all change this one thing.
let q, text = START, all = [], found = [], shown = PAGE, pick = 0, wants = [], saved = [], edited = false;

const option = (v, n) => `<option value="${esc(v)}">${esc(n)}</option>`;
$('money').innerHTML = MONEY.map(([k, n]) => `<option value="${k}">${k}, ${n}</option>`).join('');
$('money').value = (MONEY.find(m => m[2].split(' ').includes((navigator.language || '').split('-').pop())) || MONEY[0])[0];
const COUNTRIES = [...new Map(PLACES.map(p => [p.cc, p.c]))].sort((a, b) => a[1].localeCompare(b[1])), countryName = cc => COUNTRIES.find(c => c[0] === cc)[1];
$('when').innerHTML = option('', 'Any time') + `<optgroup label="Months">${MONTHS.map((m, i) => option(i, m)).join('')}</optgroup><optgroup label="Seasons">${SEASONS.map(([n, v]) => option(v, `${n} (${span(v.split(',').map(Number))})`)).join('')}</optgroup>`;
$('where').innerHTML = option('', 'Anywhere') + `<optgroup label="Regions">${Object.entries(REGIONS).map(([k, [n]]) => option('r' + k, n)).join('')}</optgroup><optgroup label="Countries">${COUNTRIES.map(([k, n]) => option('c' + k, n)).join('')}</optgroup>`;
$('sky').innerHTML = option('', 'Any weather') + Object.entries(WEATHER).map(([k, w]) => option(k, w.label)).join('');
$('price').innerHTML = option('', 'Any price') + Object.entries(PRICES).map(([k, n]) => option(k, n)).join('');
$('fly').innerHTML = option('0', 'Any distance') + [3, 5, 8, 12].map(h => option(h, `Up to ${h} hours`)).join('');

/* ---------- where people fly from ---------- */
const HOMES = new Map();
for (const [n, c, la, lo] of [...CITIES, ...PLACES.map(p => [p.n, p.c, p.la, p.lo])]) {
  const full = `${n}, ${c}`; if (!HOMES.has(norm(full))) HOMES.set(norm(full), { full, n, la, lo });
  if (!HOMES.has(norm(n))) HOMES.set(norm(n), HOMES.get(norm(full)));
}
$('homes').innerHTML = [...new Set([...HOMES.values()].map(h => h.full))].sort().map(n => `<option value="${esc(n)}">`).join('');
const homeOf = t => { t = norm(t).trim(); if (t.length < 3) return null; return HOMES.get(t) || HOMES.get(t.split(',')[0]) || (t.length > 3 && [...HOMES].find(([k]) => k.startsWith(t)) || [])[1] || null; };

for (const [a, b] of [['washington, dc', 'washington, dc, united states'], ['washington', 'washington, dc, united states'], ['nyc', 'new york, united states'], ['dc', 'washington, dc, united states'], ['sf', 'san francisco, united states']]) if (HOMES.has(b)) HOMES.set(a, HOMES.get(b));

/* ---------- search ---------- */
// Everything being looked for, as [name, how to take it out].
function asks(q) {
  const out = [], drop = (key, v) => q => { q[key] = q[key].filter(x => x !== v); };
  for (const [k, d] of Object.entries(q.wishes)) out.push([d === 1 ? WISHES[k].label : WISHES[k].not, q => { delete q.wishes[k]; }]);
  if (q.weather) out.push([WEATHER[q.weather].label + ' weather', q => { q.weather = null; }]);
  if (q.dry) out.push(['Little rain', q => { q.dry = false; }]);
  if (q.months.length) out.push(['In ' + span(q.months), q => { q.months = []; }]);
  for (const i of q.places) out.push([PLACES[i].n, drop('places', i)]);
  for (const i of q.near) out.push(['Near ' + PLACES[i].n, drop('near', i)]);
  for (const v of new Set(q.regions)) out.push(['In ' + REGIONS[v][0], drop('regions', v)]);
  for (const v of new Set(q.countries)) out.push(['In ' + countryName(v), drop('countries', v)]);
  for (const v of new Set(q.notRegions)) out.push(['Not in ' + REGIONS[v][0], drop('notRegions', v)]);
  for (const v of new Set(q.notCountries)) out.push(['Not in ' + countryName(v), drop('notCountries', v)]);
  if (q.fly && q.home) out.push([`Within ${q.fly} hours of ${q.home.n}`, q => { q.fly = 0; }]);
  return out;
}
const copyOf = q => ({ ...q, wishes: { ...q.wishes } });
const lower = s => /^(In|Not in|Near|Within) /.test(s) ? s[0].toLowerCase() + s.slice(1) : s.toLowerCase();

const COUNT = ['', 'One place', 'Two places', 'Three places', 'Four places', 'Five places', 'Six places'], count = n => COUNT[n] || `${n} places`;
const SORTS = {
  price: (a, b) => (a.p.pl || 9) - (b.p.pl || 9) || b.s - a.s,
  near: (a, b) => flight(q.home, a.p) - flight(q.home, b.p),
};
// Shows a menu's value, adding a line for it when the words asked for something the menu does not list.
function setMenu(el, value, name) {
  el.querySelectorAll('.extra').forEach(o => o.remove());
  if (![...el.options].some(o => o.value === value)) el.insertAdjacentHTML('beforeend', `<option class="extra" value="${esc(value)}">${esc(name)}</option>`);
  el.value = value;
}
function run(keep) {
  if (!keep) shown = PAGE;
  q.home = homeOf($('from').value); q.hide3 = $('safe').checked;
  const list = asks(q), where = [...q.places.map(i => PLACES[i].n), ...q.near.map(i => 'Near ' + PLACES[i].n), ...q.regions.map(k => REGIONS[k][0]), ...q.countries.map(countryName)];
  wants = list.map(a => a[0]).filter(n => !/^(In|Within) /.test(n));
  setMenu($('when'), q.months.join(), q.months.length ? cap(span(q.months)) : '');
  setMenu($('where'), where.length > 1 || q.places.length || q.near.length ? 'many' : q.regions.length ? 'r' + q.regions[0] : q.countries.length ? 'c' + q.countries[0] : '', list.length && where.length ? cap(where.join(', ')) : '');
  $('sky').value = q.weather || ''; $('price').value = q.wishes.cheap === 1 ? 'cheap' : q.wishes.lux === 1 ? 'lux' : ''; setMenu($('fly'), String(q.fly), `Up to ${q.fly} hours`);
  const lost = $('from').value.trim() && !q.home;
  $('flynote').textContent = lost ? 'I don’t know that city. Try a bigger one nearby.' : q.fly && !q.home ? 'Add where you’re flying from to use the flight time.' : '';
  $('sort').querySelector('[value=near]').disabled = !q.home; if (!q.home && $('sort').value === 'near') $('sort').value = 'best';

  const m = match(q), by = SORTS[$('sort').value];
  all = by ? [...m.slice(0, m.fits).sort(by), ...m.slice(m.fits)] : m; found = all.slice(0, shown); pick = 0;
  $('say').textContent = q.places.length && m.length ? count(m.length) + ' you asked for' : m.fits ? `${count(m.fits)} ${m.fits === 1 ? 'fits' : 'fit'}` + (m.length > m.fits ? `, and ${m.length - m.fits} that nearly ${m.length - m.fits === 1 ? 'does' : 'do'}` : '') : m.length ? 'Nothing fits all of that. These come closest.' : list.length ? 'Nothing fits all of that' : 'Tell me what you enjoy, such as beaches, hiking or food.';
  $('asked').innerHTML = list.length ? `<span>${text === START && !$('mood').value ? 'For example' : 'Looking for'}:</span> ` + list.map(([n], i) => `<button type="button" data-drop="${i}" aria-label="Remove ${esc(n)}">${esc(n)} <b aria-hidden="true">×</b></button>`).join(' ') + (list.length > 1 ? ' <button type="button" data-drop="all" class="clear">Clear all</button>' : '') : '';
  // With few or no matches, say which single thing to let go of.
  let tip = '';
  if (m.fits < 3 && list.length > 1 && !q.places.length) {
    const best = list.map(([n, f], i) => { const c = copyOf(q); f(c); return [match(c).fits, n, i]; }).sort((a, b) => b[0] - a[0])[0];
    if (best[0] > m.fits) tip = `<button type="button" class="plain" data-drop="${best[2]}">Remove “${esc(best[1])}” to see ${best[0]} ${best[0] === 1 ? 'place' : 'places'}</button>`;
  }
  $('tip').innerHTML = tip; $('tip').hidden = !tip;
  const miss = [...new Set(q.unread)].slice(0, 5);
  $('unread').hidden = !miss.length; $('unread').textContent = `I didn’t understand ${list_(miss.map(m => `“${m}”`))}, but your AI assistant will see it in your prompt.`;
  $('sorting').hidden = m.fits < 2;
  $('wishes').innerHTML = [...POPULAR, ...Object.keys(WISHES).filter(k => !POPULAR.includes(k) && !PRICES[k])].map(k => `<label class="check"><input type="checkbox" data-id="${k}" ${q.wishes[k] === 1 ? 'checked' : ''}>${esc(WISHES[k].label)}</label>`).join('');
  $('ex').innerHTML = 'Or try ' + EXAMPLES.filter(t => t !== text).slice(0, 3).map(t => `<button type="button">${t}</button>`).join('');
  $('list').innerHTML = found.map(card).join('');
  $('more').hidden = all.length <= shown; $('more').textContent = `Show more places (${all.length - Math.min(shown, all.length)} left)`;
  $('cred').innerHTML = found.map(({ p }) => { const a = about(p); return `<a href="${esc(a.u)}">${esc(a.alt)}</a> by ${esc(a.by)}, <a href="${esc(a.l)}">${esc(a.lic)}</a>`; }).join('<br>') + (found.length ? '<br>From Wikimedia Commons unless the link says otherwise, and cropped to fit.' : '');
  draw(); shortlist(); save();
}
const list_ = list;
const hours = p => { const h = Math.max(1, Math.round(flight(q.home, p))); return `About ${h} ${h === 1 ? 'hour' : 'hours'} from ${q.home.n} if you fly direct. `; };
const photo = (p, alt, lazy) => `<img class="ph" src="photos/${about(p).n}.jpg" alt="${esc(alt)}" width="600" height="400"${lazy ? ' loading="lazy"' : ''}>`;
function card(m, i) {
  const { p } = m, a = about(p), on = saved.includes(a.n);
  return `<li data-i="${i}">${photo(p, a.alt, i > 1)}<h3>${esc(p.n)}${p.n === p.c ? '' : ` <span>${esc(p.c)}</span>`}</h3><p>${esc(a.about)}</p><p class="facts">${esc(weather(p) + (q.home ? hours(p) : '') + cost(p))}${p.adv === 3 ? ' The US advises people to reconsider travel here.' : ''}</p>${m.miss.length ? `<p class="miss">Doesn’t fit: ${esc(list(m.miss.map(x => lower(x.k === 'climate' ? asked(q) : label(x)))))}.</p>` : ''}<div class="acts"><button class="plan" type="button">Plan this trip</button><button class="plain keep" type="button" aria-pressed="${on}" aria-label="${on ? 'Saved' : 'Save'} ${esc(p.n)}">${on ? 'Saved' : 'Save'}</button></div></li>`;
}
const asked = q => [q.weather && WEATHER[q.weather].label + ' weather', q.dry && 'little rain'].filter(Boolean).join(' and ') + (q.months.length ? ' in ' + span(q.months) : '');

/* ---------- saved places ---------- */
const byName = n => PLACES[ABOUT.findIndex(a => a.n === n)];
function shortlist() {
  $('saved').hidden = !saved.length;
  $('saved').innerHTML = `<span>Saved:</span> ` + saved.map(n => `<button type="button" data-n="${n}" aria-label="Remove ${esc(byName(n).n)} from saved">${esc(byName(n).n)} <b aria-hidden="true">×</b></button>`).join(' ') + (saved.length > 1 ? ' <button type="button" class="plan" id="compare">Compare them</button>' : ' <span>Save another to compare them.</span>');
  try { localStorage.setItem('trip-matcher-saved', JSON.stringify(saved)); } catch {}
}
function compare() {
  const ps = saved.map(byName), ms = ps.map(p => ({ p, ...score(p, q) }));
  const temp = (p, m) => `${deg(p.hi[m])}${unit}, ${p.rd[m]} rainy ${p.rd[m] === 1 ? 'day' : 'days'}`;
  const when = q.months.length ? q.months : null;
  const rows = [
    ['Best time', p => { const b = bestMonths(p, { wishes: {}, months: [] }); return b.length ? cap(span(b)) : 'No month is both warm and dry'; }],
    ...(when ? when.map(m => [`In ${MONTHS[m]}`, p => temp(p, m)]) : [['In January', p => temp(p, 0)], ['In July', p => temp(p, 6)]]),
    ['Prices', p => cost(p) || (p.pl ? 'The US average.' : 'No current figure.')],
    ...(q.home ? [[`From ${q.home.n}`, p => `About ${Math.max(1, Math.round(flight(q.home, p)))} hours, direct`]] : []),
    ...Object.keys(q.wishes).filter(k => q.wishes[k] === 1 && !PRICES[k]).map(k => [WISHES[k].label, p => cap(WORDS[k] ? WORDS[k](p) : k === 'quiet' ? SIZE(p) : WISHES[k].fact(p))]),
    ['World Heritage sites nearby', p => p.un ? String(p.un) : 'None'],
  ];
  $('table').innerHTML = `<thead><tr><td></td>${ps.map(p => `<th scope="col">${photo(p, '')}${esc(p.n)}</th>`).join('')}</tr></thead><tbody>${rows.map(([n, f]) => `<tr><th scope="row">${esc(n)}</th>${ps.map(p => `<td>${esc(f(p))}</td>`).join('')}</tr>`).join('')}</tbody>`;
  $('c').showModal();
}

/* ---------- describing a place ---------- */
// Everyday words for each wish. Every phrase rests on a figure in places.js.
const level = (v, hi, mid, low) => v >= .75 ? hi : v >= .45 ? mid : low;
const WORDS = {
  history: p => p.un ? (p.un > 1 ? 'World Heritage sites close by' : 'a World Heritage site close by') : level(base(p, 'history'), 'lots of history to explore', 'historic sights to explore', 'a few historic sights'),
  beach: p => level(base(p, 'beach'), 'plenty of beaches', 'beaches nearby', 'a beach or two nearby'),
  food: p => level(base(p, 'food'), 'a huge choice of places to eat', 'plenty of places to eat', 'a handful of places to eat'),
  night: p => level(base(p, 'night'), 'bars and clubs all over town', 'a good few bars', 'a few bars'),
  coffee: p => level(base(p, 'coffee'), 'cafés on every other corner', 'plenty of cafés', 'a few cafés'),
  art: p => level(base(p, 'art'), 'lots of museums and galleries', 'some good museums', 'a museum or two'),
  mountains: p => level(base(p, 'mountains'), 'big mountains close by', 'hills and trails nearby', 'gentle hills nearby'),
  ski: p => p.raw.ski >= 10 ? 'ski runs close by' : p.raw.ski ? 'a slope or two close by' : 'no ski runs close by',
  island: p => ISLAND.has(p.n) ? 'on an island' : 'not on an island',
  safari: p => SAFARI.has(p.n) ? 'a common starting point for safaris' : 'not a usual base for safaris',
  tropical: p => Math.min(...p.low) >= 18 ? 'tropical all year' : 'not quite tropical',
  desert: p => DESERT.has(p.n) ? 'desert on the doorstep' : 'no desert nearby',
  aurora: p => p.la >= 64 ? 'a good place for the northern lights' : p.la >= 58 ? 'northern lights on lucky nights' : 'too far south for the northern lights',
  wine: p => level(base(p, 'wine'), 'vineyards all around', 'vineyards nearby', 'a few vineyards nearby'),
  nature: p => level(base(p, 'nature'), 'wild country close by', 'nature nearby', 'some green space nearby'),
  city: p => level(base(p, 'city'), 'big-city energy', 'a mid-sized city', 'a small town'),
  music: p => level(base(p, 'music'), 'live music most nights', 'live music around town', 'a little live music'),
  family: p => level(base(p, 'family'), 'plenty for kids to do', 'things for kids to do', 'a few things for kids'),
  watersport: p => level(base(p, 'watersport'), 'plenty of water sports', 'some water sports', 'few water sports'),
  sport: p => level(base(p, 'sport'), 'big stadiums for live sport', 'live sport in town', 'little live sport'),
  carfree: p => level(base(p, 'carfree'), 'easy to get around without a car', 'fine without a car in the center', 'easier with a car'),
};
const SIZE = p => level(base(p, 'quiet'), 'a small, quiet spot', 'smaller and calmer than a big city', 'on the busier side');
function why(p) {
  const w = Object.keys(q.wishes).filter(k => q.wishes[k] === 1 && !PRICES[k] && k !== 'quiet'), a = w.map(k => WORDS[k] ? WORDS[k](p) : WISHES[k].label.toLowerCase());
  if (q.wishes.quiet === 1 || q.wishes.city === -1) a.push(SIZE(p));
  return a.length ? cap(list(a)) + '. ' : '';
}
function weather(p) {
  const good = q.months.length ? q.months : bestMonths(p, q); if (!good.length) return '';
  const m = good.reduce((a, b) => monthAll(p, b, q) > monthAll(p, a, q) ? b : a), t = p.hi[m], r = p.rd[m];
  const feel = t < 3 ? 'Freezing' : t < 10 ? 'Cold' : t < 17 ? 'Cool' : t < 21 ? 'Mild' : t < 28 ? 'Warm' : 'Hot';
  const rain = r <= 3 ? 'dry' : r <= 7 ? 'mostly dry' : t < 3 ? 'snowy' : r <= 13 ? 'showery' : 'rainy';
  return q.months.length ? `${feel} and ${rain} in ${MONTHS[m]}, around ${deg(t)}${unit}. ` : `Best around ${MONTHS[m]}, when it’s ${feel.toLowerCase()} and ${rain}. `;
}
const cost = p => !p.pl || p.cc === 'US' ? '' : p.pl < .5 ? 'Much cheaper than the US.' : p.pl < .85 ? 'Cheaper than the US.' : p.pl < 1.1 ? 'Prices much like the US.' : 'Pricier than the US.';

const tripMonths = p => q.months.length ? q.months : (b => b.length ? b : null)(bestMonths(p, q));
const label = x => x.k === 'climate' ? 'Weather' : x.dir === 1 ? WISHES[x.k].label : WISHES[x.k].not;
function figures(p) {
  const ms = tripMonths(p); if (!ms) return 'No month fits that weather well';
  const r = avg(ms.map(m => p.rd[m]));
  return `${deg(avg(ms.map(m => p.hi[m])))}${unit} by day and ${r} rainy ${r === 1 ? 'day' : 'days'} a month, ${span(ms)}`;
}
const fact = (x, p) => x.k === 'climate' ? figures(p) : WISHES[x.k].fact(p);

/* ---------- map ---------- */
function draw() {
  const svg = $('map'), w = svg.clientWidth, h = svg.clientHeight; if (!found.length || !w) return svg.replaceChildren();
  const xs = found.map(m => m.p.x), ys = found.map(m => m.p.y), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys);
  const pad = Math.min(75, w / 5), s = Math.min((w - 2 * pad) / Math.max(b - a, 20), (h - 90) / Math.max(d - c, 20));
  const X = x => (x - (a + b) / 2) * s + w / 2, Y = y => (y - (c + d) / 2) * s + h / 2;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const boxes = found.map(m => [X(m.p.x) - 8, Y(m.p.y) - 8, 16, 16]);
  const names = found.map((m, i) => {
    const x = X(m.p.x), y = Y(m.p.y), L = m.p.n.length * 8.6; let best, low = 1e9;
    for (const [u, v, k] of [[x + 12, y - 11, 0], [x - 12 - L, y - 11, 1], [x - L / 2, y - 34, 2], [x - L / 2, y + 11, 3], [x + 6, y - 30, 3], [x + 6, y + 8, 3], [x - 6 - L, y - 30, 4], [x - 6 - L, y + 8, 4]]) {
      const cost = k + 40 * (Math.max(0, -u) + Math.max(0, u + L - w)) + 5 * boxes.reduce((t, r, j) => t + (j === i ? 0 : Math.max(0, Math.min(u + L, r[0] + r[2]) - Math.max(u, r[0])) * Math.max(0, Math.min(v + 22, r[1] + r[3]) - Math.max(v, r[1]))), 0);
      if (cost < low) { low = cost; best = [u, v, L, 22]; }
    }
    boxes.push(best); return `<g data-i="${i}" class="${i === pick ? 'on' : ''}"><circle cx="${x}" cy="${y}" r="8"/><text x="${best[0] + L / 2}" y="${best[1] + 16}" text-anchor="middle" font-size="16">${esc(m.p.n)}</text></g>`;
  });
  svg.innerHTML = `<path transform="translate(${w / 2 - (a + b) / 2 * s} ${h / 2 - (c + d) / 2 * s}) scale(${s})" d="${MAP.land}"/>${names.join('')}`;
}
function light(i) { if (pick === i) return; pick = i;
  document.querySelectorAll('#map g').forEach((g, j) => g.classList.toggle('on', j === i)); }


/* ---------- the prompt ---------- */
function facts(m) {
  const p = m.p, has = q => m.parts.some(x => x.k === q), out = m.parts.map(x => `- ${label(x)}: ${fact(x, p)}`);
  if (!has('climate')) out.push(`- Best weather: ${figures(p)}`);
  if (!has('cheap') && !has('lux') && p.pl) out.push(`- Cost: ${priceFact(p)}`);
  if (p.uns.length) out.push(`- World Heritage sites within 40 km include: ${p.uns.join('; ')}`);
  if (p.adv) out.push(`- US State Department advisory: level ${p.adv} of 4 on December 28, 2026`);
  return out.join('\n');
}
// The budget as words, such as "2,000 to 3,500 EUR (Euro)". Amounts in the wrong order are swapped.
function budget() {
  const [a, b] = ['low', 'high'].map(id => Math.max(0, +$(id).value || 0)), n = x => x.toLocaleString('en-US', { maximumFractionDigits: 2 });
  if (!a && !b) return '';
  const [k, name] = MONEY.find(m => m[0] === $('money').value), lo = Math.min(a, b), hi = Math.max(a, b);
  return `${a && b ? (lo === hi ? 'about ' + n(lo) : `${n(lo)} to ${n(hi)}`) : a ? 'at least ' + n(a) : 'up to ' + n(b)} ${k} (${name})`;
}
const NUM = ['', 'one', 'two', 'three', 'four'];
let most = 3;
let options = []; // the places the prompt can be about
const same = p => ({ p, ...score(p, q) });
function ask(ps, choose) {
  options = ps; most = choose ? 4 : 3; const many = ps.length > 1;
  $('dest').innerHTML = ps.map((p, i) => option(i, p.n === p.c ? p.n : `${p.n}, ${p.c}`)).join('') + (many ? option('top', saved.length > 1 && choose ? 'Help me choose between my saved places' : `Help me choose between the first ${NUM[Math.min(3, ps.length)]}`) : '');
  $('said').textContent = '';
}
function write() {
  if (!options.length) return;
  const top = $('dest').value === 'top', ms = (top ? options.slice(0, most) : [options[+$('dest').value] || options[0]]).map(same);
  const days = Math.max(1, Math.min(60, Math.round(+$('days').value) || 5)), v = id => $(id).value.trim();
  $('dt').textContent = top ? `Choose between ${ms.length} places` : `Plan ${ms[0].p.n}`;
  $('prompt').value = [
    top ? `Help me choose between ${NUM[ms.length]} places for a ${days}-day trip: ${ms.map(m => `${m.p.n} (${m.p.c})`).join(', ')}.` : `Plan a ${days}-day trip to ${ms[0].p.n}, ${ms[0].p.c}.`,
    '',
    'What I want',
    text && `- In my words${edited ? ' (before I changed the filters)' : ''}: "${text}"`,
    wants.length && `- What matters most: ${wants.map(lower).join(', ')}`,
    `- When: ${q.months.length ? span(q.months) : 'flexible, so suggest the best time'}`,
    `- Who: ${v('who').toLowerCase()}`,
    (v('from2') && `- Leaving from: ${v('from2')}`) || null,
    (budget() && `- Budget: ${budget()} in total for everyone, including getting there`) || null,
    (v('extra') && `- Also: ${v('extra')}`) || null,
    '',
    ...ms.flatMap(m => [`What open data says about ${m.p.n}`, facts(m), '']),
    'What I need from you',
    ...(top ? [
      '1. Compare them on what I asked for, including getting there and rough total cost' + (budget() ? ` in ${$('money').value} against my budget.` : '.'),
      '2. Recommend one and say what I would give up by not picking the others.',
      `3. Outline ${days} ${days === 1 ? 'day' : 'days'} in your pick, then ask if I want the full plan.`,
    ] : [
      '1. Say honestly where this place falls short of what I asked for.',
      '2. Suggest which area to stay in and why.',
      '3. Give me a day-by-day plan with nearby things grouped together, places to eat, and some free time.',
      '4. Explain how to get there and get around.',
      budget() ? `5. Estimate the total cost in ${$('money').value}, split into travel, stay, food and activities, and say whether it fits my budget.` : '5. Estimate the total cost, split into travel, stay, food and activities.',
      '6. List what to book ahead.',
    ]),
    '',
    'Check opening hours, prices, entry rules and travel advice online if you can, and tell me what you could not check. If something important is missing, ask me up to three questions first.',
  ].filter((t, i, a) => typeof t === 'string' && (t || a[i - 1] === undefined || a[i - 1] !== '')).filter((t, i) => t || i).join('\n').replace(/\n{3,}/g, '\n\n');
  links();
}
function links() { const q = encodeURIComponent($('prompt').value); $('apps').innerHTML = APPS.map(([n, f]) => `<a target="_blank" rel="noopener" data-n="${n}" href="${f(q)}">Open ${n}</a>`).join(''); }
async function copy() {
  const t = $('prompt');
  try { await navigator.clipboard.writeText(t.value); return true; } catch { t.focus(); t.select(); try { return document.execCommand('copy'); } catch { return false; } }
}


/* ---------- events ---------- */
// Takes "from Washington" out of the words and puts it in the Flying from box.
function read(t) {
  edited = false;
  const m = t.match(/\bfrom (?:the )?([a-z\u00c0-\u024f][a-z\u00c0-\u024f .'-]*?)(?=,| (?:under|within|up to|in|for|with|to|less than)\b|$)/i), h = m && HOMES.get(norm(m[1]).trim().replace(/^washington( d\.?c\.?)?$/, 'washington, dc'));
  const next = readMood(h ? t.replace(m[0], ' ') : t);
  if (h) $('from').value = h.full; else if (next.from) $('from').value = next.from;
  return next;
}
function search(t) {
  text = t.trim() || START; $('mood').value = t.trim();
  q = read(text); run(); link();
}
// The search goes in the address after "#", so it can be shared and Back works. That part is never sent to a server.
function link() { try { const h = '#' + encodeURIComponent(text); if (location.hash !== h) history.pushState(null, '', h); } catch {} }
const fromLink = () => { try { return decodeURIComponent(location.hash.slice(1)).slice(0, 200); } catch { return ''; } };
addEventListener('popstate', () => { const t = fromLink(); text = t || START; $('mood').value = t; q = read(text); run(); });
$('f').onsubmit = e => { e.preventDefault(); search($('mood').value); $('mood').blur(); if (innerWidth < 1021) $('say').scrollIntoView({ block: 'start' }); };
$('ex').onclick = e => { if (e.target.matches('button')) search(e.target.textContent); };
const change = f => () => { edited = true; f(); run(); };
$('when').onchange = change(() => { q.months = $('when').value ? $('when').value.split(',').map(Number) : []; });
$('where').onchange = change(() => { const v = $('where').value; if (v === 'many') return; Object.assign(q, { places: [], near: [], notRegions: [], notCountries: [], regions: v[0] === 'r' ? [v.slice(1)] : [], countries: v[0] === 'c' ? [v.slice(1)] : [] }); });
$('sky').onchange = change(() => { q.weather = $('sky').value || null; });
$('price').onchange = change(() => { delete q.wishes.cheap; delete q.wishes.lux; if ($('price').value) q.wishes[$('price').value] = 1; });
$('fly').onchange = change(() => { q.fly = +$('fly').value; });
$('from').onchange = $('safe').onchange = $('sort').onchange = () => run();
$('wishes').onchange = e => { const k = e.target.dataset.id; if (e.target.checked) q.wishes[k] = 1; else delete q.wishes[k]; edited = true; run(); $('wishes').querySelector(`[data-id="${k}"]`).focus({ preventScroll: true }); };
const drop = e => { const b = e.target.closest('[data-drop]'); if (!b) return;
  if (b.dataset.drop === 'all') { q = readMood(''); $('mood').value = ''; text = ''; } else edited = true, asks(q)[+b.dataset.drop][1](q);
  run(); $('say').focus({ preventScroll: true }); };
$('asked').onclick = drop; $('tip').onclick = drop;
$('more').onclick = () => { const n = found.length; shown += PAGE; run(true); const b = $('list').children[n]; if (b) b.querySelector('.plan').focus({ preventScroll: true }); };
$('list').onmouseover = e => { const l = e.target.closest('li'); if (l) light(+l.dataset.i); };
$('list').onclick = e => {
  const li = e.target.closest('li'); if (!li || !e.target.matches('button')) return;
  const i = +li.dataset.i, n = about(found[i].p).n;
  if (e.target.matches('.keep')) {
    const on = !saved.includes(n); saved = on ? [...saved, n].slice(-4) : saved.filter(x => x !== n);
    $('list').querySelectorAll('li').forEach((l, j) => { const b = l.querySelector('.keep'), p = found[j].p, s = saved.includes(about(p).n); b.textContent = s ? 'Saved' : 'Save'; b.setAttribute('aria-pressed', s); b.setAttribute('aria-label', `${s ? 'Saved' : 'Save'} ${p.n}`); });
    return shortlist();
  }
  light(i); ask(found.map(m => m.p)); $('dest').value = String(i); open_();
};
function open_() { if (!$('from2').value) $('from2').value = $('from').value; write(); $('d').showModal(); $('dt').focus(); $('d').scrollTop = 0; }
$('saved').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'compare') return compare(); saved = saved.filter(n => n !== b.dataset.n); run(true); };
$('cplan').onclick = () => { $('c').close(); ask(saved.map(byName), true); $('dest').value = 'top'; open_(); };
$('cshut').onclick = () => $('c').close();
$('map').onclick = e => { const g = e.target.closest('g'); if (!g) return; light(+g.dataset.i); $('list').children[pick].scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
for (const id of ['dest', 'days', 'who', 'from2', 'low', 'high', 'money', 'extra']) $(id).oninput = () => { write(); save(); };
$('prompt').oninput = links;
$('shut').onclick = () => $('d').close();
$('copy').onclick = async () => { $('said').textContent = await copy() ? 'Copied. Now paste it into your assistant.' : 'Press Ctrl or Cmd and C to copy the selected text.'; };
$('apps').onclick = e => { const a = e.target.closest('a'); if (a) copy().then(ok => { $('said').textContent = ok ? `Copied. If ${a.dataset.n}’s message box is empty, paste it in.` : `If ${a.dataset.n}’s message box is empty, copy the prompt from here.`; }); };
let width = innerWidth; addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; draw(); } });

/* ---------- remember inputs for this tab ---------- */
const KEEP = ['from', 'days', 'who', 'from2', 'low', 'high', 'money', 'extra'];
function save() { try { sessionStorage.setItem('trip-matcher-5', JSON.stringify([...KEEP.map(id => $(id).value), $('safe').checked])); } catch {} }
try { const s = JSON.parse(sessionStorage.getItem('trip-matcher-5')); if (s) { KEEP.forEach((id, i) => { $(id).value = s[i]; }); $('safe').checked = s[KEEP.length]; } } catch {}
try { saved = JSON.parse(localStorage.getItem('trip-matcher-saved') || '[]').filter(byName).slice(0, 4); } catch {}
if (innerWidth < 1021) $('refine').open = false;
// A note about the flight fields opens the section they sit in
const showNote = () => { if ($('flynote').textContent) $('refine').open = $('things').open = true; };
new MutationObserver(showNote).observe($('flynote'), { childList: true, characterData: true, subtree: true }); showNote();
const first = fromLink(); if (first) { text = first; $('mood').value = first; }
q = read(text);
run();
}
