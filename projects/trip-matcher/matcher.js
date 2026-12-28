// Reads a mood written in plain words and scores every place against it.
// Runs entirely in the visitor's browser: no server, no API key.

// Each wish: the words that trigger it, the label shown to visitors, and
// the fact from the data that backs it up.
const num = n => n.toLocaleString('en-US');
const some = (n, one, many) => `${num(n)} ${n === 1 ? one : many}`;
const WISHES = {
  food:       { label: 'Good food', not: 'Not about food', words: 'food foods foodie foodies eat eating eats restaurant restaurants dining dine cuisine cuisines culinary gastronomy gourmet delicious tasty seafood tapas noodles ramen sushi curry pasta pizza streetfood michelin meals cook cooking tacos barbecue bbq vegan vegetarian cheese chocolate', phrases: ['street food', 'eat well', 'eat really well', 'good eats', 'fine dining', 'local markets', 'farm to table'], fact: p => `${some(p.raw.rest, 'restaurant', 'restaurants')} within 10 km, across ${some(p.raw.cui, 'cuisine', 'cuisines')}` },
  coffee:     { label: 'Cafés', not: 'Not about cafés', words: 'coffee cafe cafes espresso tea bakery bakeries pastries pastry', phrases: ['coffee shop', 'coffee shops', 'cafe culture', 'coffee culture'], fact: p => `${some(p.raw.cafe, 'café or tea room', 'cafés and tea rooms')} within 10 km` },
  night:      { label: 'Nightlife', not: 'No nightlife', words: 'nightlife party parties partying club clubs clubbing bar bars pub pubs cocktails cocktail beer beers dancing nightclub nightclubs drinks rave lively buzzing', phrases: ['night out', 'nights out', 'late nights', 'going out', 'wild night', 'wild nights', 'bar scene', 'bar hopping', 'night life', 'night clubs', 'happy hour'], fact: p => `${some(p.raw.bar, 'bar or club', 'bars and clubs')} within 10 km` },
  music:      { label: 'Live music', not: 'No live music', words: 'music concert concerts gigs gig jazz festival festivals', phrases: ['live music'], fact: p => `${some(p.raw.music, 'music venue', 'music venues')} within 10 km` },
  history:    { label: 'History', not: 'Not about history', words: 'history historic historical ancient ruins ruin castle castles palace palaces temple temples cathedral cathedrals medieval monuments monument heritage archaeology archaeological roman unesco architecture culture cultural old cobblestone cobblestones cobbled romans gothic baroque renaissance fortress citadel mosque mosques', phrases: ['old town', 'old towns', 'world heritage', 'historic center', 'historic centre'], fact: p => (p.un ? `${some(p.un, 'UNESCO World Heritage site', 'UNESCO World Heritage sites')} within 40 km and ` : '') + `${some(p.raw.hist, 'historic site', 'historic sites')} within 10 km` },
  art:        { label: 'Art and museums', not: 'No museums', words: 'art arts museum museums gallery galleries theatre theater theatres opera ballet exhibitions exhibition painting paintings sculpture culture cultural creative', phrases: ['street art', 'modern art'], fact: p => `${some(p.raw.mus, 'museum', 'museums')} and ${some(p.raw.art, 'arts venue', 'arts venues')} within 10 km` },
  family:     { label: 'Good with kids', not: 'Not a family trip', words: 'kids kid children child family families toddler toddlers zoo aquarium themepark', phrases: ['theme park', 'theme parks', 'water park', 'water parks', 'family friendly', 'with a baby'], fact: p => `${some(p.raw.fam, 'zoo, aquarium or theme park', 'zoos, aquariums, theme parks and science museums')} within 40 km` },
  beach:      { label: 'Beach', not: 'No beach', words: 'beach beaches sand sandy seaside coast coastal beachfront beachside oceanfront shoreline shore sunbathe sunbathing sunbathing swim swimming sea ocean tan', phrases: ['by the sea', 'by the water', 'by the ocean', 'on the water', 'fishing village', 'fishing villages', 'fishing town'], fact: p => `${some(p.raw.beach, 'mapped beach', 'mapped beaches')} within 25 km${!p.sea ? ', on lakes or rivers' : ''}` },
  watersport: { label: 'Water sports', not: 'No water sports', words: 'surf surfing dive diving scuba snorkel snorkeling snorkelling kayak kayaking kitesurfing windsurfing sailing sail paddleboarding coral reef reefs', phrases: ['water sports', 'kite surfing'], fact: p => `${some(p.raw.water, 'dive, surf or paddle operator', 'dive, surf and paddle operators')} within 40 km` },
  nature:     { label: 'Nature', not: 'Not about nature', words: 'adventure adventurous adventures nature natural outdoors outdoor outdoorsy wildlife forest forests jungle rainforest waterfall waterfalls scenery scenic landscape landscapes wild wilderness parks national lake lakes birdwatching green', phrases: ['national park', 'national parks', 'fresh air'], fact: p => `${some(p.raw.prot, 'named park or reserve', 'named parks and reserves')} within 40 km` },
  mountains:  { label: 'Mountains and hiking', not: 'No mountains', words: 'adventure adventurous adventures mountain mountains mountainous hike hikes hiking trek treks trekking climb climbing peaks alpine alps volcano volcanoes views trails trail', phrases: [], fact: p => p.raw.peak ? `Highest mapped peak within 40 km is ${num(p.raw.peak)} m` : 'No mapped peaks within 40 km' },
  ski:        { label: 'Skiing', not: 'No skiing', words: 'ski skis skiing snowboard snowboarding slopes piste pistes apres', phrases: ['winter sports', 'apres ski'], fact: p => p.raw.ski ? `${some(p.raw.ski, 'downhill run', 'downhill runs')} mapped within 40 km` : 'No downhill runs mapped within 40 km' },
  wine:       { label: 'Wine country', not: 'Not about wine', words: 'wine wines winery wineries vineyard vineyards', phrases: ['wine tasting'], fact: p => `Vineyards and wineries mapped within 40 km: ${num(p.raw.wine)}` },
  sport:      { label: 'Watching sport', not: 'Not about sport', words: 'football soccer cricket rugby basketball baseball tennis stadium stadiums sport sports match matches', phrases: ['watch a match', 'catch a game'], fact: p => `${some(p.raw.stad, 'stadium', 'stadiums')} within 10 km` },
  carfree:    { label: 'Easy without a car', not: 'Happy to drive', words: 'walkable walk walking stroll strolling carfree train trains metro transit tram pedestrian', phrases: ['no car', 'no cars', 'no car needed', 'without renting a car', 'without a rental car', 'not rent a car', "don't need a car", 'dont need a car', 'without needing a car', 'get around easily', 'without a car', 'car free', 'without driving', 'no driving', "don't drive", 'dont drive', "can't drive", 'cant drive', "don't want to drive", 'dont want to drive', 'not drive', 'on foot', 'public transport', 'public transportation', 'by train', 'no rental car'], fact: p => `${num(p.raw.walk)} places to eat, drink or visit within 1 km of its busiest spot, and ${some(p.raw.rail, 'train or metro station', 'train and metro stations')} within 10 km` },
  quiet:      { label: 'Quiet', not: 'Not too quiet', words: 'quiet quieter calm calmer calming peaceful relaxed relaxing relax chill slow sleepy tranquil serene secluded remote unwind rest restful small village villages uncrowded cosy cozy solitude recharge', phrases: ['no crowds', 'not many people', 'few people', 'fewer people', 'fewer tourists', 'few tourists', 'not many tourists', 'less touristy', 'less crowded', 'not overrun', 'off season', 'middle of nowhere', 'peace and quiet', 'avoid the crowds', 'avoid tourists', 'away from tourists', 'away from the tourists', 'hate crowds', 'hate tourists', 'no tourist traps', 'lesser known', 'not crowded', 'not too crowded', 'avoid crowds', 'without crowds', 'fewer crowds', 'without the crowds', 'away from crowds', 'away from people', 'away from everyone', 'not touristy', 'not too touristy', 'no tourists', 'without tourists', 'off the beaten path', 'off the beaten track', 'under the radar', 'hidden gem', 'small town', 'get away from it all', 'switch off', 'laid back', 'laid-back', 'low key', 'low-key'], fact: p => `${some(p.raw.rest + p.raw.cafe + p.raw.bar, 'restaurant, café or bar', 'restaurants, cafés and bars')} within 10 km, a measure of how busy it is` },
  city:       { label: 'Big city', not: 'Not a big city', words: 'city cities urban metropolis bustling busy vibrant skyscrapers skyline shopping crowds crowded touristy energetic', phrases: ['big city', 'big cities', 'city break', 'never sleeps'], fact: p => p.pop ? `About ${num(p.pop >= 1000 ? Math.round(p.pop / 100) / 10 : p.pop * 1000)}${p.pop >= 1000 ? ' million' : ''} people in and around it` : 'A small place, not a city' },
  tropical:   { label: 'Tropical', not: 'Not tropical', words: 'tropical tropics jungle jungles rainforest rainforests palm palms', phrases: ['palm tree', 'palm trees'], fact: p => `Coolest month's nights average ${Math.min(...p.low)}°C, with about ${p.rd.reduce((a, b) => a + b, 0)} rainy days a year` },
  island:     { label: 'On an island', not: 'Not an island', words: 'island islands', phrases: ['island hopping', 'island life', 'small island', 'small islands'], fact: p => ISLAND.has(p.n) ? `${p.n} is on an island` : `${p.n} is not on an island` },
  safari:     { label: 'Safari', not: 'No safari', words: 'safari safaris lions lion elephants elephant giraffes rhinos', phrases: ['lions and elephants', 'elephants and lions', 'game drive', 'game drives', 'big five'], fact: p => SAFARI.has(p.n) ? `${p.n} is a common starting point for safaris` : 'Not a usual starting point for safaris' },
  desert:     { label: 'Desert', not: 'No desert', words: 'desert deserts dunes', phrases: ['sand dunes'], fact: p => DESERT.has(p.n) ? `${p.n} is in or next to a desert` : 'Not near a desert' },
  aurora:     { label: 'Northern lights', not: 'No northern lights', words: 'aurora', phrases: ['northern lights'], fact: p => `${p.n} sits at ${Math.abs(p.la).toFixed(0)}° ${p.la > 0 ? 'north' : 'south'}, and sightings get likelier above about 60° north` },
  cheap:      { label: 'Low prices', not: 'Price no object', words: 'cheap cheaper budget affordable inexpensive backpacking backpacker backpack bargain frugal', phrases: ['low cost', 'low-cost', 'break the bank', 'cost a fortune', 'cost a lot', 'not too pricey', 'cost much', 'budget friendly', 'budget-friendly', 'tight budget', 'small budget', 'small budgets', 'low budget', 'low prices', 'low price', 'broke', 'as cheap as possible', 'dirt cheap', 'good value', 'not expensive', 'not too expensive', 'not pricey', 'on a budget', 'save money', "don't spend much"], fact: p => priceFact(p) },
  lux:        { label: 'High-end', not: 'Nothing fancy', words: 'luxury luxurious expensive fancy upscale splurge posh lavish', phrases: ['high end', 'high-end', 'five star', 'treat ourselves'], fact: p => `${some(p.raw.lodge, 'place to stay', 'places to stay')} within 10 km. ${priceFact(p)}` },
};
// The data has no safari or island field, so these are hand-made lists.
const ISLAND = new Set('Heraklion|Palma de Mallorca|Funchal|Tenerife South|Ibiza|Gran Canaria|Fuerteventura|Lanzarote|Palermo|Catania|Olbia|Rhodes|Kos|Chania|Santorini|Corfu|Paphos|Larnaca|Malta|Djerba|Sal|Zanzibar|Mauritius|Mahé|Punta Cana|Montego Bay|Varadero|Phuket|Koh Samui|Bali|Malé, Maldives|Curaçao|Aruba|Zakynthos|Samos|Lesbos|Lefkada|Bonaire|Menorca|La Palma|Karpathos|Mykonos|Ponta Delgada|Ajaccio|Saint-Denis|Fort-de-France|San Juan|Pointe-à-Pitre|Bora Bora|George Town, Penang|Honolulu|Cebu City|Reykjavik|Akureyri'.split('|'));
// The map data puts these on the sea, but they are on lakes, rivers or canals.
for (const p of PLACES) if (['La Paz', 'Montréal', 'Philadelphia', 'Hamburg', 'Antwerp'].includes(p.n)) p.sea = 0;
const DESERT = new Set('Marrakech|Dubai|Abu Dhabi|Doha|Riyadh|Luxor|Cairo|Hurghada|Sharm el-Sheikh|Marsa Alam|Phoenix|Tucson|Las Vegas|Windhoek|Amman|Muscat|Jaipur'.split('|'));
const SAFARI = new Set(['Johannesburg', 'Windhoek', 'Harare', 'Lilongwe', 'Maputo', 'Mombasa', 'Kigali']);
function priceFact(p) {
  if (!p.pl) return `No current price figure for ${p.c}`;
  if (p.cc === 'US') return 'Prices are the US average, the yardstick for other countries';
  const d = Math.round((1 - p.pl) * 100);
  return Math.abs(d) < 3 ? `Prices in ${p.c} are about the same as in the US` : `Prices in ${p.c} average ${Math.abs(d)}% ${d > 0 ? 'below' : 'above'} the US`;
}

// Weather wishes: ideal range for the average daytime high, in °C.
const WEATHER = {
  hot:     { label: 'Hot', range: [28, 36], words: 'hot hotter scorching heat sweltering boiling roasting humid humidity muggy', phrases: [] },
  warm:    { label: 'Warm', range: [22, 30], words: 'warm warmer warmth sun sunny sunniest sunshine summery', phrases: ['warm weather'] },
  mild:    { label: 'Mild', range: [15, 23], words: 'mild temperate', phrases: [] },
  cool:    { label: 'Cool', range: [8, 19], words: 'cool cooler crisp', phrases: [] },
  cold:    { label: 'Cold', range: [-25, 5], words: 'cold colder chilly wintry', phrases: [] },
  snowy:   { label: 'Cold and snowy', range: [-25, 0], words: 'snow snowy freezing arctic icy', phrases: ['white christmas'] },
  nothot:  { label: 'Not hot', range: [10, 23], words: '', phrases: ['not too hot', 'not hot', 'not boiling', 'not too warm', 'not sweltering', 'not so hot'] },
  notcold: { label: 'Not cold', range: [16, 31], words: '', phrases: ['not too cold', 'not cold', 'not freezing'] },
};
const DRY = { words: 'dry rainless', phrases: ['no rain', 'little rain', 'less rain', 'not much rain', 'not humid', 'not too humid', 'not muggy', 'rainy season avoid', 'avoid rainy season', 'avoid the rainy season', 'not rainy season', 'dry season', 'avoid monsoon', 'avoid the monsoon', 'without rain', 'not rainy', 'not too rainy', 'avoid rain'] };

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const SEASON = { spring: [2,3,4], summer: [5,6,7], autumn: [8,9,10], fall: [8,9,10], winter: [11,0,1], christmas: [11], easter: [3], halloween: [9] };
const REGIONS = {
  EU: ['Europe', 'europe european'], AS: ['Asia', 'asia asian'], AF: ['Africa', 'africa african'],
  NA: ['North America', ''], SA: ['South America', ''], OC: ['Oceania', 'oceania polynesia'],
  CB: ['the Caribbean', 'caribbean', 'DO JM CU CW AW BQ MQ PR GP'], CA: ['Central America', '', 'CR GT NI PA'],
  SE: ['Southeast Asia', '', 'TH ID VN MY LA PH KH SG'], ME: ['the Middle East', '', 'TR AE OM IL QA JO SA EG'],
  ND: ['the Nordics', 'scandinavia scandinavian nordic nordics', 'DK SE NO FI IS'], BK: ['the Balkans', 'balkans balkan', 'HR AL ME MK RS BA BG RO SI GR'],
  MD: ['the Mediterranean', 'mediterranean med', p => p.sea && p.la > 30 && p.la < 46 && p.lo > -5.5 && p.lo < 36.5 && p.cc !== 'BG'],
};
const inRegion = (p, k) => { const t = REGIONS[k][2]; return !t ? p.k === k : typeof t === 'function' ? t(p) : t.split(' ').includes(p.cc); };
const REGION_PHRASES = { 'north america': 'NA', 'central america': 'CA', 'south america': 'SA', 'latin america': 'SA', 'south pacific': 'OC', 'southeast asia': 'SE', 'south east asia': 'SE', 'middle east': 'ME' };
const ALIAS = { usa: 'US', america: 'US', uk: 'GB', britain: 'GB', england: 'GB', turkey: 'TR', holland: 'NL', korea: 'KR', uae: 'AE', 'the states': 'US', italian: 'IT', greek: 'GR', spanish: 'ES', french: 'FR', japanese: 'JP', mexican: 'MX', thai: 'TH', portuguese: 'PT', croatian: 'HR', turkish: 'TR', indian: 'IN' };
const NEG = /^(no|not|without|avoid|avoiding|never|hate|skip|nothing|less|don't|dont|isn't|isnt|minus|except)$/;
const FILLER = new Set(('honeymoon anniversary solo female male traveler travelers parents parent easily should all one two three its end night road through safe safely similar people person friends friend wife husband partner girlfriend boyfriend girls guys boys mom dad under over about per total dollars usd head find recommend suggest suggestions ideas idea option options work remote remotely stay staying resort resorts hotel hotels towns new years year\'s eve water warmish thing stuff also still escape escaping getaways a an and the to of in on at for with my our we i me us it is are be some somewhere someplace something place places want wants wanted like love loves need needs looking would go going trip trips travel travelling traveling holiday vacation getaway break week weekend weeks weekends day days few lots lot plenty much many very really quite pretty nice good great best but or also just that this where which can could so as by from i\'d i\'m im id we\'re were you your please maybe around near close away flight flights fly flying hour hours outside out up do doing have having get getting bit little too more most amazing beautiful fun time long short next year month early late mid during visit see explore try ideally preferably lovely if possible easy friendly weather town village destination someone anything any there not no without avoid only then than prices price places spend days may march\'').split(' '));

const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'");
const LEX = new Map(), PHR = [];
const learn = (kind, key, words, phrases) => {
  for (const w of words.split(' ').filter(Boolean)) { if (!LEX.has(w)) LEX.set(w, []); LEX.get(w).push([kind, key]); }
  for (const p of phrases) PHR.push([norm(p), kind, key]);
};
for (const [k, w] of Object.entries(WISHES)) learn('wish', k, w.words, w.phrases);
for (const [k, w] of Object.entries(WEATHER)) learn('weather', k, w.words, w.phrases);
learn('dry', 'dry', DRY.words, DRY.phrases);
learn('rain', 'rain', 'rain rains rainy wet monsoon showers', []);
// Words that mean something else in these phrases: "hot springs" is not hot weather.
for (const p of ['hot spring', 'hot springs', 'hot tub', 'hot tubs', 'thermal baths']) PHR.push([p, 'unread', p]);
for (const p of ['hot chocolate', 'ice cream']) PHR.push([p, 'wish', 'food']);
for (const p of ['cold beer', 'cold beers', 'cold drinks']) PHR.push([p, 'wish', 'night']);
for (const [w, k] of [['city', 'city'], ['cities', 'city'], ['bars', 'night'], ['cafes', 'coffee'], ['museums', 'art'], ['art', 'art'], ['architecture', 'history'], ['music', 'music']]) PHR.push(['cool ' + w, 'wish', k]);
for (const w of ['places', 'place', 'stuff', 'things', 'neighborhoods', 'neighbourhoods', 'shops', 'vibe', 'vibes', 'people', 'town', 'towns']) PHR.push(['cool ' + w, 'skip', '']);
MONTHS.forEach((m, i) => { if (m !== 'May' && m !== 'March') learn('month', [i], m.toLowerCase(), []); });
[['jan',0],['feb',1],['apr',3],['jun',5],['jul',6],['aug',7],['sept',8],['sep',8],['oct',9],['nov',10],['dec',11]].forEach(([w, i]) => learn('month', [i], w, []));
for (const m of ['may', 'march']) for (const lead of ['in ', 'this ', 'next ', 'late ', 'early ', 'mid ', 'during ']) PHR.push([lead + m, 'month', [m === 'may' ? 4 : 2]]);
for (const [w, m] of Object.entries(SEASON)) learn(m.length > 1 ? 'season' : 'month', m, w, []);
for (const [p, m] of [["valentine's day", [1]], ['valentines day', [1]], ['new years eve', [11]], ["new year's eve", [11]], ["new year's", [11, 0]], ['new years', [11, 0]], ['spring break', [2]], ['thanksgiving', [10]], ['4th of july', [6]], ['fourth of july', [6]], ['labor day', [8]], ['memorial day', [4]]]) PHR.push([p, 'month', m]);
for (const p of ['christmas market', 'christmas markets', 'xmas markets']) PHR.push([p, 'markets', '']);
learn('season', SEASON.summer, 'summers summertime', []); learn('season', SEASON.winter, 'winters wintertime', []);
for (const [k, [, w]] of Object.entries(REGIONS)) learn('region', k, w, []);
for (const [p, k] of Object.entries(REGION_PHRASES)) PHR.push([p, 'region', k]);
const COUNTRY = {};
for (const p of PLACES) {
  if (!COUNTRY[p.cc]) { COUNTRY[p.cc] = p.c; const n = norm(p.c); n.includes(' ') ? PHR.push([n, 'country', p.cc]) : learn('country', p.cc, n, []); }
}
for (const [w, cc] of Object.entries(ALIAS)) w.includes(' ') ? PHR.push([w, 'country', cc]) : learn('country', cc, w, []);
// Place names, except the ones that are also everyday words. "City" is optional, as in New York.
const PLAIN = new Set(['side', 'sal', 'split', 'nice', 'bari', 'kos', 'fes', 'hue', 'jackson', 'albany', 'golem']);
PLACES.forEach((p, i) => { const n = norm(p.n).split(',')[0]; for (const w of new Set([n, n.replace(/ city$| south$/, '')])) if (!PLAIN.has(w) && w !== norm(p.c)) w.includes(' ') || w.includes('-') ? PHR.push([w, 'place', i]) : learn('place', i, w, []); });
for (const [w, n] of [['nyc', 'New York City'], ['la', 'Los Angeles'], ['sf', 'San Francisco'], ['mallorca', 'Palma de Mallorca'], ['majorca', 'Palma de Mallorca'], ['crete', 'Heraklion'], ['tenerife', 'Tenerife South'], ['maldives', 'Malé, Maldives'], ['saigon', 'Ho Chi Minh City'], ['penang', 'George Town, Penang'], ['alaska', 'Anchorage'], ['hawaii', 'Honolulu'], ['oahu', 'Honolulu'], ['florida', 'Miami'], ['florida', 'Orlando'], ['california', 'Los Angeles'], ['california', 'San Francisco'], ['california', 'San Diego'], ['texas', 'Austin'], ['texas', 'Houston'], ['texas', 'Dallas'], ['texas', 'San Antonio'], ['arizona', 'Phoenix'], ['arizona', 'Tucson'], ['sicily', 'Palermo'], ['sicily', 'Catania'], ['sardinia', 'Olbia'], ['corsica', 'Ajaccio'], ['tuscany', 'Florence'], ['canaries', 'Tenerife South'], ['canaries', 'Gran Canaria'], ['canaries', 'Lanzarote'], ['canaries', 'Fuerteventura'], ['canaries', 'La Palma'], ['azores', 'Ponta Delgada'], ['madeira', 'Funchal'], ['algarve', 'Faro'], ['scotland', 'Edinburgh'], ['andalusia', 'Seville'], ['andalusia', 'Granada'], ['andalusia', 'Málaga'], ['bavaria', 'Munich'], ['quebec', 'Montréal'], ['tahiti', 'Bora Bora'], ['seychelles', 'Mahé'], ['cancun', 'Cancún']]) if (w !== 'la') learn('place', PLACES.findIndex(p => p.n === n), w, []);
for (const n of ['Tenerife South', 'Gran Canaria', 'Lanzarote', 'Fuerteventura', 'La Palma']) PHR.push(['canary islands', 'place', PLACES.findIndex(p => p.n === n)]);
PHR.sort((a, b) => b[0].length - a[0].length);

// One typo away from a word we know (only for words of 5+ letters).
const NOT_TYPOS = new Set('trees caves driving inland rains smell crafts'.split(' '));
function near(w) {
  if (w.length < 5 || NOT_TYPOS.has(w)) return null;
  for (const k of LEX.keys()) {
    if (Math.abs(k.length - w.length) > 1 || k.length < 5 || k[0] !== w[0]) continue;
    let i = 0; while (i < k.length && k[i] === w[i]) i++;
    const a = k.slice(i), b = w.slice(i);
    if (a.slice(1) === b.slice(1) || a.slice(1) === b || a === b.slice(1) || (a[0] === b[1] && a[1] === b[0] && a.slice(2) === b.slice(2))) return k;
  }
  return null;
}

function readMood(text) {
  const r = { wishes: {}, weather: null, dry: false, months: [], regions: [], countries: [], places: [], near: [], from: null, fly: 0, notRegions: [], notCountries: [], unread: [] };
  let seasons = [], add2 = null, likes = [];
  let s = ' ' + norm(text).replace(/[^a-z0-9'.,;!?\- ]/g, ' ').replace(/([.,;!?])/g, ' $1 ').replace(/\s+/g, ' ') + ' ';
  // "Escape the heat" asks for the opposite of heat, and "escape the winter" for warmth in winter.
  const FLEE = '(?:escap(?:e|ing)|avoid(?:ing)?|flee(?:ing)?|beat(?:ing)?|get(?:ting)? away from|away from|hid(?:e|ing) from)(?: from)?(?: the| this| all| my)*';
  s = s.replace(new RegExp(` ${FLEE}((?: (?:summer|winter|spring|autumn|fall|january|february|june|july|august|december|city|crazy|awful))*)(?: (?:hot|cold))? (heat|humidity|cold|cold weather|snow|rain|crowds) `, 'g'), (_, w, x) => `${w} ${{ heat: 'not hot', humidity: 'not hot', rain: 'no rain', crowds: 'no crowds' }[x] || 'warm'} `)
    .replace(new RegExp(` ${FLEE} winter `, 'g'), ' warm winter ').replace(new RegExp(` ${FLEE} summer `, 'g'), ' not hot summer ').replace(/ +/g, ' ');
  s = s.replace(/ (?:far )?(?:away|escape|escaping|out) (?:from |of )?(?:the )?(?:big |busy )?(?:city|cities) /g, ' not big city ');
  s = s.replace(/ winter sun(shine)? /g, ' warm winter ');
  const hits = [];
  for (const [p, kind, key] of PHR) {
    let i;
    while ((i = s.indexOf(' ' + p + ' ')) >= 0) { s = s.slice(0, i) + ` @${hits.length} ` + s.slice(i + p.length + 2); hits.push([kind, key]); }
  }
  // "Under 5 hours" and "short flight" set how far to fly.
  const hrs = s.match(/ (?:no flights? (?:over|longer than|more than)|no more than|no longer than|not over|not more than|under|within|max|maximum|up to|less than|below) (\d{1,2}) ?-?(?:h|hr|hrs|hour|hours)(?: flights?)? /);
  if (hrs) { r.fly = +hrs[1]; s = s.replace(hrs[0], ' '); } else if (/ (short|quick) (flight|flights|hop) | short-haul | short haul /.test(s)) r.fly = 4;
  s = s.replace(/ (short|quick) (flight|flights|hop) | short-haul | short haul | (non-?stop|direct) flights? /g, ' ');
  r.close = / (close|next) to /.test(s);
  // "75 degrees", "around 20c", "75 and sunny".
  const deg = s.match(/ (\d{2,3}) ?(?:degrees?|deg|f|c|fahrenheit|celsius|and sunny|and dry)(?: (?:f|c|fahrenheit|celsius))? /);
  if (deg) { const c = / (c|celsius) $/.test(deg[0]) || +deg[1] < 41 ? +deg[1] : (deg[1] - 32) / 1.8; add2 = c >= 29 ? 'hot' : c >= 22 ? 'warm' : c >= 15 ? 'mild' : c >= 7 ? 'cool' : 'cold'; s = s.replace(deg[0], ' '); }
  let neg = 0, last = false, hate = false, before = '', before2 = '';
  const add = (kind, key, no) => {
    if (kind === 'wish') { if (!(key in r.wishes) || no) r.wishes[key] = no ? -1 : 1; }
    else if (kind === 'weather') { if (!no) { if ((key === 'nothot' && r.weather === 'notcold') || (key === 'notcold' && r.weather === 'nothot')) r.weather = 'mild'; else if (!(key === 'cold' && r.weather === 'snowy') && !(/^not/.test(key) && r.weather)) r.weather = key; } else if (/^(cold|snowy|cool)$/.test(key)) r.weather = r.weather === 'nothot' ? 'mild' : r.weather || 'notcold'; else r.weather = r.weather === 'notcold' ? 'mild' : r.weather || 'nothot'; }
    else if (kind === 'unread') r.unread.push(key);
    else if (kind === 'markets') { r.months.push(11); r.regions.push('EU'); r.weather = 'cold'; r.wishes.history = 1; }
    else if (kind === 'skip') return;
    else if (kind === 'season') { if (!no || neg < 3) seasons.push(key); }
    else if (kind === 'dry') r.dry = !no;
    else if (kind === 'rain') { if (no) r.dry = true; else r.unread.push('rain'); }
    else if (kind === 'place' && before === 'from') { r.from = PLACES[key].n; }
    else if (kind === 'place' && /^(like|similar|resembles)$/.test(before === 'to' ? before2 : before)) likes.push(key);
    else if (kind === 'place' && /^(near|around|outside|to)$/.test(before)) { if (before !== 'to' || r.close) r.near.push(key); else r.places.push(key); }
    else if (/^(country|region)$/.test(kind) && before === 'from') return;
    else if (kind === 'place') { if (!no && !r.places.includes(key)) r.places.push(key); }
    else if (kind === 'month') { if (!no || neg < 3) r.months.push(...key); }
    else r[(no ? 'not' : '') + (kind === 'region' ? (no ? 'Regions' : 'regions') : (no ? 'Countries' : 'countries'))].push(key);
  };
  let prev = '';
  for (let w of s.trim().split(' ')) {
    if (!/^(the|a|an)$/.test(w)) { before2 = before; before = prev; prev = w; } else before = prev;
    if (/^[.;!?]$/.test(w) || /^(but|and|with|&|just|only|instead|love|want|like)$/.test(w)) { neg = w === 'and' && last && hate ? 4 : 0; continue; }
    if (w === ',') { neg = 0; continue; }
    if (/^(or|nor)$/.test(w) && last) { neg = 4; continue; }
    if (NEG.test(w)) { neg = 4; hate = /^(hate|avoid|avoiding)$/.test(w); continue; }
    if (w[0] === '@') { const [k, v] = hits[+w.slice(1)]; add(k, v, neg > 0); if (!/^(season|month)$/.test(k)) { last = neg > 0; neg = 0; } continue; }
    w = w.replace(/^[-']+|[-']+$/g, '').replace(/'s$/, '');
    if (!w) continue;
    let h = LEX.get(w);
    if (!h && w.includes('-')) h = w.split('-').flatMap(q => LEX.get(q) || []);
    if ((!h || !h.length) && !FILLER.has(w)) { const n = near(w); h = n && LEX.get(n); }
    if (h && h.length) { for (const [k, v] of h) add(k, v, neg > 0); last = neg > 0; neg = 0; }
    else { if (!FILLER.has(w) && !/^\d/.test(w)) r.unread.push(w); if (neg) neg--; }
  }
  if (add2) r.weather = add2;
  // "not quiet" means lively, "not a big city" means calmer, and so on.
  for (const [a, b] of [['cheap', 'lux']]) if (r.wishes[a] === -1) { delete r.wishes[a]; r.wishes[b] = 1; } else if (r.wishes[b] === -1) { delete r.wishes[b]; r.wishes[a] = 1; }
  if (/ or (somewhere |something )?similar /.test(s)) { likes.push(...r.places); r.places = []; r.countries = []; r.like = likes; }
  if (likes.length) {
    r.like = likes; const p = PLACES[likes[0]];
    for (const k of ['beach', 'ski', 'mountains', 'wine', 'night', 'history', 'food', 'art', 'nature', 'quiet'].filter(k => !(k in r.wishes) && base(p, k) >= .75).sort((a, b) => base(p, b) - base(p, a)).slice(0, 3)) r.wishes[k] = 1;
  }
  // A named month beats a season. In southern countries the seasons are turned around.
  if (!r.months.length) {
    const south = r.countries.length && PLACES.filter(p => r.countries.includes(p.cc)).every(p => p.la < 0);
    r.months = seasons.flat().map(m => south ? (m + 6) % 12 : m);
  }
  r.months = [...new Set(r.months)].sort((a, b) => a - b);
  return r;
}

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const COMFY = [18, 29];
const WET = p => p.rd.reduce((a, b) => a + b, 0);
// What "cold" means depends on when: 15°C is cold for July, but not for January.
function weatherRange(q) {
  if (q.weather === 'cold') { const n = q.months.filter(m => m >= 4 && m <= 8).length; return [-25, q.months.length && n > q.months.length / 2 ? 15 : 5]; }
  return q.weather ? WEATHER[q.weather].range : q.wishes.ski === 1 ? [-25, 5] : q.wishes.beach === 1 ? [24, 33] : COMFY;
}
function tempFit(p, m, [a, b], fall) { const t = p.hi[m]; return clamp(1 - Math.max(a - t, t - b, 0) / fall); }
const drySoft = (p, m) => clamp(1 - (p.rd[m] - 3) / 14), dryHard = (p, m) => clamp(1 - (p.rd[m] - 3) / 9);
function monthFit(p, m, q) {
  if (q.wishes.aurora === 1 && !q.weather && !q.dry) return 1; // people go for the dark, not the warmth
  const range = weatherRange(q), cold = range[0] < 0, temp = q.weather || !q.dry ? tempFit(p, m, range, q.weather ? 5 : 9) : 1;
  return temp * (q.dry ? dryHard(p, m) : cold ? 1 : .55 + .45 * drySoft(p, m));
}
// Things that only work at some times of year, from 0 to 1.
const TIMES = {
  beach: (p, m) => clamp((p.hi[m] - 16) / 8),
  ski: (p, m) => { const w = p.la < 0 ? (m + 6) % 12 : m; return [11, 0, 1, 2].includes(w) ? 1 : w === 10 || w === 3 ? .5 : 0; },
  aurora: (p, m) => m <= 2 || m >= 8 ? 1 : m === 3 || m === 7 ? .4 : 0,
};
const yearly = q => Object.keys(TIMES).filter(k => q.wishes[k] === 1);
const monthAll = (p, m, q) => yearly(q).reduce((v, k) => v * TIMES[k](p, m), monthFit(p, m, q));
function bestMonths(p, q) {
  const f = MONTHS.map((_, m) => monthAll(p, m, q)), top = Math.max(...f);
  return f.map((v, m) => v >= Math.max(q.weather || q.dry || yearly(q).length ? .3 : .6, top - .12) ? m : -1).filter(m => m >= 0);
}

// Ranks alone flatter places that have only a little of something: one dry slope is not a ski trip.
const ENOUGH = {
  beach: p => p.sea ? p.raw.beach / 6 : .5, watersport: p => p.sea ? 1 : .25, ski: p => p.raw.ski / 40,
  mountains: p => (p.raw.peak - 200) / 1000, wine: p => p.raw.wine / 25, lux: p => p.raw.lodge / 150,
};
// Map counts depend on how thoroughly volunteers have mapped a place: Lagos looks quiet and Fes looks short of history.
// These lists correct the clear cases. They were written by hand from general knowledge.
const known = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, new Set(v.split('|'))]));
const KNOWN = known({
  history: 'Fes|Samarkand|Luxor|Sarajevo|Heraklion|Luang Prabang|Coimbra|Kyoto|Siem Reap|Zanzibar|Rhodes|Dubrovnik|Split|Kotor|Athens|Rome|Cairo|Istanbul|Cusco|Cartagena|Granada|Antigua Guatemala|Marrakech|Toledo|Seville|Florence|Malta|Jaipur|Kathmandu|Beijing|Boston|Philadelphia|Charleston|Huế|Kraków|Prague|Tallinn|Riga|Vilnius|Edinburgh|Bruges|Ohrid|Palermo|Naples|Chania|Cappadocia|Verona|Bologna|Salzburg|Dresden|Paphos|Kuşadası|Side|Tbilisi|Delhi|Lyon|Vienna|Rovinj|Poreč|Corfu|Amalfi|Dublin',
  watersport: 'Bali|Phuket|Playa del Carmen|Cancún|Tenerife South|Fuerteventura|Lanzarote|Hurghada|Sharm el-Sheikh|Marsa Alam|Honolulu|Cape Town|Sydney|Bonaire|Curaçao|Aruba|Malé, Maldives|Mauritius|Zanzibar|Koh Samui|Krabi|Khao Lak|Bora Bora|Cebu City|Agadir|Faro|Malta|San Diego|Kos|Brisbane|Punta Cana|Varadero|Montego Bay|Sal|Mahé|Mombasa|Fort-de-France|Pointe-à-Pitre|Saint-Denis|Muscat|Lisbon|Dakar|Auckland|Gran Canaria|Ponta Delgada|Split',
  beach: 'Punta Cana|Montego Bay|Sal|Zanzibar|Khao Lak|Rio de Janeiro|Los Angeles|Gambia coast|Miami|Varadero|Cancún|Djerba|Agadir',
  wine: 'Cape Town|Florence|Verona|Porto|Bologna|Santiago|Lisbon|Santorini|Lyon|Portland|San Francisco|Lake Garda|Tbilisi|Melbourne|Canberra|Poreč|Rovinj|Toledo|Geneva|Ljubljana|Paphos|Heraklion|Coimbra|Vienna|Bratislava|Catania|Bilbao|Barcelona',
  mountains: 'Calgary|Kathmandu|Thimphu|Cape Town|Reykjavik|Cusco|La Paz|Jackson|Bozeman|Salt Lake City|Denver|Geneva|Bled|Funchal|La Palma|Quito|Bogotá|Bergen|Chiang Mai|Akureyri|Luang Prabang|Saint-Denis|Marrakech',
  nature: 'Bergen|Reykjavik|Akureyri|Cape Town|Bozeman|Jackson|Anchorage|Calgary|Krabi|Khao Lak|Mahé|Luang Prabang|San José|Thimphu|Kathmandu|Bled|La Palma|Funchal|Ponta Delgada|Windhoek|Galway|Cusco|Chiang Mai|Kigali|Honolulu|Auckland|Wellington|Ljubljana|Saint-Denis|Mauritius|Bali|Levi|Ruka|Quito|Dalyan|Edinburgh|Trondheim',
  night: 'Ibiza|Mykonos|Cancún|Miami|Las Vegas|Berlin|Bangkok|Phuket|Bali|Buenos Aires|Rio de Janeiro|Belgrade|Prague|Budapest|Sunny Beach|Lisbon|Barcelona|Pattaya|Cartagena|Koh Samui|Nashville|Austin|Tel Aviv|Lagos|Playa del Carmen|Amsterdam|Kraków',
  food: 'Lima|Palermo|Naples|Bologna|Istanbul|Marrakech|Huế|Mumbai|Delhi|Beijing|Chengdu|Shanghai|Chiang Mai|George Town, Penang|Tbilisi|Bilbao|Heraklion|Cape Town|Athens|Florence|Verona|Catania|Lyon|Porto|Buenos Aires|Hanoi|Da Nang|Hong Kong',
  art: 'Florence|Cairo|Athens|Paris|New York City|London|Madrid|Rome|Amsterdam|Berlin|Vienna|Venice|Bilbao|Mexico City',
  family: 'Orlando|Cancún|Lake Garda|Lanzarote|Menorca|Tenerife South|Gran Canaria|Fuerteventura|Heraklion|Rhodes|Corfu|Antalya|Side|Punta Cana|San Diego|Copenhagen|Honolulu|Faro|Palma de Mallorca|Zell am See',
  carfree: 'Venice|Dubrovnik|Bruges|Florence|Rovinj|Split|Toledo|Salzburg|Fes|Verona|Edinburgh|Utrecht|Granada',
  quiet: 'Galway|Akureyri|La Palma|Menorca|Karpathos|Lesbos|Samos|Luang Prabang|Thimphu|Bled|Ohrid|Ponta Delgada|Coimbra|Dalyan|Lefkada|Djerba|Levi|Ruka|Bora Bora',
  lux: 'Malé, Maldives|Bora Bora|Mahé|Cancún|Mauritius|Marrakech|Bali|Punta Cana|Phuket|Dubai|Monaco|Santorini|Mykonos|Paris|Abu Dhabi|Doha|Amalfi|Koh Samui|Hong Kong|Istanbul|Bodrum|Stresa, Lake Maggiore|Bangkok|Cape Town|Playa del Carmen|Los Angeles',
}), NOT_KNOWN = known({
  history: 'Houston|Austin|Atlanta|Phoenix|Dallas|Denver|Portland|Seattle|Miami|Los Angeles|Sunny Beach|Pattaya|Taichung|Nagoya|Brasília|Islamabad|Kuala Lumpur|Toronto|Chicago|Las Vegas|Düsseldorf|Caracas|San Diego|San Francisco|Brisbane|Calgary|Cebu City|Ibiza|Melbourne|Sydney|Gran Canaria|Hong Kong|Singapore|Rio de Janeiro|Ostend',
  watersport: 'Rome|Tokyo|Taipei|New York City|Bangkok|Buenos Aires|Istanbul|Venice|Amsterdam|Copenhagen|Stockholm|Osaka|Nagoya|Jakarta|Bruges|Taichung|Manila|Hong Kong|Singapore|Riga|Tallinn|Dublin|Helsinki|Gothenburg|Boston|Bari|Naples|Pattaya|Tel Aviv',
  beach: 'Amsterdam|Bruges|Rome|Osaka|Tokyo|Reykjavik|Akureyri|Anchorage|Bergen|Trondheim|Oslo|Stockholm|Helsinki|Seattle|Taipei|Jakarta|Manila|Sapporo|Buenos Aires|Casablanca|Conakry',
  wine: 'Tokyo|London|New York City|Paris|Brussels|Düsseldorf|Berlin|Hamburg|Antwerp|Munich|Lille|Utrecht|Amsterdam|Bruges|Copenhagen|Chicago|Miami|Phoenix|Houston|Dallas|Osaka|Nagoya|Taichung|Taipei|Kuala Lumpur|Hanoi|Ho Chi Minh City|Seoul|Istanbul|Boston|Atlanta|Nashville|Ostend|Philadelphia|Asunción|Algiers|Orlando|Bogotá|Kraków|Montréal|Ottawa|Mexico City|Guadalajara|Lima|Monaco|Bucharest|Denver|Bangkok|Las Vegas',
  mountains: 'Rome|Vienna|Osaka|Kuala Lumpur|Manila|Rimini|Johannesburg|Valencia|Toledo|Kos|Samarkand|Lilongwe|Yaoundé|Harare|Marsa Alam|Algiers|Lima|Kuşadası|Larnaca|Zagreb|Bologna|Naples|Monaco|San Diego|Bodrum',
  nature: 'Monaco|London|Paris|New York City|Brussels|Antwerp|Amsterdam|Utrecht|Bruges|Lille|Berlin|Milan|Cologne|Düsseldorf|Philadelphia|Chicago|Rome|Istanbul|Florence|Bologna|Tokyo|Beijing|Mexico City|Ostend|Singapore|Madrid|Lyon|Athens|Kraków|Caracas|San Antonio|Copenhagen|Budapest|Prague|Johannesburg|Boston|Riga|Vilnius|Larnaca|Sunny Beach|Rimini|Guadalajara|Brasília|Panama City',
  night: 'Salt Lake City|Riyadh|Kathmandu|Ottawa|Doha|Canberra',
  food: 'Riyadh|Brasília|Charlotte|Albany',
  family: 'Delhi|Mumbai|Johannesburg|Jakarta|Manila|Las Vegas|Ho Chi Minh City|Colombo|Pattaya|Monaco',
  carfree: 'Los Angeles|Houston|Dallas|Phoenix|Atlanta|Orlando|Charlotte|Nashville|Austin|Denver|San Diego|Miami|Jakarta|Riyadh|Salt Lake City|Las Vegas|Manila|Caracas|Johannesburg|Calgary|Doha|Delhi|Mumbai|Cape Town|Ankara|Cairo|San José|Auckland|Brasília|Honolulu',
  quiet: 'Venice|Dubrovnik|Santorini|Mykonos|Amalfi|Ibiza|Phuket|Punta Cana|Pattaya|Siem Reap|Cancún|Playa del Carmen|Sunny Beach|Marrakech|Fes|Split|Monaco|Tenerife South|Bali|Mombasa|Marmaris|Rimini|Montego Bay|Cartagena|Paramaribo|Colombo',
  tropical: 'Kigali',
  lux: 'Albany|Springfield|San Antonio|Ruka|Levi|Tucson|Manchester|Rimini|Samos|Coimbra|Karpathos|Lefkada|Zakynthos|Ostend|Charlotte|Toledo|Anchorage|Bari|Faro|Trondheim|Galway|Gothenburg|Philadelphia|Houston|Dallas|Lille|Catania',
});
// City size: 0 at 150,000 people, 1 at two million.
const size = p => clamp(Math.log(Math.max(p.pop, 1) / 150) / Math.log(2000 / 150));
// How well a place does on one wish, before the time of year.
function base(p, k) {
  const v = rank(p, k);
  return KNOWN[k]?.has(p.n) ? Math.max(v, .95) : NOT_KNOWN[k]?.has(p.n) ? Math.min(v, .4) : v;
}
function rank(p, k) {
  if (k === 'city') return size(p) * (.6 + .4 * p.t.city);
  if (k === 'quiet') return p.t.quiet ** .75 * (1 - .8 * size(p));
  if (k === 'desert') return DESERT.has(p.n) ? 1 : 0;
  if (k === 'tropical') return clamp((Math.min(...p.low) - 12) / 8) * clamp(WET(p) / 90);
  if (k === 'aurora') return clamp((p.la - 58) / 8);
  if (k === 'island') return ISLAND.has(p.n) ? 1 : 0;
  if (k === 'safari') return SAFARI.has(p.n) ? 1 : 0;
  if (k === 'cheap' && !p.pl) return .25; // no price figure, so do not claim it is cheap
  return p.t[k] ** .75 * (ENOUGH[k] ? clamp(ENOUGH[k](p)) : 1); // softened, so a very good place is not marked down for not being the world's best
}
// Below this a place does not really have what was asked for.
// How well a place must do to count as a fit. Most wishes are ranks against the other places, so .55 means better than about half of them.
const PASS = { cheap: .5, climate: .5 }; for (const k of 'food coffee night music history art family beach watersport nature mountains wine sport carfree quiet city lux'.split(' ')) PASS[k] = .55;
const passes = x => x.soft || x.v >= (PASS[x.k] || .3);

// Scores one place from 0 to 1 for the given months. The weakest wish counts extra,
// so a place that misses one thing you asked for cannot hide behind the others.
function scoreIn(p, q, months) {
  const parts = [], over = f => months.reduce((a, m) => a + f(m), 0) / months.length;
  for (const [k, dir] of Object.entries(q.wishes)) {
    const v = dir === 1 ? base(p, k) * (TIMES[k] ? over(m => TIMES[k](p, m)) : 1) : 1 - base(p, k);
    parts.push({ k, dir, v, w: 1 });
  }
  const asked = q.weather || q.dry;
  if (asked || q.months.length || q.wishes.ski === 1) parts.push({ k: 'climate', dir: 1, soft: !asked, w: asked ? 1 : .8, v: over(m => monthFit(p, m, q)) });
  // Only a country or region was given: lead with the places that have the most going on.
  if (!parts.length) return { s: q.places.length || q.countries.length || q.regions.length ? ['history', 'food', 'art', 'nature', 'beach'].reduce((a, k) => a + p.t[k], 0) / 10 : 0, parts, miss: [] };
  const W = parts.reduce((a, x) => a + x.w, 0), mean = parts.reduce((a, x) => a + x.v * x.w, 0) / W;
  const tie = MONTHS.filter((_, m) => (!q.months.length || months.includes(m)) && monthAll(p, m, q) > .8).length / (q.months.length || 12);
  return { s: .65 * mean + .35 * Math.min(...parts.map(x => x.v)) + .02 * tie, parts, miss: parts.filter(x => !passes(x)) };
}
// Without a month, a place is judged on its best one, and everything has to work in that same month.
function score(p, q) {
  if (q.months.length) return scoreIn(p, q, q.months);
  if (!q.weather && !q.dry && !yearly(q).length) return scoreIn(p, q, [0]);
  return MONTHS.map((_, m) => scoreIn(p, q, [m])).reduce((a, b) => b.miss.length < a.miss.length || (b.miss.length === a.miss.length && b.s > a.s) ? b : a);
}
const dist = (a, b) => { const r = Math.PI / 180, h = Math.sin((b.la - a.la) * r / 2) ** 2 + Math.cos(a.la * r) * Math.cos(b.la * r) * Math.sin((b.lo - a.lo) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };

// Rough time in the air for a direct flight: 800 km an hour, plus takeoff and landing.
const flight = (from, p) => dist(from, p) / 800 + .6;
const NEAR_KM = 600;
// Every place that fits, best first. "fits" counts the ones that meet everything asked for;
// when fewer than three do, near misses follow, each with what it lacks in "miss".
function match(q) {
  const all = PLACES.filter((p, i) => {
    if (q.home && q.fly && flight(q.home, p) > q.fly) return false;
    if (q.home && dist(q.home, p) < 60 && !q.places.includes(i)) return false;
    if (q.like && q.like.includes(i)) return false;
    if (q.places.length) return q.places.includes(i);
    if (q.near.length && !q.near.some(n => n !== i && dist(PLACES[n], p) < NEAR_KM)) return false;
    if (q.hide3 && p.adv === 3 && !q.countries.includes(p.cc)) return false;
    if (q.notRegions.some(k => inRegion(p, k)) || q.notCountries.includes(p.cc)) return false;
    if (q.regions.length || q.countries.length) return q.regions.some(k => inRegion(p, k)) || q.countries.includes(p.cc);
    return true;
  }).map(p => ({ p, ...score(p, q) })).sort((a, b) => a.miss.length - b.miss.length || b.s - a.s);
  const full = all.filter(m => !m.miss.length && (m.s || q.places.length));
  const list = q.places.length ? all : full.length >= 3 ? full
    : [...full, ...all.filter(m => m.miss.length && m.miss.length < m.parts.filter(x => !x.soft).length && !m.miss.some(x => x.k === 'climate' && !x.v)).slice(0, 4 - full.length)];
  // Keep the first six varied: skip near neighbours, and more than two per country.
  const first = [], rest = [], per = {};
  for (const m of list) {
    const crowd = !q.places.length && (first.some(o => dist(o.p, m.p) < 90) || (!q.countries.length && (per[m.p.cc] || 0) >= 2));
    if (first.length < 6 && !crowd) { first.push(m); per[m.p.cc] = (per[m.p.cc] || 0) + 1; } else rest.push(m);
  }
  const out = [...first, ...rest]; out.fits = full.length;
  return out;
}
if (typeof module !== 'undefined') module.exports = { readMood, match, bestMonths, WISHES };
