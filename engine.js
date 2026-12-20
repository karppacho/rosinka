(function () {
  'use strict';

  // Группа связывает растение с иллюстрацией в дневнике. Семена покупают
  // один раз за seedCost, price — цена продажи одного собранного цветка.
  const flowers = {
    daisy:     { name: 'Ромашки',      group: 1, seconds: 20,    coins: 1,  xp: 1,  price: 2,  seedCost: 0 },
    tulip:     { name: 'Тюльпаны',     group: 1, seconds: 40,    coins: 2,  xp: 2,  price: 3,  seedCost: 0 },
    lavender:  { name: 'Лаванда',      group: 1, seconds: 120,   coins: 4,  xp: 3,  price: 5,  seedCost: 75 },
    poppy:     { name: 'Маки',         group: 2, seconds: 60,    coins: 3,  xp: 3,  price: 4,  seedCost: 50 },
    violet:    { name: 'Фиалки',       group: 2, seconds: 300,   coins: 6,  xp: 4,  price: 8,  seedCost: 120 },
    sunflower: { name: 'Подсолнухи',   group: 2, seconds: 900,   coins: 10, xp: 7,  price: 13, seedCost: 210 },
    daffodil:  { name: 'Нарциссы',     group: 3, seconds: 90,    coins: 4,  xp: 3,  price: 6,  seedCost: 95 },
    rose:      { name: 'Розы',         group: 3, seconds: 600,   coins: 9,  xp: 6,  price: 11, seedCost: 250 },
    peony:     { name: 'Пионы',        group: 3, seconds: 3600,  coins: 18, xp: 10, price: 23, seedCost: 520 },
    iris:      { name: 'Ирисы',        group: 4, seconds: 120,   coins: 6,  xp: 4,  price: 7,  seedCost: 145 },
    lily:      { name: 'Лилии',        group: 4, seconds: 1800,  coins: 15, xp: 9,  price: 17, seedCost: 360 },
    hydrangea: { name: 'Гортензии',    group: 4, seconds: 7200,  coins: 24, xp: 13, price: 30, seedCost: 620 },
    marigold:  { name: 'Бархатцы',     group: 5, seconds: 120,   coins: 7,  xp: 5,  price: 8,  seedCost: 175 },
    cornflower:{ name: 'Васильки',     group: 5, seconds: 2400,  coins: 18, xp: 11, price: 21, seedCost: 430 },
    dahlia:    { name: 'Георгины',     group: 6, seconds: 180,   coins: 9,  xp: 6,  price: 11, seedCost: 300 },
    bell:      { name: 'Колокольчики', group: 6, seconds: 10800, coins: 34, xp: 17, price: 41, seedCost: 900 },
    orchid:    { name: 'Орхидеи',      group: 7, seconds: 240,   coins: 12, xp: 8,  price: 14, seedCost: 750 },
    moon:      { name: 'Лунный цветок',group: 7, seconds: 5400,  coins: 36, xp: 19, price: 44, seedCost: 1200 },
    // Семена с почты выдаются за пары открыток.
    cosmos:    { name: 'Космея',         round: 1, seconds: 60,  coins: 2, xp: 2, price: 4 },
    pansy:     { name: 'Анютины глазки', round: 3, seconds: 100, coins: 3, xp: 3, price: 5 },
    fuchsia:   { name: 'Фуксия',         round: 6, seconds: 160, coins: 5, xp: 4, price: 7 }
  };
  const trees = {
    apple:  { name: 'Яблоня', fruit: 'Яблоки', group: 1, seconds: 300,   coins: 10, xp: 6,  price: 15, level: 2, cost: 30 },
    cherry: { name: 'Вишня',  fruit: 'Вишни',  group: 2, seconds: 1800,  coins: 22, xp: 12, price: 32, level: 3, cost: 70 },
    pear:   { name: 'Груша',  fruit: 'Груши',  group: 4, seconds: 7200,  coins: 45, xp: 20, price: 60, level: 5, cost: 150 },
    plum:   { name: 'Слива',  fruit: 'Сливы',  group: 6, seconds: 14400, coins: 65, xp: 28, price: 85, level: 7, cost: 220 }
  };
  const treeLimit = 5;
  const isDry = tree => Boolean(tree && tree.picked >= treeLimit);
  const goods = { ...flowers, ...trees };
  const ids = Object.keys(flowers);
  const postFlowers = ids.filter(id => flowers[id].round);
  const gardenFlowers = ids.filter(id => !flowers[id].round);
  const shopSeeds = gardenFlowers.filter(id => flowers[id].seedCost)
    .sort((a, b) => flowers[a].seedCost - flowers[b].seedCost);
  const fruits = Object.keys(trees);
  const allIds = Object.keys(goods);
  const floorCosts = [0, 240, 1000, 2400, 4200];
  const welcomeDecor = 4;
  const decorCosts = [0, 12, 24, 40, 0];
  const potCount = 5;
  const freshMs = 24 * 60 * 60 * 1000;
  const recoveryMs = 60 * 1000;
  const bonuses = Array.from({ length: 20 }, (_, i) => ({
    coins: 20 + i * 10,
    gems: 4 + Math.floor((i + 1) / 3)
  }));

  const plantTask = (goal, coins) => ({ kind: 'plant', name: 'Посадите ' + goal + ' цветов', goal, coins, gems: 2, xp: 10 });
  const harvestTask = (goal, coins) => ({ kind: 'harvest', name: 'Соберите ' + goal + ' цветов', goal, coins, gems: 2, xp: 12 });
  const sellTask = (goal, coins) => ({ kind: 'sell', name: 'Продайте цветы или плоды (' + goal + ' шт.)', goal, coins, gems: 2, xp: 14 });
  const waterTask = (goal, coins) => ({ kind: 'water', name: 'Полейте ' + goal + ' растений', goal, coins, gems: 2, xp: 10 });
  const butterflyTask = (coins) => ({ kind: 'butterfly', name: 'Поймайте 3 бабочки', goal: 3, coins, gems: 2, xp: 12 });
  const orderTask = (goal, coins) => ({
    kind: 'order', name: goal === 1 ? 'Выполните заказ гостя' : 'Выполните ' + goal + ' заказа',
    goal, coins, gems: 3, xp: 16
  });
  const taskSets = [
    [plantTask(5, 25), harvestTask(7, 25), orderTask(1, 30)],
    [waterTask(10, 30), harvestTask(10, 35), sellTask(5, 40)],
    [plantTask(10, 35), butterflyTask(40), orderTask(2, 55)],
    [harvestTask(15, 45), waterTask(10, 45), orderTask(2, 60)],
    [plantTask(15, 50), sellTask(10, 55), butterflyTask(45)],
    [waterTask(15, 60), orderTask(3, 75), sellTask(10, 55)],
    [harvestTask(20, 70), butterflyTask(55), orderTask(3, 85)]
  ];

  const kindsPicked = (s, keys) => keys.filter(id => s.album.picked[id] > 0).length;
  const picked = (s, keys) => keys.reduce((n, id) => n + s.album.picked[id], 0);
  const decorated = s => s.floors.filter(room => room.owned.length > 1).length;
  const albumGoals = [
    { name: 'Соберите 6 видов цветов', icon: 'stock', goal: 6, coins: 50, gems: 4, xp: 15,
      read: s => kindsPicked(s, ids) },
    { name: 'Поймайте 5 бабочек', icon: 'butterfly', goal: 5, coins: 35, gems: 3, xp: 10,
      read: s => s.album.butterflies },
    { name: 'Украсьте этаж', icon: 'decor', goal: 1, coins: 30, gems: 2, xp: 10, read: decorated },
    { name: 'Постройте 5 этажей', icon: 'build', goal: 5, coins: 300, gems: 20, xp: 50,
      read: s => s.floors.length },
    { name: 'Выполните 5 заказов', icon: 'guests', goal: 5, coins: 60, gems: 4, xp: 25,
      read: s => s.album.orders },
    { name: 'Соберите 50 цветов', icon: 'album', goal: 50, coins: 60, gems: 5, xp: 35,
      read: s => picked(s, ids) },
    { name: 'Снимите первый плод', icon: 'crate', goal: 1, coins: 30, gems: 2, xp: 15,
      read: s => picked(s, fruits) },
    { name: 'Соберите все 4 вида плодов', icon: 'crate', goal: 4, coins: 200, gems: 8, xp: 60,
      read: s => kindsPicked(s, fruits) },
    { name: 'Выполните 25 заказов', icon: 'guests', goal: 25, coins: 180, gems: 9, xp: 75,
      read: s => s.album.orders },
    { name: 'Украсьте все 5 этажей', icon: 'decor', goal: 5, coins: 300, gems: 15, xp: 80, read: decorated },
    { name: 'Соберите 18 видов цветов из дневника', icon: 'stock', goal: gardenFlowers.length, coins: 500, gems: 30, xp: 100,
      read: s => kindsPicked(s, gardenFlowers) },
    { name: 'Соберите 500 цветов', icon: 'album', goal: 500, coins: 400, gems: 25, xp: 120,
      read: s => picked(s, ids) }
  ];

  // Каждая цель учитывает весь прогресс, включая действия до открытия главы.
  const chapterGoals = [
    { kind: 'order', name: 'Выполните 2 заказа гостей', goal: 2, coins: 60, gems: 4, xp: 25,
      read: s => s.album.orders },
    { kind: 'fruit', name: 'Соберите 2 плода с деревьев', goal: 2, coins: 90, gems: 5, xp: 30,
      read: s => picked(s, fruits) },
    { kind: 'build', name: 'Постройте 3-й этаж', goal: 3, coins: 120, gems: 6, xp: 40,
      read: s => s.floors.length },
    { kind: 'lily', name: 'Вырастите и соберите лилию', goal: 1, coins: 140, gems: 7, xp: 45,
      read: s => s.album.picked.lily },
    { kind: 'decor', name: 'Украсьте 3 разных этажа', goal: 3, coins: 160, gems: 8, xp: 50, read: decorated },
    { kind: 'variety', name: 'Соберите 12 видов цветов', goal: 12, coins: 180, gems: 9, xp: 60,
      read: s => kindsPicked(s, ids) },
    { kind: 'moon', name: 'Вырастите и соберите лунный цветок', goal: 1, coins: 300, gems: 20, xp: 100,
      read: s => s.album.picked.moon }
  ];

  // Все условия учитываются с первой посадки. Цепочка не требует смены дня
  // и не мешает проходить дневник тем, кто предпочитает только выращивать цветы.
  const welcomeGoals = [
    { kind: 'post', name: 'Завершите раунд «Цветочной почты»', goal: 1, coins: 5, gems: 1, xp: 5,
      read: s => s.post.rounds },
    { kind: 'display', name: 'Украсьте 2 кашпо у входа', goal: 2, coins: 8, gems: 1, xp: 6,
      read: s => s.arranged.filter(Boolean).length },
    { kind: 'cosmos', name: 'Вырастите и соберите космею', goal: 1, coins: 10, gems: 1, xp: 7,
      read: s => s.album.picked.cosmos },
    { kind: 'build', name: 'Постройте 2-й этаж', goal: 2, coins: 10, gems: 1, xp: 8,
      read: s => s.floors.length },
    { kind: 'fruit', name: 'Снимите первый плод', goal: 1, coins: 10, gems: 1, xp: 8,
      read: s => picked(s, fruits) },
    { kind: 'order', name: 'Выполните 5 заказов гостей', goal: 5, coins: 12, gems: 1, xp: 10,
      read: s => s.album.orders },
    { kind: 'seeds', name: 'Откройте 3 сорта на почте', goal: postFlowers.length, coins: 12, gems: 2, xp: 10,
      read: s => postFlowers.filter(id => available(s, id)).length },
    { kind: 'variety', name: 'Соберите 6 видов цветов', goal: 6, coins: 15, gems: 2, xp: 12,
      read: s => kindsPicked(s, ids) }
  ];

  // У Аси короткие заказы для одного визита, у Льва и Макса —
  // более дорогие букеты, которые можно вырастить между визитами.
  const bouquets = [
    [['daisy','tulip','lavender'], ['lavender','tulip','daisy'],    ['daisy','lavender','tulip']],
    [['poppy','tulip','daisy'],    ['violet','lavender','poppy'],   ['sunflower','poppy','violet']],
    [['daffodil','poppy','tulip'], ['rose','violet','daffodil'],    ['peony','rose','sunflower']],
    [['iris','daffodil','poppy'],  ['lily','rose','iris'],          ['hydrangea','lily','peony']],
    [['marigold','iris','tulip'],  ['cornflower','lily','lavender'],['sunflower','marigold','cornflower']],
    [['dahlia','poppy','iris'],    ['bell','violet','dahlia'],      ['cornflower','peony','hydrangea']],
    [['orchid','marigold','daisy'],['moon','rose','orchid'],        ['bell','lily','moon']]
  ];
  function nextSeed(state, index, seedCount = state.seeds.length) {
    const purchased = state.seeds.slice(0, seedCount);
    return shopSeeds.find(id => !purchased.includes(id) && (index !== 0 || flowers[id].seconds <= 240));
  }

  function guest(state, index, step, menu, {
    special = available(state, postFlowers[index]), seedCount = state.seeds.length, request = null
  } = {}) {
    // Учитываем покупки на момент выдачи заказа: открытие нового сорта
    // не меняет уже принятое письмо, в том числе после перезагрузки.
    const palette = [...state.seeds.slice(0, seedCount).reverse(), 'daisy', 'tulip']
      .filter(id => index !== 0 || flowers[id].seconds <= 240);
    const fallback = palette[(menu - 1 + index) % palette.length];
    const [a, b, c] = bouquets[menu - 1][index].map(id => palette.includes(id) ? id : fallback);
    const postal = postFlowers[index];
    // В третьем и пятом заказах у каждого гостя есть любимый почтовый
    // сорт. Меняем только один цветок и только в момент выдачи заказа.
    const withPost = special && (step === 2 || step === 4);
    const bouquet = [
      [a, b], [b, b, c], [a, withPost ? postal : a],
      [c, c, c, b], [a, a, c, withPost ? postal : c]
    ][step];
    // Заменяем один цветок. Любимый сорт с почты в конце букета остаётся.
    if (request) bouquet[0] = request;
    const needs = {};
    for (const id of bouquet) needs[id] = (needs[id] || 0) + 1;
    const value = Object.entries(needs).reduce((sum, [id, qty]) => sum + flowers[id].price * qty, 0);
    return { step, menu, seedCount, special: withPost, request, needs, coins: 12 + 2 * value, gems: 1 + Math.floor(value / 50), xp: 8 + Math.floor(value / 4) };
  }

  function floor() {
    return { pots: Array(potCount).fill(null), owned: [0], decor: 0 };
  }

  function seed(id, start) {
    return { id, start, end: start + goods[id].seconds * 1000, watered: false };
  }

  function album(stock) {
    return { picked: { ...stock }, butterflies: 0, orders: 0, claimed: [], catDay: '' };
  }

  function create(now = Date.now()) {
    const stock = Object.fromEntries(allIds.map(id => [id, 0]));
    const state = {
      version: 2, guide: -1, coins: 20, gems: 2, xp: 0, streak: 0, visit: 0, day: '',
      stock, album: album(stock), chapters: [], display: Array(4).fill(null),
      post: deal(0), welcome: 0, arranged: Array(4).fill(false), workshop: {}, puzzle: {},
      floors: [floor()], trees: [null, null], seeds: [], inheritedTrees: [],
      taskSet: 1, daily: tasksFor(1)
    };
    state.guests = [0, 1, 2].map(i => guest(state, i, 0, 1));
    for (const [p, id] of ['daisy', 'tulip'].entries()) {
      state.floors[0].pots[p] = seed(id, now - flowers[id].seconds * 1000);
    }
    tick(state, now);
    return state;
  }

  // День определяет местный календарь игрока. При сравнении дат не учитываем
  // перевод часов, из-за которого в сутках бывает 23 или 25 часов.
  function localDay(now) {
    const d = new Date(now);
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  }

  function tasksFor(set) {
    return taskSets[(set - 1) % taskSets.length].map(task => ({ ...task, count: 0, claimed: false }));
  }

  function nextTasks(state) {
    if (state.daily.every(t => t.claimed)) state.daily = tasksFor(++state.taskSet);
  }

  function tick(state, now = Date.now()) {
    const today = localDay(now);
    if (today <= state.day) return false;
    const consecutive = Date.parse(today) - Date.parse(state.day) === 86400000;
    state.streak = consecutive ? Math.min(state.streak + 1, bonuses.length) : 1;
    state.day = today;
    // Смена даты влияет только на подарки и счётчик посещений.
    state.visit++;
    reward(state, bonuses[state.streak - 1]);
    return true;
  }

  function reward(state, { coins, gems = 0, xp = 0 }) {
    state.coins += coins;
    state.gems += gems;
    state.xp += xp;
  }

  const xpForLevel = number => 50 * number * (number - 1);

  function level(state) {
    // Уровень N требует 100 × N опыта. В сохранении хранится весь опыт.
    const number = Math.floor((1 + Math.sqrt(1 + state.xp * 0.08)) / 2);
    return { number, xp: state.xp - xpForLevel(number), need: 100 * number };
  }

  function progress(pot, now = Date.now()) {
    if (!pot) return 0;
    return Math.max(0, Math.min(1, (now - pot.start) / (pot.end - pot.start)));
  }

  function flowerStage(pot, now = Date.now()) {
    if (!pot) return 'empty';
    if (now >= pot.end) return now - pot.end >= freshMs ? 'wilted' : 'ready';
    if (pot.recovering) return 'recovering';
    const ratio = progress(pot, now);
    return ratio < 0.25 ? 'sprout' : ratio < 0.6 ? 'bud' : 'opening';
  }

  function readyCount(state, now = Date.now()) {
    let total = 0;
    for (const { pots } of state.floors) {
      for (const pot of pots) if (flowerStage(pot, now) === 'ready') total++;
    }
    return total;
  }

  const natural = n => Number.isSafeInteger(n) && n >= 0;
  const indexIn = (list, i) => natural(i) && i < list.length;
  const isFlower = id => typeof id === 'string' && ids.includes(id);

  function available(state, id) {
    if (!allIds.includes(id)) return false;
    const item = goods[id];
    if (item.round) return state.post.rounds >= item.round;
    if (item.level) return level(state).number >= item.level || state.inheritedTrees.includes(id);
    return item.seedCost === 0 || state.seeds.includes(id);
  }

  function buySeeds(state, id, now = Date.now()) {
    tick(state, now);
    if (!isFlower(id) || !flowers[id].seedCost || available(state, id)) return false;
    const cost = flowers[id].seedCost;
    if (state.coins < cost) return false;
    state.coins -= cost;
    state.seeds.push(id);
    return true;
  }

  function postReward(round) {
    const flower = postFlowers.find(id => flowers[id].round === round) || null;
    return { flower, coins: 6 + Math.min(6, round), gems: round % 3 === 0 ? 1 : 0, xp: 4 };
  }

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  const pairCount = rounds => Math.min(8, 3 + rounds);

  function deal(rounds) {
    // В раундах с новыми семенами показываем этот сорт среди открыток.
    const { flower } = postReward(rounds + 1);
    const faces = shuffle(ids.filter(id => id !== flower));
    if (flower) faces.unshift(flower);
    const pairs = faces.slice(0, pairCount(rounds));
    const deck = shuffle([...pairs, ...pairs]);
    return { rounds, deck, found: [], open: [], moves: 0, done: false };
  }

  function cover(state) {
    if (state.post.open.length !== 2) return false;
    state.post.open = [];
    return true;
  }

  function flip(state, i, now = Date.now()) {
    tick(state, now);
    const post = state.post;
    if (post.done || !indexIn(post.deck, i) || post.found.includes(i)) return false;
    // Пара разных открыток видна до следующего нажатия. Состояние можно
    // восстановить без фоновых таймеров, даже посередине хода.
    cover(state);
    if (post.open.includes(i)) return false;
    post.open.push(i);
    if (post.open.length < 2) return true;
    post.moves++;
    if (post.deck[post.open[0]] !== post.deck[i]) return true;
    post.found.push(...post.open);
    post.open = [];
    if (post.found.length === post.deck.length) {
      post.done = true;
      post.rounds++;
      reward(state, postReward(post.rounds));
    }
    return true;
  }

  function nextPost(state) {
    if (!state.post.done) return false;
    state.post = deal(state.post.rounds);
    return true;
  }

  function arrange(state, i, id) {
    if (!indexIn(state.display, i) || state.display[i] === id) return false;
    if (id !== null && (!isFlower(id) || !state.album.picked[id])) return false;
    state.display[i] = id;
    if (id) state.arranged[i] = true;
    return true;
  }

  function welcome(state) {
    return welcomeGoals.map(({ read, ...item }, i) => ({
      ...item, count: Math.min(item.goal, read(state)),
      claimed: i < state.welcome, locked: i > state.welcome
    }));
  }

  function claimWelcome(state, index, now = Date.now()) {
    tick(state, now);
    if (index !== state.welcome || !indexIn(welcomeGoals, index)) return false;
    const item = welcomeGoals[index];
    if (item.read(state) < item.goal) return false;
    state.welcome++;
    reward(state, item);
    if (state.welcome === welcomeGoals.length && !state.floors[0].decor) {
      decorate(state, 0, welcomeDecor, now);
    }
    return true;
  }

  function advance(state, kind, qty = 1) {
    const task = state.daily.find(t => t.kind === kind);
    if (task) task.count = Math.min(task.goal, task.count + qty);
  }

  function potsAt(state, f, p, now) {
    tick(state, now);
    if (indexIn(state.floors, f) && indexIn(state.floors[f].pots, p)) return state.floors[f].pots;
    return null;
  }

  function plant(state, f, p, id, now = Date.now()) {
    const pots = potsAt(state, f, p, now);
    if (!pots || pots[p] || !isFlower(id) || !available(state, id)) return false;
    pots[p] = seed(id, now);
    advance(state, 'plant');
    return true;
  }

  // Сначала заказы, затем новые виды для альбома. Смесь отводит под
  // долгие посадки не более трети мест, включая уже занятые горшки.
  function blend(state, size) {
    if (!natural(size) || size === 0) return [];
    const supply = { ...state.stock };
    const growing = new Set();
    const slow = id => flowers[id].seconds > 240;
    let spare = Math.floor(state.floors.length * potCount / 3);
    let free = 0;
    for (const { pots } of state.floors) {
      for (const pot of pots) {
        if (!pot) { free++; continue; }
        supply[pot.id]++;
        growing.add(pot.id);
        if (slow(pot.id)) spare--;
      }
    }
    const limit = Math.min(free, size);
    const plan = [];
    function reserve(id) {
      if (plan.length >= limit || !available(state, id) || (slow(id) && spare <= 0)) return;
      if (slow(id)) spare--;
      plan.push(id);
    }
    for (const { needs } of state.guests) {
      for (const [id, n] of Object.entries(needs)) {
        const reserved = Math.min(supply[id], n);
        supply[id] -= reserved;
        for (let j = reserved; j < n; j++) reserve(id);
      }
    }
    const unlocked = ids.filter(id => available(state, id)).sort((a,b) => flowers[a].seconds - flowers[b].seconds);
    for (const id of unlocked) {
      if (!state.album.picked[id] && !growing.has(id) && !plan.includes(id)) reserve(id);
    }
    const quick = unlocked.filter(id => !slow(id));
    for (let j = 0; plan.length < limit; j++) plan.push(quick[j % quick.length]);
    return plan;
  }

  function irrigate(state, plant, now) {
    if (!plant || plant.watered || plant.start > now || plant.end <= now) return false;
    plant.watered = true;
    plant.end = now + Math.floor((plant.end - now) / 2);
    advance(state, 'water');
    return true;
  }

  function water(state, f, p, now = Date.now()) {
    const pot = potsAt(state, f, p, now)?.[p];
    if (flowerStage(pot, now) !== 'wilted') return irrigate(state, pot, now);
    // Увядший цветок можно оживить, даже если его поливали ещё ростком.
    Object.assign(pot, { start: now, end: now + recoveryMs, recovering: true, watered: true });
    advance(state, 'water');
    return true;
  }

  function collect(state, id) {
    reward(state, goods[id]);
    state.stock[id]++;
    state.album.picked[id]++;
  }

  function harvest(state, f, p, now = Date.now()) {
    const pots = potsAt(state, f, p, now);
    const pot = pots?.[p];
    if (flowerStage(pot, now) !== 'ready') return false;
    collect(state, pot.id);
    pots[p] = null;
    advance(state, 'harvest');
    return true;
  }

  function sowTree(state, index, id, now, replace) {
    tick(state, now);
    if (!indexIn(state.trees, index) || !fruits.includes(id) || !available(state, id)) return false;
    const current = state.trees[index];
    if (replace ? !current || (current.id === id && !isDry(current)) : current) return false;
    if (state.coins < trees[id].cost) return false;
    state.coins -= trees[id].cost;
    state.trees[index] = { ...seed(id, now), picked: 0 };
    return true;
  }

  function plantTree(state, index, id, now = Date.now()) {
    return sowTree(state, index, id, now, false);
  }

  function replaceTree(state, index, id, now = Date.now()) {
    return sowTree(state, index, id, now, true);
  }

  function waterTree(state, index, now = Date.now()) {
    tick(state, now);
    return indexIn(state.trees, index) && !isDry(state.trees[index]) && irrigate(state, state.trees[index], now);
  }

  function harvestTree(state, index, now = Date.now()) {
    tick(state, now);
    const tree = indexIn(state.trees, index) && state.trees[index];
    if (!tree || isDry(tree) || tree.end > now) return false;
    collect(state, tree.id);
    tree.picked++;
    if (!isDry(tree)) state.trees[index] = { ...seed(tree.id, now), picked: tree.picked };
    return true;
  }

  function sell(state, id, qty = 1, now = Date.now()) {
    tick(state, now);
    if (!allIds.includes(id) || !natural(qty) || qty === 0 || state.stock[id] < qty) return false;
    state.stock[id] -= qty;
    state.coins += goods[id].price * qty;
    advance(state, 'sell', qty);
    return true;
  }

  function deliver(state, index, now = Date.now()) {
    tick(state, now);
    if (!indexIn(state.guests, index)) return false;
    const order = state.guests[index];
    const items = Object.entries(order.needs);
    if (items.some(([id, qty]) => !available(state, id) || state.stock[id] < qty)) return false;
    for (const [id, qty] of items) state.stock[id] -= qty;
    reward(state, order);
    state.album.orders++;
    // Соседи меняют любимую палитру через 2–3 букета независимо друг от друга.
    const step = (order.step + 1) % 5;
    const menu = step === 0 || step === 2 ? order.menu % bouquets.length + 1 : order.menu;
    // Раз в четыре букета предлагаем самый дешёвый новый сорт по карману.
    // Два остальных письма всегда выполнимы с уже открытыми семенами.
    let request = null;
    if (state.album.orders % 4 === 0 && !state.guests.some(g => g.request && !available(state, g.request))) {
      const id = nextSeed(state, index);
      if (id && flowers[id].seedCost <= state.coins) request = id;
    }
    state.guests[index] = guest(state, index, step, menu, {request});
    advance(state, 'order');
    return true;
  }

  function swapGuest(state, index, now = Date.now()) {
    tick(state, now);
    if (!indexIn(state.guests, index)) return false;
    const { step, menu, needs } = state.guests[index];
    // Пока сортов мало, соседние варианты могут совпасть.
    for (let i = 0; i < bouquets.length; i++) {
      const next = guest(state, index, step, (menu + i) % bouquets.length + 1);
      if (Object.entries(next.needs).every(([id,n]) => needs[id] === n)) continue;
      state.guests[index] = next;
      return true;
    }
    return false;
  }

  function claim(state, index, now = Date.now()) {
    tick(state, now);
    if (!indexIn(state.daily, index)) return false;
    const task = state.daily[index];
    if (task.claimed || task.count < task.goal) return false;
    task.claimed = true;
    reward(state, task);
    nextTasks(state);
    return true;
  }

  function chapters(state) {
    return chapterGoals.map(({ read, ...item }, i) => ({
      ...item, number: i + 1, count: Math.min(item.goal, read(state)),
      claimed: state.chapters.includes(i), locked: i > state.chapters.length
    }));
  }

  function claimChapter(state, index, now = Date.now()) {
    tick(state, now);
    if (index !== state.chapters.length || index >= chapterGoals.length) return false;
    const item = chapterGoals[index];
    if (item.read(state) < item.goal) return false;
    state.chapters.push(index);
    reward(state, item);
    return true;
  }

  function achievements(state) {
    return albumGoals.map(({ read, ...item }, i) => ({
      ...item, count: Math.min(item.goal, read(state)), claimed: state.album.claimed.includes(i)
    }));
  }

  function claimAchievement(state, index, now = Date.now()) {
    tick(state, now);
    if (!indexIn(albumGoals, index) || state.album.claimed.includes(index)) return false;
    const item = albumGoals[index];
    if (item.read(state) < item.goal) return false;
    state.album.claimed.push(index);
    reward(state, item);
    return true;
  }

  function catchButterfly(state, now = Date.now()) {
    tick(state, now);
    state.album.butterflies++;
    advance(state, 'butterfly');
    reward(state, { coins: 3, xp: 1, gems: state.album.butterflies % 5 === 0 ? 1 : 0 });
    return true;
  }

  function petCat(state, now = Date.now()) {
    tick(state, now);
    if (state.album.catDay === state.day || localDay(now) !== state.day) return false;
    state.album.catDay = state.day;
    state.gems += 3;
    return true;
  }

  function build(state, now = Date.now()) {
    tick(state, now);
    const f = state.floors.length;
    if (!indexIn(floorCosts, f) || state.coins < floorCosts[f]) return false;
    state.coins -= floorCosts[f];
    state.floors.push(floor());
    return true;
  }

  function decorate(state, f, id, now = Date.now()) {
    tick(state, now);
    if (!indexIn(state.floors, f) || !indexIn(decorCosts, id)) return false;
    if (id === welcomeDecor && state.welcome < welcomeGoals.length) return false;
    const room = state.floors[f];
    if (room.decor === id) return false;
    if (!room.owned.includes(id)) {
      if (state.gems < decorCosts[id]) return false;
      state.gems -= decorCosts[id];
      room.owned.push(id);
    }
    room.decor = id;
    return true;
  }

  function validTimer(pot, seconds) {
    if (!Number.isSafeInteger(pot.start) || !Number.isSafeInteger(pot.end) || typeof pot.watered !== 'boolean') return false;
    const duration = pot.end - pot.start;
    const full = seconds * 1000;
    return pot.watered ? duration >= full / 2 && duration < full : duration === full;
  }

  function validPot(pot) {
    if (pot === null) return true;
    if (!pot || !isFlower(pot.id)) return false;
    if (pot.recovering === undefined) return validTimer(pot, flowers[pot.id].seconds);
    return pot.recovering === true && pot.watered === true &&
      Number.isSafeInteger(pot.start) && Number.isSafeInteger(pot.end) && pot.end - pot.start === recoveryMs;
  }

  function validTree(tree) {
    return tree === null || (tree && fruits.includes(tree.id) &&
      natural(tree.picked) && validTimer(tree, trees[tree.id].seconds));
  }

  function validFloor(room) {
    return room && Array.isArray(room.pots) && room.pots.length === potCount && room.pots.every(validPot) &&
      Array.isArray(room.owned) && room.owned.includes(0) && room.owned.includes(room.decor) &&
      room.owned.every(id => indexIn(decorCosts, id)) && room.owned.length === new Set(room.owned).size;
  }

  function validDay(day) {
    return typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day) &&
      Number.isFinite(Date.parse(day)) && new Date(day).toISOString().slice(0, 10) === day;
  }

  function validCounts(counts) {
    return counts && Object.keys(counts).length === allIds.length && allIds.every(id => natural(counts[id]));
  }

  function validAlbum(s) {
    const a = s.album;
    return a && validCounts(a.picked) && natural(a.butterflies) && natural(a.orders) &&
      (a.catDay === '' || (validDay(a.catDay) && a.catDay <= s.day)) &&
      Array.isArray(a.claimed) && a.claimed.length === new Set(a.claimed).size &&
      a.claimed.every(i => indexIn(albumGoals, i) && albumGoals[i].read(s) >= albumGoals[i].goal);
  }

  function validDaily(daily, tasks) {
    if (!Array.isArray(daily) || daily.length !== tasks.length) return false;
    return daily.every((t, i) => t && t.kind === tasks[i].kind &&
      natural(t.count) && t.count <= tasks[i].goal && typeof t.claimed === 'boolean' &&
      (!t.claimed || t.count >= tasks[i].goal));
  }

  function validPost(post) {
    if (!post || !natural(post.rounds) || !natural(post.moves) || typeof post.done !== 'boolean') return false;
    const { deck, open, found, rounds, moves, done } = post;
    const total = pairCount(rounds - Number(done)) * 2;
    if (!Array.isArray(deck) || deck.length !== total || !deck.every(isFlower) ||
        !Array.isArray(open) || open.length > 2 || !Array.isArray(found) || found.length > total ||
        found.length % 2 !== 0 || done !== (found.length === total) || (done && !rounds) ||
        moves < found.length / 2 + Number(open.length === 2)) return false;
    const visible = [...found, ...open];
    if (new Set(visible).size !== visible.length || !visible.every(i => indexIn(deck, i))) return false;
    if (open.length === 2 && deck[open[0]] === deck[open[1]]) return false;
    if (!found.every((i, j) => j % 2 === 0 || deck[found[j-1]] === deck[i])) return false;
    return deck.every(id => deck.filter(card => card === id).length === 2);
  }

  function validState(s) {
    return s && s.version === 2 && [s.coins, s.gems, s.xp].every(natural) &&
      Number.isInteger(s.guide) && s.guide >= -1 && s.guide <= 5 && natural(s.visit) && s.visit >= 1 &&
      natural(s.streak) && s.streak >= 1 && s.streak <= bonuses.length && validDay(s.day) &&
      validCounts(s.stock) &&
      Array.isArray(s.floors) && s.floors.length >= 1 && s.floors.length <= floorCosts.length &&
      s.floors.every(validFloor) && validAlbum(s) &&
      Array.isArray(s.trees) && s.trees.length === 2 && s.trees.every(validTree) &&
      Array.isArray(s.chapters) && s.chapters.length <= chapterGoals.length &&
      s.chapters.every((v, i) => v === i && chapterGoals[i].read(s) >= chapterGoals[i].goal) &&
      Array.isArray(s.guests) && s.guests.length === 3 &&
      s.guests.every(g => g && natural(g.step) && g.step < 5 && natural(g.menu) &&
        g.menu >= 1 && g.menu <= bouquets.length) &&
      natural(s.taskSet) && s.taskSet > 0 && validDaily(s.daily, tasksFor(s.taskSet));
  }

  function migrate(s) {
    // Сохраняем старые окна, запасы, достижения и момент созревания.
    // Дневник начинается заново независимо от прежней серии входов.
    const oldSeconds = { daisy: 20, tulip: 30, lavender: 45, sunflower: 60, rose: 90, hydrangea: 120 };
    if (!Array.isArray(s.floors) || !s.stock || !Array.isArray(s.daily) || !Array.isArray(s.guests)) return null;
    for (const room of s.floors) {
      if (!Array.isArray(room?.pots)) return null;
      for (const pot of room.pots) {
        if (pot === null) continue;
        if (!pot || !isFlower(pot.id) || !validTimer(pot, oldSeconds[pot.id])) return null;
        pot.start = pot.end - flowers[pot.id].seconds * (pot.watered ? 500 : 1000);
      }
    }
    const empty = Object.fromEntries(allIds.map(id => [id, 0]));
    s.stock = { ...empty, ...s.stock };
    if (s.album === undefined) s.album = album(s.stock);
    if (!s.album?.picked) return null;
    s.album.picked = { ...empty, ...s.album.picked };
    s.guests = s.guests.map(g => ({ step: g?.step, menu: 1 }));
    s.daily = tasksFor(1).map((task, i) => {
      const old = s.daily.find(t => t?.kind === task.kind) || (!s.daily[i]?.kind && s.daily[i]);
      const claimed = old?.claimed === true;
      const count = claimed ? task.goal : Math.min(old?.count || 0, task.goal);
      return { ...task, count, claimed };
    });
    return Object.assign(s, { version: 2, guide: 5, visit: 1, chapters: [], display: Array(4).fill(null), trees: [null, null] });
  }

  function save(state) {
    return JSON.stringify(state);
  }

  function load(json, now = Date.now()) {
    let state;
    try {
      state = JSON.parse(json);
    } catch {
      return create(now);
    }
    const migrated = state?.version === 1;
    if (migrated) state = migrate(state);
    // В первой недельной сборке не было почтовых сортов. Не сбрасываем
    // готовый дом и достижения из-за трёх новых полей в запасах и альбоме.
    for (const counts of [state?.stock, state?.album?.picked]) {
      if (counts && typeof counts === 'object') {
        for (const id of postFlowers) if (counts[id] === undefined) counts[id] = 0;
      }
    }
    // Старые комплекты заданий выбирались по номеру визита. Продолжаем
    // начатый комплект, сохраняя частичный прогресс и выданные награды.
    if (state && typeof state === 'object' && state.taskSet === undefined) state.taskSet = state.visit;
    if (!validState(state)) return create(now);
    // У цветов из предыдущей версии срока сбора не было. При переносе
    // готовому урожаю даём целые сутки, не меняя сроки растущих растений.
    const oldGarden = state.seeds === undefined;
    if (oldGarden) {
      for (const room of state.floors) for (const pot of room.pots) {
        if (pot && pot.end < now) {
          pot.start += now - pot.end;
          pot.end = now;
        }
      }
    }
    // В старых садах семена не покупали. Оставляем уже выращенные сорта,
    // включая растения, до первого сбора которых ещё не дошло дело.
    const grown = id => state.album.picked[id] > 0 || state.stock[id] > 0;
    const seeds = Array.isArray(state.seeds) ? state.seeds : gardenFlowers.filter(id =>
      grown(id) || state.floors.some(room => room.pots.some(pot => pot?.id === id)));
    state.seeds = [...new Set(seeds.filter(id => isFlower(id) && flowers[id].seedCost))];
    const inherited = !oldGarden && Array.isArray(state.inheritedTrees) ? state.inheritedTrees : fruits.filter(id =>
      grown(id) || state.trees.some(tree => tree?.id === id));
    state.inheritedTrees = [...new Set(inherited.filter(id => fruits.includes(id)))];
    state.workshop ??= {};
    state.puzzle ??= {};
    state.display = Array.from({ length: 4 }, (_, i) => {
      const id = state.display?.[i];
      return isFlower(id) && state.album.picked[id] > 0 ? id : null;
    });
    state.arranged = state.display.map((id, i) => Boolean(id) || state.arranged?.[i] === true);
    if (!validPost(state.post)) {
      state.post = deal(natural(state.post?.rounds) ? state.post.rounds : 0);
    }
    const claimed = natural(state.welcome) ? Math.min(state.welcome, welcomeGoals.length) : 0;
    state.welcome = 0;
    while (state.welcome < claimed) {
      const item = welcomeGoals[state.welcome];
      if (item.read(state) < item.goal) break;
      state.welcome++;
    }
    // Цены, тексты и награды берём из текущих правил игры.
    let waitingForSeeds = false;
    state.guests = state.guests.map((g, i) => {
      const seedCount = natural(g.seedCount) ? Math.min(g.seedCount, state.seeds.length) : state.seeds.length;
      const special = g.special === true && available(state, postFlowers[i]);
      let request = null;
      if (g.request && state.album.orders >= 4 && g.request === nextSeed(state, i, seedCount)) {
        if (available(state, g.request)) request = g.request;
        else if (!waitingForSeeds) {
          request = g.request;
          waitingForSeeds = true;
        }
      }
      return guest(state, i, g.step, g.menu, {special, seedCount, request});
    });
    const tasks = tasksFor(state.taskSet);
    state.daily = state.daily.map(({ count, claimed }, i) => ({ ...tasks[i], count, claimed }));
    nextTasks(state);
    if (migrated && localDay(now) > state.day) state.visit = 0;
    tick(state, now);
    return state;
  }

  const Garden = {
    flowers, trees, floorCosts, decorCosts, bonuses, create, load, save, tick, level, xpForLevel,
    progress, flowerStage, freshMs, recoveryMs, readyCount, plant, blend, water, harvest, sell, deliver, swapGuest, claim, build, decorate,
    treeLimit, isDry, plantTree, replaceTree, waterTree, harvestTree, chapters, claimChapter,
    available, buySeeds, postReward, flip, cover, nextPost, arrange, welcome, claimWelcome,
    achievements, claimAchievement, catchButterfly, petCat
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Garden;
  if (typeof window !== 'undefined') window.Garden = Garden;
})();
