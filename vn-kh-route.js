/* ------------------------------------------------------------------
   VIETNAM → CAMBODIA ROUTE (March 1–30, 2027)
   All the content for vietnam-cambodia.html lives here.

   STOPS      numbered overnight stops (the pins)
   WAYPOINTS  places the route line passes through but you don't sleep
   LEGS       each line on the map, in travel order
              mode: scooter | bus | train | flight | boat
   DAYS       the day-by-day timeline
              stop:  the pin this day belongs to
              legs:  the lines travelled that day (highlighted on click)
              extra: travel that isn't a line on the map (flying in/out, day trips)
              overnight: you sleep on the bus/train that night
   HIGHLIGHTS the starred days
------------------------------------------------------------------- */

const ROUTE_COUNTRIES = {
  vn: { name: 'Vietnam',  flag: '🇻🇳', color: '#e84393' },
  kh: { name: 'Cambodia', flag: '🇰🇭', color: '#7c5cff' },
};

const STOPS = [
  { n: 1,  name: 'Hanoi',             country: 'vn', lat: 21.03, lng: 105.85 },
  { n: 2,  name: 'Ha Giang',          country: 'vn', lat: 22.82, lng: 104.98 },
  { n: 3,  name: 'Yen Minh',          country: 'vn', lat: 23.12, lng: 105.14 },
  { n: 4,  name: 'Dong Van',          country: 'vn', lat: 23.28, lng: 105.36 },
  { n: 5,  name: 'Du Gia',            country: 'vn', lat: 22.92, lng: 105.20 },
  { n: 6,  name: 'Ninh Binh / Tam Coc', country: 'vn', lat: 20.22, lng: 105.93 },
  { n: 7,  name: 'Phong Nha',         country: 'vn', lat: 17.59, lng: 106.28 },
  { n: 8,  name: 'Hue',               country: 'vn', lat: 16.46, lng: 107.59 },
  { n: 9,  name: 'Hoi An',            country: 'vn', lat: 15.88, lng: 108.33 },
  { n: 10, name: 'Da Lat',            country: 'vn', lat: 11.94, lng: 108.46 },
  { n: 11, name: 'Ho Chi Minh City',  country: 'vn', lat: 10.78, lng: 106.70 },
  { n: 12, name: 'Can Tho',           country: 'vn', lat: 10.03, lng: 105.78 },
  { n: 13, name: 'Chau Doc',          country: 'vn', lat: 10.70, lng: 105.12 },
  { n: 14, name: 'Phnom Penh',        country: 'kh', lat: 11.56, lng: 104.92 },
  { n: 15, name: 'Kampot',            country: 'kh', lat: 10.61, lng: 104.18 },
  { n: 16, name: 'Koh Rong',          country: 'kh', lat: 10.72, lng: 103.24 },
  { n: 17, name: 'Siem Reap',         country: 'kh', lat: 13.36, lng: 103.86 },
];

const WAYPOINTS = {
  snv: { name: 'Sihanoukville', lat: 10.63, lng: 103.52 },
};

const LEGS = [
  { id: 'l1',  from: 1,  to: 2,  mode: 'bus',     day: 2,  label: 'Night sleeper bus to Ha Giang' },
  { id: 'l2',  from: 2,  to: 3,  mode: 'scooter', day: 4,  label: 'Loop day 1: Ha Giang → Yen Minh' },
  { id: 'l3',  from: 3,  to: 4,  mode: 'scooter', day: 5,  label: 'Loop day 2: Yen Minh → Dong Van' },
  { id: 'l4',  from: 4,  to: 5,  mode: 'scooter', day: 6,  label: 'Loop day 3: Dong Van → Du Gia' },
  { id: 'l5',  from: 5,  to: 2,  mode: 'scooter', day: 7,  label: 'Loop day 4: Du Gia → Ha Giang' },
  { id: 'l6',  from: 2,  to: 6,  mode: 'bus',     day: 7,  label: 'Night sleeper bus to Ninh Binh' },
  { id: 'l7',  from: 6,  to: 7,  mode: 'train',   day: 9,  label: 'Night train to Dong Hoi' },
  { id: 'l8',  from: 7,  to: 8,  mode: 'bus',     day: 12, label: 'Bus to Hue' },
  { id: 'l9',  from: 8,  to: 9,  mode: 'scooter', day: 13, label: 'Hai Van Pass by scooter to Hoi An' },
  { id: 'l10', from: 9,  to: 10, mode: 'flight',  day: 16, label: 'Fly Da Nang → Da Lat' },
  // The plan says "fly/bus" for this one. Drawn as a bus until you decide; change mode to 'flight' if you fly.
  { id: 'l11', from: 10, to: 11, mode: 'bus',     day: 18, label: 'Fly or bus to Ho Chi Minh City' },
  { id: 'l12', from: 11, to: 12, mode: 'bus',     day: 20, label: 'Bus to Can Tho' },
  { id: 'l13', from: 12, to: 13, mode: 'bus',     day: 21, label: 'Bus to Chau Doc' },
  { id: 'l14', from: 13, to: 14, mode: 'boat',    day: 22, label: 'Mekong speedboat to Phnom Penh (border on the river)' },
  { id: 'l15', from: 14, to: 15, mode: 'bus',     day: 24, label: 'Bus to Kampot' },
  { id: 'l16', from: 15, to: 'snv', mode: 'bus',  day: 26, label: 'Bus to Sihanoukville' },
  { id: 'l17', from: 'snv', to: 16, mode: 'boat', day: 26, label: 'Ferry to Koh Rong' },
  { id: 'l18', from: 16, to: 'snv', mode: 'boat', day: 28, label: 'Ferry back to Sihanoukville' },
  { id: 'l19', from: 'snv', to: 17, mode: 'bus',  day: 28, label: 'Night bus Sihanoukville → Siem Reap' },
];

const DAYS = [
  { d: 1,  stop: 1,  text: 'Arrive, Old Quarter, street food tour by scooter', extra: [['flight', 'Fly in to Hanoi']] },
  { d: 2,  stop: 1,  text: 'Train Street, Hoan Kiem Lake, bia hơi', legs: ['l1'], overnight: true },
  { d: 3,  stop: 2,  text: 'Rest, pick up bikes, safety briefing' },
  { d: 4,  stop: 3,  title: 'Ha Giang Loop · day 1', text: "Heaven's Gate, Quan Ba twin mountains", legs: ['l2'] },
  { d: 5,  stop: 4,  title: 'Ha Giang Loop · day 2', text: "Lung Cu flag tower, Hmong King's palace", legs: ['l3'] },
  { d: 6,  stop: 5,  title: 'Ha Giang Loop · day 3', text: 'Ma Pi Leng Pass, Nho Que River boat, homestay night', legs: ['l4'] },
  { d: 7,  stop: 2,  title: 'Ha Giang Loop · day 4', text: 'Du Gia waterfall, ride back to Ha Giang', legs: ['l5', 'l6'], overnight: true },
  { d: 8,  stop: 6,  text: 'Tam Coc boat through the karsts, cycle the rice paddies' },
  { d: 9,  stop: 6,  text: 'Mua Cave sunrise, Trang An', legs: ['l7'], overnight: true },
  { d: 10, stop: 7,  text: 'Paradise Cave, scooter the national park' },
  { d: 11, stop: 7,  text: 'Dark Cave zipline, cave swim and mud bath' },
  { d: 12, stop: 8,  text: 'Imperial Citadel, bún bò Huế', legs: ['l8'] },
  { d: 13, stop: 9,  text: 'Hai Van Pass by scooter (bags sent ahead)', legs: ['l9'] },
  { d: 14, stop: 9,  text: 'Order tailored birthday outfits, An Bang Beach, lantern old town' },
  { d: 15, stop: 9,  text: 'Basket boats, final fittings, cao lầu' },
  { d: 16, stop: 10, text: 'Waterfalls by scooter, night market', legs: ['l10'] },
  { d: 17, stop: 10, text: 'Canyoning: abseiling, cliff jumps, natural slides' },
  { d: 18, stop: 11, text: 'Coffee farm in the morning, then on to Saigon', legs: ['l11'] },
  { d: 19, stop: 11, text: 'Cu Chi Tunnels, War Remnants Museum, Bui Vien Street at night' },
  { d: 20, stop: 12, text: 'Ben Thanh Market, then the riverside night market', legs: ['l12'] },
  { d: 21, stop: 13, text: 'Cai Rang floating market at dawn, Sam Mountain sunset', legs: ['l13'] },
  { d: 22, stop: 14, text: 'Mekong speedboat, crossing the border on the river', legs: ['l14'] },
  { d: 23, stop: 14, text: 'Tuol Sleng, Killing Fields, quiet rooftop dinner' },
  { d: 24, stop: 15, text: 'Sunset kayak on the river', legs: ['l15'] },
  { d: 25, stop: 15, text: 'Bokor Mountain, pepper farm, Kep crab market', extra: [['scooter', 'Scooter day trip']] },
  { d: 26, stop: 16, text: 'Beach bars', legs: ['l16', 'l17'] },
  { d: 27, stop: 16, text: 'Long Set Beach, jungle walk, bioluminescent plankton swim' },
  { d: 28, stop: 16, text: 'Ferry back to the mainland', legs: ['l18', 'l19'], overnight: true },
  { d: 29, stop: 17, text: 'Rest, sunset ATV ride through rice fields, Pub Street' },
  { d: 30, stop: 17, text: 'Angkor Wat sunrise, Ta Prohm, Bayon', extra: [['flight', 'Evening flight out']] },
];

const HIGHLIGHTS = [
  { name: 'Ha Giang Loop',          emoji: '🏍️', days: [4, 5, 6, 7] },
  { name: 'Da Lat canyoning',       emoji: '🧗', days: [17] },
  { name: 'Koh Rong plankton swim', emoji: '✨', days: [27] },
  { name: 'Angkor Wat sunrise',     emoji: '🛕', days: [30] },
];

const BOOK_EARLY = [
  { name: 'Vietnam e-visa', day: 1, note: 'Needed before you fly in. Apply on the official government site, not an agency.' },
  { name: 'Chau Doc → Phnom Penh speedboat', day: 22, note: 'Only one departure a day, so a sold-out boat moves the whole Cambodia leg.' },
  { name: 'Da Lat canyoning', day: 17, note: 'The highlight day. Book ahead so you get the date you want.' },
  { name: 'Siem Reap flight out', day: 30, note: 'Evening of Mar 30. The Thailand land border is closed, so this flight is the way out.' },
];

const BORDER_NOTE = `Cambodia visa on arrival at the river border: bring USD cash. The Cambodian e-visa isn't accepted at many land and river crossings, so don't rely on it here. The Thailand–Cambodia land border is closed, so fly out of Siem Reap.`;
