(function playGarden(){
  'use strict';
  const G = window.Garden;
  const $ = sel => document.querySelector(sel);
  const el = (tag, cls) => Object.assign(document.createElement(tag), {className: cls});
  const STORAGE = 'rosinka.v1';
  const house = $('#house'), cat = $('#cat'), bug = $('#butterfly');
  const dialog = $('#dialog'), content = $('#content'), notice = $('#notice');
  const miniInfo = $('#miniInfo'), miniTip = $('#miniTip');
  const seenTips = new Set();
  let mini;
  const menu = $('#sideMenu'), menuToggle = $('#menuToggle');
  const portrait = matchMedia('(orientation: portrait)');
  const shortcuts = new Map([...document.querySelectorAll('.rail [data-open]')].map(button=>[button.dataset.open,button]));
  // Переносим сами кнопки вместе со счётчиками, чтобы при повороте ничего не дублировалось.
  const secondary = [...shortcuts.values()].filter(button=>!['tasks','guests','seedShop'].includes(button.dataset.open))
    .map(button=>({button,rail:button.parentNode}));
  function arrangeMenu() {
    if (menu.open) menu.close();
    const links = menu.querySelector('.menu-links');
    for (const {button,rail} of secondary) (portrait.matches ? links : rail).append(button);
    // В WebKit resize может прийти до переноса кнопок между меню и панелями.
    manor.positionSpot();
  }
  menu.addEventListener('close',()=>menuToggle.setAttribute('aria-expanded','false'));
  const effects = $('#effects');
  const prefs = {sound: true, music: false, motion: !matchMedia('(prefers-reduced-motion: reduce)').matches};
  let saved, onDisk = true, seenBonus = '', panel = '', options = {};
  try {
    saved = localStorage.getItem(STORAGE);
    const settings = JSON.parse(localStorage.getItem(STORAGE + '.options'));
    for (const key of Object.keys(prefs)) if (typeof settings?.[key] === 'boolean') prefs[key] = settings[key];
    seenBonus = settings?.seenBonus || '';
    if (Array.isArray(settings?.seenTips)) settings.seenTips.forEach(id=>seenTips.add(id));
  } catch { onDisk = false; }
  let state = G.load(saved);
  let level = G.level(state).number;
  let nextBug = 0, toastTimeout;
  // В сборке одна картинка может повторяться в десятках окон. Храним короткий
  // локальный URL на время жизни страницы, чтобы не копировать весь файл в DOM.
  function asset(path) {
    const raw = window.gameAssets?.[path];
    if (!raw) return path;
    if (!raw.startsWith('data:image/webp;') || !URL.createObjectURL) return raw;
    const bytes = atob(raw.slice(raw.indexOf(',')+1));
    const data = new Uint8Array(bytes.length);
    for (let i=0; i<data.length; i++) data[i] = bytes.charCodeAt(i);
    return window.gameAssets[path] = URL.createObjectURL(new Blob([data],{type:'image/webp'}));
  }
  const ui = id => asset(`assets/ui/${id}.webp`);
  const scene = id => asset(`assets/scene/${id}.webp`);
  const plantImg = id => asset(`assets/plants/${id}.webp`);
  const img = (id, alt = '') => `<img src="${ui(id)}" alt="${alt}">`;
  const num = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  const two = n => String(n).padStart(2, '0');
  const time = ms => {
    const sec = Math.max(0, Math.ceil(ms / 1000));
    return (sec>=3600 ? Math.floor(sec/3600)+':' : '') + `${two(Math.floor(sec/60)%60)}:${two(sec%60)}`;
  };
  const views = window.makePanels({G, img, asset, plantImg, scene, num, time,
    activities:s=>({puzzle:puzzle.progress(s),workshop:workshop.progress(s)})});
  const manor = window.makeManor({G, img, plantImg, scene, time});
  arrangeMenu();
  portrait.addEventListener('change',arrangeMenu);
  const post = window.makePost({G, img, plantImg, scene, ui});
  const puzzle = window.makePuzzle({G, img, plantImg, scene, ui});
  const workshop = window.makeWorkshop({G, img, plantImg, rewards:views.rewards});
  function restoreActivities() {
    puzzle.normalize(state);
    workshop.normalize(state);
  }
  restoreActivities();
  const opening = $('#opening');
  const good = t => t.count >= t.goal && !t.claimed;
  const canGive = order => Object.entries(order.needs).every(([id,n]) => G.available(state,id) && state.stock[id] >= n);
  function allPots() {
    return state.floors.flatMap(({pots}, f) => pots.map((pot, p) => ({pot, f, p})));
  }
  function free() { return allPots().filter(slot => !slot.pot); }
  const readyFlower = ({pot}) => G.flowerStage(pot)==='ready';
  const wiltedFlower = ({pot}) => G.flowerStage(pot)==='wilted';
  function syncOptions() {
    Sounds.set(prefs.sound, prefs.music);
    document.body.classList.toggle('still', !prefs.motion);
  }
  function saveOptions() {
    try {
      localStorage.setItem(STORAGE + '.options', JSON.stringify({...prefs, seenBonus, seenTips:[...seenTips]}));
    } catch { onDisk = false; }
  }
  function save() {
    try {
      localStorage.setItem(STORAGE, G.save(state));
      saveOptions();
    } catch { onDisk = false; }
  }

  // Анимации не влияют на расчёт времени и наград.
  function animate(node, frames, duration = 420, delay = 0) {
    if (!prefs.motion || !node?.animate) return;
    return node.animate(frames, {duration, delay, easing:'ease-out'});
  }
  function bounce(node) {
    animate(node, [{scale:1},{scale:1.13,offset:.34},{scale:.98,offset:.81},{scale:1}]);
  }
  function splash(node) {
    if (!prefs.motion || !node.animate) return;
    for (let i=0; i<4; i++) {
      const drop=el('i','drop');
      drop.style.left=25+i*14+'%';
      node.append(drop);
      drop.animate([
        {top:'-4%',opacity:0},{top:'16%',opacity:1,offset:.28},{top:'68%',opacity:0}
      ],{duration:500,delay:(i%3)*110,fill:'both'}).onfinish=()=>drop.remove();
    }
  }
  function fly(from, to, graphic, delay = 0) {
    if (!prefs.motion || !from || !to || dialog.open || !effects.animate) return;
    const dest = to.getBoundingClientRect();
    const item = el('img','flying');
    item.src = graphic;
    item.style.left = from.left + from.width/2 + 'px';
    item.style.top = from.top + from.height/2 + 'px';
    effects.append(item);
    const dx = dest.left + dest.width/2 - from.left - from.width/2;
    const dy = dest.top + dest.height/2 - from.top - from.height/2;
    item.animate([
      {transform: 'translate(0,0) scale(.5)', opacity:0},
      {transform: `translate(${dx*.2}px, ${dy*.2-48}px) scale(1.05)`, opacity:1, offset:.35},
      {transform: `translate(${dx}px, ${dy}px) scale(.5) rotate(25deg)`, opacity:.9}
    ], {duration:680, fill:'both', delay, easing:'ease-in-out'}).onfinish = () => { item.remove(); };
  }
  function toast(message) {
    clearTimeout(toastTimeout);
    (dialog.open ? dialog : document.body).append(notice);
    notice.innerHTML = message;
    notice.hidden = false;
    animate(notice, [{opacity:0,translate:'-50% .5em'},{opacity:1,translate:'-50% 0'}],180);
    toastTimeout = setTimeout(() => { notice.hidden = true; }, 2450);
  }
  function earn(before, label = '') {
    toast(label + views.rewards({
      coins:state.coins-before.coins, gems:state.gems-before.gems, xp:state.xp-before.xp
    }, true));
  }
  function rewardToday() {
    toast(`День ${state.streak} · Подарок за вход ${views.rewards(G.bonuses[state.streak-1], true)}`);
  }

  function slot(f,p) { return document.getElementById(`slot-${f}-${p}`); }
  function renderPot({f,p,pot}, now) {
    const node = slot(f,p);
    const stage = G.flowerStage(pot,now);
    const ready = stage==='ready', wilted = stage==='wilted';
    const remaining = pot && pot.end+G.freshMs-now;
    const warning = ready && remaining<=2*3600000;
    const key = `${stage}.${pot?.id}.${pot?.watered}.${warning}`;
    const txt = pot && G.flowers[pot.id].name;
    if (node.dataset.key !== key) {
      const source = stage==='empty' || stage==='sprout' ? stage : ready ? pot.id :
        `${pot.id}-${stage==='recovering'?'opening':stage}`;
      node.dataset.key = key;
      node.dataset.stage = stage;
      node.classList.toggle('done',!!pot?.watered);
      const status = !pot ? '<i class="plus"></i>' : wilted ? '<span class="clock dry"><i></i>Полить</span>' :
        ready && !warning ? '<i class="shine"></i><i class="shine small"></i>' :
        `<span class="clock${warning?' urgent':''}">${warning?'!':'<i></i>'}<span></span><b></b></span>`;
      node.innerHTML = `<img src="${plantImg(source)}" alt="">${status}`;
      const label = {sprout:'Росток',bud:'Бутоны',opening:'Распускается',recovering:'Оживает'};
      const action = !pot ? 'Посадить цветок' : wilted ? txt+' · Увяли. Полейте, чтобы оживить' :
        ready ? txt+' · Собрать' : `${txt} · ${label[stage]} · ${pot.watered?'Уже полито':'Полить'}`;
      node.setAttribute('aria-label',`${f+1} этаж, горшок ${p+1}. ${action}`);
      node.title = action;
    }
    if (ready) node.title = `${txt} · Собрать · До увядания ${time(remaining)}`;
    if (pot && !wilted && (!ready || warning)) {
      const ms = warning ? remaining : pot.end-now;
      const stamp = time(ms);
      const label = node.querySelector('.clock span');
      if (label.textContent!==stamp) {
        label.textContent = stamp;
        label.nextElementSibling.textContent = manor.timer(ms);
      }
    }
  }
  function badge(id, text, isGreen = false) {
    const node = shortcuts.get(id).querySelector('b');
    node.hidden = !text;
    node.classList.toggle('ok',isGreen);
    node.textContent = text || '';
  }
  function renderHud() {
    const lvl = G.level(state);
    $('#level').textContent = lvl.number;
    $('#xp').textContent = `${lvl.xp} / ${lvl.need}`;
    $('.xp i').style.width = 100*lvl.xp/lvl.need+'%';
    for (const id of ['coins','gems']) {
      const node = $('#'+id);
      const label = num(state[id]);
      if (label!==node.textContent && node.textContent) bounce(node.parentElement);
      node.textContent = label;
      node.style.fontSize = label.length>6 ? '1.04em' : '';
    }
    const orders = state.guests.filter(canGive).length;
    const dailies = state.daily.filter(good).length;
    badge('tasks',dailies || state.daily.filter(t=>!t.claimed).length,dailies>0);
    badge('guests',orders,orders>0);
    const craft=workshop.progress(state);
    badge('workshop',craft.ready,true);
    const goal = G.chapters(state).find(item=>!item.claimed);
    const reward = goal && !goal.locked && good(goal);
    const side = G.welcome(state)[state.welcome];
    const hint = $('#goalHint');
    $('#mailbox').classList.toggle('new', state.post.rounds===0);
    badge('journal',reward?'✓':'',true);
    const choice = state.album.orders===1 && !state.post.rounds;
    $('#chapterHint').hidden = state.guide!==5;
    $('#zoom').hidden = state.guide!==5;
    hint.hidden = choice;
    for (const button of document.querySelectorAll('#chapterHint button:not(#goalHint)')) button.hidden=!choice;
    hint.dataset.open='journal';
    if (reward) {
      hint.innerHTML = `${img('gift')} Забрать награду за главу ${goal.number}`;
    } else if (side && (state.chapters.length===0 || !goal || good(side))) {
      hint.dataset.open='welcome';
      const task = good(side) ? 'Забрать награду' :
        side.kind==='post' ? 'Найдите пары на почте' : side.name;
      hint.innerHTML = `${img(good(side)?'gift':'mailbox')}<b>Новоселье ${state.welcome}/8</b><span>${task}</span>`;
    } else if (goal) {
      hint.innerHTML = `<b>Глава ${goal.number}</b> ${goal.name} · ${goal.count}/${goal.goal}`;
    } else if (craft.done<craft.total) {
      hint.dataset.open='workshop';
      hint.innerHTML = `${img('craft-basket')} Мастерская · ${craft.done} из ${craft.total} работ`;
    } else if (puzzle.progress(state).done<puzzle.progress(state).total) {
      hint.dataset.open='puzzle';
      hint.innerHTML = `${img('craft-can')} В лавку · Уровень ${puzzle.progress(state).done+1}`;
    } else {
      hint.innerHTML = `${img('light')} Праздник фонариков`;
    }
    const achievements = G.achievements(state).filter(good).length;
    badge('album',achievements,true);
    const actionable = Boolean(achievements || craft.ready || reward);
    $('.menu-dot').hidden = !actionable;
    menuToggle.setAttribute('aria-label',actionable ? 'Меню, есть награды или готовые работы' : 'Меню');
    const maxed = state.floors.length===G.floorCosts.length;
    $('#build span').textContent = maxed ? 'Дом' : 'Строить';
    $('#build img').src = ui(maxed ? 'home' : 'build');
    $('#build').title = `Этажи ${state.floors.length} из 5`;
  }
  function renderPlants(now = Date.now()) {
    const slots = allPots();
    slots.forEach(s => renderPot(s,now));
    manor.orchard(state,now);
    const ready = G.readyCount(state, now);
    const empty = slots.some(s=>!s.pot);
    const wilted = slots.filter(({pot})=>G.flowerStage(pot,now)==='wilted').length;
    const urgent = slots.some(({pot})=>pot && G.flowerStage(pot,now)==='ready' && pot.end+G.freshMs-now<=2*3600000);
    const first = slots.reduce((n,s)=>Math.min(n,s.pot?.end ?? Infinity), Infinity);
    const button = $('#harvest');
    const mode = ready ? 'harvest' : wilted ? 'revive' : empty ? 'plant' : 'post';
    if (button.dataset.mode!==mode) {
      button.dataset.mode = mode;
      button.innerHTML = `${img(ready?'stock':wilted?'water':empty?'seeds':'guests')}<small hidden></small><span></span>`;
    }
    const countdown=button.querySelector('small');
    const next = mode==='post'?'Сбор через '+time(first-now):mode==='revive'?'Увяли · '+wilted:urgent?'Скоро увянут':'';
    countdown.hidden = !next;
    if (countdown.textContent!==next) countdown.textContent=next;
    button.dataset.wilted=wilted;
    const label = ready ? 'Собрать цветы' : wilted ? 'Оживить' : empty ? 'Посадить' : 'Найти пары';
    if (button.lastElementChild.textContent!==label) button.lastElementChild.textContent = label;
    button.title = ready ? `Готово к сбору: ${ready}` : wilted ? 'Полить увядшие цветы. Они оживут через минуту' :
      empty ? 'Выбрать семена' : 'Сыграть на почте, пока растут цветы';
    manor.hints(state);
  }
  function render() {
    if (house.querySelectorAll('.room').length!==state.floors.length) manor.buildHouse(state.floors.length,house,cat);
    manor.facade(state);
    state.floors.forEach(({decor},f)=>{
      const garland = $('#floor-'+f+' .garland');
      garland.hidden = !decor;
      if (decor && garland.dataset.id!==String(decor)) {
        garland.dataset.id = decor;
        const strand = `<img src="${scene('decor'+decor)}" alt="">`;
        garland.innerHTML = decor===4 ? strand : strand.repeat(2);
      }
    });
    renderHud();
    renderPlants();
  }
  function panelHeader(view) {
    const first = mini?.type!==view.mini?.type;
    mini = view.mini;
    const heading = $('#heading');
    dialog.dataset.panel = panel;
    if (mini) {
      dialog.dataset.mini = mini.type;
      if (mini.type==='post') dialog.style.setProperty('--deck-ratio',mini.ratio);
      dialog.setAttribute('aria-label',view.name);
      dialog.removeAttribute('aria-labelledby');
      heading.innerHTML = mini.title;
      $('#emblem').innerHTML = mini.type==='recipe'
        ? '<button data-action="allGifts" data-id="0" aria-label="Все подарки">‹</button>' : img(view.icon);
      $('#miniCount').innerHTML = mini.count;
      if (first) {
        miniTip.hidden = !mini.tip || seenTips.has(mini.type);
        if (!miniTip.hidden) {
          seenTips.add(mini.type);
          saveOptions();
        }
      }
      if (!mini.tip) miniTip.hidden = true;
      if (!miniTip.hidden) miniTip.innerHTML = mini.tip;
    } else {
      delete dialog.dataset.mini;
      dialog.setAttribute('aria-labelledby','heading');
      dialog.removeAttribute('aria-label');
      heading.textContent = view.name;
      $('#emblem').innerHTML = img(view.icon);
      miniTip.hidden = true;
    }
  }
  function showInfo(letter) {
    notice.hidden = true;
    miniInfo.dataset.source = letter ? 'miniLetter' : 'miniHelp';
    $('#infoTitle').textContent = letter ? 'Письмо' : 'Правила и награды';
    $('#infoBody').innerHTML = letter ? mini.letter : mini.help;
    miniInfo.showModal();
    $('#infoBody').scrollTop = 0;
  }
  // Пока письмо открыто, созревание урожая может заменить кнопку конверта.
  miniInfo.addEventListener('close',()=>{
    if (dialog.open && !miniInfo.open) {
      dialog.querySelector(`[data-action="${miniInfo.dataset.source}"]`)?.focus({preventScroll:true});
    }
  });
  function refreshPanel(keepScroll = false) {
    const scroll = keepScroll ? content.scrollTop : 0;
    const focus = dialog.querySelector('button:focus-visible');
    const view = panel==='puzzle' ? puzzle.view(state) : panel==='workshop' ? workshop.view(state) :
      panel==='drops' ? workshop.dropView(state) :
      panel==='post' ? post.view(state) : panel==='parlor' ? manor.parlor() : panel==='display' ? manor.display(state,options.place) :
      views.get(panel,state,options,prefs,onDisk);
    panelHeader(view);
    content.innerHTML = view.html;
    content.scrollTop = scroll;
    views.updateClock(content);
    if ((panel==='workshop' || panel==='zoom') && focus && !focus.isConnected) {
      const {action,id,open,p} = focus.dataset;
      const same = [...dialog.querySelectorAll('button:enabled')].find(btn=>
        btn.dataset.action===action && btn.dataset.id===id && btn.dataset.open===open && btn.dataset.p===p);
      (same || content.querySelector('.gift-parts [aria-pressed=true],.souvenir,.floor-window:enabled,.floor-tabs [aria-pressed=true]'))?.focus({preventScroll:true});
    }
    if (panel==='guests' && state.guide===1) content.querySelector('[data-action="deliver"]')?.classList.add('guided');
    if (panel==='guests' && state.guide===2) content.querySelector('[data-action="order"]')?.classList.add('guided');
    if (panel==='plant' && state.guide===2) content.querySelector('[data-id="mix"]')?.classList.add('guided');
    if (panel==='seedShop' && state.guide===4) content.querySelector('[data-action="buySeeds"]')?.classList.add('guided');
  }
  function open(id, opts = {}) {
    notice.hidden = true;
    panel = id;
    options = opts;
    if (panel==='post' && state.post.done && G.nextPost(state)) save();
    if (panel==='gift') { seenBonus=state.day; save(); renderHud(); }
    if (panel==='parlor') { seenBonus=state.day; save(); }
    refreshPanel();
    if (!dialog.open) dialog.showModal();
    const target = panel==='guests' && opts.guest!=null ? `[data-guest="${opts.guest}"]` : '.guided';
    content.querySelector(target)?.scrollIntoView({block:'nearest'});
  }
  function close() {
    if (miniInfo.open) miniInfo.close();
    dialog.close();
    mini = undefined;
    panel = '';
    options = {};
  }
  function changed(sound, withPanel = false) {
    // Учитываем и покупки, сделанные до последней подсказки.
    if (state.guide===0 && (state.album.orders || state.guests.some(canGive))) state.guide=1;
    if (state.guide===1 && state.album.orders) state.guide=2;
    if (state.guide===2 && allPots().some(({pot})=>pot && pot.end>Date.now())) state.guide=3;
    if (state.guide===3 && allPots().some(({pot})=>pot?.watered)) state.guide=4;
    if (state.guide===4 && state.seeds.length) state.guide=5;
    save();
    render();
    if (withPanel && dialog.open) refreshPanel(true);
    const current = G.level(state).number;
    Sounds.play(sound);
    if (current>level) {
      const unlocks=Object.values(G.trees).filter(t=>t.level>level && t.level<=current);
      bounce($('.level'));
      setTimeout(()=>{
        Sounds.play('level');
        toast(`${img('star')} Уровень ${current}! ${unlocks.length?'Новые саженцы · '+unlocks.map(t=>t.name).join(', '):'Усадьба расцветает'}`);
      },2100);
    }
    level = current;
  }
  function harvest(slots, stay=false) {
    const before = {...state};
    let n=0;
    for (const {f,p,pot} of slots) {
      if (!pot || !G.harvest(state,f,p)) continue;
      const origin = slot(f,p).getBoundingClientRect();
      if (n<12) fly(origin, $('#coins'), ui('coin'), n*45);
      n++;
    }
    if (!n) return;
    changed('harvest',stay);
    earn(before, n===1 ? 'Цветок на складе' : `На складе +${n}`);
  }
  function water(slots, includeTrees=false, stay=false) {
    const watered=[];
    const reviving=slots.filter(wiltedFlower).length;
    for (const {f,p} of slots) {
      if (!G.water(state,f,p)) continue;
      watered.push(slot(f,p));
    }
    if (includeTrees) state.trees.forEach((_,i)=>{
      if (G.waterTree(state,i)) watered.push($('#tree-'+i));
    });
    if (!watered.length) {
      if (allPots().some(({pot})=>pot && pot.end>Date.now()) || state.trees.some(t=>t && t.end>Date.now())) toast('Все растущие растения уже политы');
      else toast('Сейчас нечего поливать. Посадите цветы или дерево');
      return;
    }
    const learning = state.guide===3;
    changed('water',stay);
    watered.forEach(splash);
    if (!learning) toast(img('water')+(reviving?' Через минуту увядшие цветы снова распустятся':' Полив сократил оставшееся время вдвое'));
  }
  function plantMany(slots, ids) {
    let n=0;
    slots.forEach(({f,p},i)=>{
      if (!G.plant(state,f,p,ids[i])) return;
      n++;
      bounce(slot(f,p));
    });
    if (!n) return;
    const zoom = panel==='plant' && options.zoom;
    if (zoom) open('zoom',{f:options.f});
    else close();
    changed('plant');
    if (state.guide===3) notice.hidden = true;
    else toast(`${img('seeds')} Посажено ${n} · Полейте для быстрого роста`);
  }
  function clickPot(f,p) {
    const pot = state.floors[f].pots[p];
    const zoom = panel==='zoom';
    if (!pot) { open('plant',{f,p,mode:'one',zoom}); return; }
    const stage=G.flowerStage(pot);
    if (stage==='ready') { harvest([{f,p,pot}],zoom); return; }
    if (stage==='wilted' || !pot.watered) water([{f,p,pot}],false,zoom);
    else open('flower',{f,p});
  }
  function seedPicker() {
    const empty = free();
    if (!empty.length) {
      toast(G.readyCount(state) ? 'Сначала соберите распустившиеся цветы' : 'Все горшки заняты. Скоро можно будет собирать цветы!');
      return;
    }
    open('plant',{f:empty[0].f,p:empty[0].p,mode:'all'});
  }
  function placeOrder(i) {
    const order = state.guests[i];
    const locked = Object.keys(order.needs).find(id=>!G.available(state,id));
    if (locked) return open('seedShop',{focus:locked,from:'guests',back:{guest:i}});
    const missing = views.missing(state,order);
    const empty = free();
    if (missing.length && empty.length) return plantMany(empty.slice(0,missing.length),missing);
    const ready = allPots().filter(readyFlower);
    const needed = Object.entries(order.needs).flatMap(([id,n])=>
      ready.filter(({pot})=>pot.id===id).slice(0,Math.max(0,n-state.stock[id])));
    if (needed.length) harvest(needed,true);
    else if (!empty.length && ready.length) harvest(ready.slice(0,missing.length),true);
    else toast('Нужные цветы уже растут');
  }
  function plantBonus(id) {
    if (!G.flowers[id] || !G.available(state,id)) return;
    const waiting = allPots().find(s=>s.pot?.id===id && readyFlower(s));
    if (panel==='welcome' && waiting) {
      harvest([waiting],true);
      return;
    }
    if (!free().length && G.readyCount(state)) {
      const first=allPots().find(readyFlower);
      harvest([first]);
    }
    if (free().length) {
      plantMany(free().slice(0,1),[id]);
    } else if (allPots().some(wiltedFlower)) {
      toast('Оживите увядшие цветы лейкой и соберите урожай, чтобы освободить горшок');
    } else {
      const next=Math.min(...allPots().map(s=>s.pot.end));
      toast(`Все горшки заняты. Первый сбор через ${time(next-Date.now())}. Семена останутся в каталоге.`);
    }
  }
  function goToWelcome(i) {
    const goal=G.welcome(state)[i];
    if (!goal) return;
    switch(goal.kind) {
      case 'post': case 'seeds': return open('post');
      case 'display': return open('display',{place:Math.max(0,state.arranged.indexOf(false))});
      case 'cosmos': {
        if (!G.available(state,'cosmos')) return open('post');
        const growing=allPots().find(s=>s.pot?.id==='cosmos' && !readyFlower(s));
        if (!growing) return plantBonus('cosmos');
        close();
        return clickPot(growing.f,growing.p);
      }
      case 'build': return open('build');
      case 'fruit': {
        const grown=state.trees.findIndex(t=>t && !G.isDry(t) && t.end<=Date.now());
        const planted=state.trees.findIndex(t=>t && !G.isDry(t));
        return open('tree',{plot:grown>=0 ? grown : Math.max(0,planted)});
      }
      case 'order': return open('guests');
      case 'variety':
        if (G.readyCount(state)) return harvest(allPots(),true);
        if (free().length) return seedPicker();
        return open('album');
    }
  }
  function goToTask(i) {
    const kind = state.daily[i].kind;
    if (kind==='order') return open('guests');
    if (kind==='sell') return open('stock');
    close();
    if (kind==='butterfly') {
      bounce(bug);
      toast(bug.hidden ? 'Новая бабочка скоро прилетит' : 'Нажмите на голубую бабочку в саду');
    } else if (kind==='water') water(allPots(),true);
    else if (kind==='plant') seedPicker();
    else if (G.readyCount(state)) harvest(allPots());
    else if (free().length) seedPicker();
    else water(allPots(),true);
  }

  function tick() {
    if (G.tick(state)) {
      save();
      render();
      if (dialog.open) refreshPanel(true);
      if (!opening.open) rewardToday();
    }
    const wilted=$('#harvest').dataset.wilted;
    renderPlants();
    if (wilted!==$('#harvest').dataset.wilted && (panel==='workshop' || panel==='guests')) refreshPanel(true);
    if (nextBug && Date.now()>=nextBug) {
      bug.hidden = false;
      nextBug = 0;
      const positions = [[14,37],[80,27],[20,18],[76,15],[20,27]];
      const [x,y] = positions[state.album.butterflies%positions.length];
      bug.style.setProperty('--bx',x+'%');
      bug.style.setProperty('--by',y+'%');
      bounce(bug);
    }
    if (dialog.open) {
      if (panel==='zoom' && [...content.querySelectorAll('.floor-window')].some((button,p)=>
        button.dataset.phase!==G.flowerStage(state.floors[options.f].pots[p]))) refreshPanel(true);
      if (panel==='flower' && content.querySelector('[data-phase]').dataset.phase!==G.flowerStage(state.floors[options.f].pots[options.p])) refreshPanel(true);
      views.updateClock(content);
      if ((panel==='workshop' || panel==='drops') &&
          [...content.querySelectorAll('[data-mature]')].some(item=>item.dataset.mature<=Date.now())) refreshPanel(true);
    }
  }

  function finishStory() {
    opening.close();
    if (state.guide===-1) {
      state.guide=0;
      save();
      render();
      animate(house,[{opacity:0,translate:'0 7%'},{opacity:1,translate:'0 0'}],650);
      if (!onDisk) toast('Браузер блокирует сохранение. Игра продолжится до закрытия страницы');
    }
  }
  function followHint() {
    if (state.guide===1) return open('guests');
    if (state.guide===4) return open('seedShop');
    if (state.guide===3 && allPots().some(({pot})=>pot && !pot.watered && pot.end>Date.now())) {
      return water(allPots(),true);
    }
    if (G.readyCount(state)) harvest(allPots());
    else if (allPots().some(wiltedFlower)) water(allPots().filter(wiltedFlower));
    else seedPicker();
  }
  opening.addEventListener('cancel',e=>{ e.preventDefault(); finishStory(); });
  dialog.addEventListener('cancel',e=>{ e.preventDefault(); close(); });
  function dispatch(button) {
    if (menu.open) menu.close();
    if (button.dataset.open) { open(button.dataset.open); return; }
    const {action, id, f, p, mode} = button.dataset;
    const i = Number(id);
    const before = {...state};
    if (panel==='puzzle' && action?.startsWith('puzzle-')) {
      const done=puzzle.progress(state).done;
      const result=puzzle.act(state,action,id);
      if (puzzle.progress(state).done!==done) {
        changed(result?.sound||'reward',true);
        if ((done+1)%6===0) toast('Солнечная роса +1 · Загляните в мастерскую');
      } else {
        save();
        if (result?.sound) Sounds.play(result.sound);
        refreshPanel(action==='puzzle-stack');
      }
      if(result?.toast) toast(result.toast);
      return;
    }
    if (panel==='post' && action?.startsWith('post-')) {
      const rounds = state.post.rounds;
      const sound = post.act(button,state);
      if (state.post.rounds!==rounds) {
        changed(sound,true);
        if(state.post.rounds%3===0) toast('Солнечная роса +1 · Загляните в мастерскую');
      }
      else {
        save();
        if (sound) Sounds.play(sound);
        refreshPanel(action!=='post-next');
      }
      return;
    }
    switch(action) {
      case 'miniHelp': showInfo(false); break;
      case 'miniLetter': showInfo(true); break;
      case 'closeInfo': miniInfo.close(); break;
      case 'allGifts':
      case 'giftJob':
        state.workshop.focus=action==='allGifts'?null:i;
        save();
        refreshPanel();
        break;
      case 'craft':
        if (workshop.craft(state,i)) {
          changed('reward',true);
          content.scrollTop=0;
          earn(before,state.workshop.focus===i?'Подарок готов!':'Работа готова');
        }
        break;
      case 'craftSow': {
        const seeds=workshop.plan(state,i).flowers;
        const slots=free().slice(0,seeds.length);
        if(slots.length) plantMany(slots,seeds);
        break;
      }
      case 'craftHarvest': {
        const due=workshop.plan(state,i).harvest;
        const waiting=allPots().filter(s=>readyFlower(s) && (!due.length || due.includes(s.pot)));
        state.trees.forEach((t,index)=>{if (due.includes(t)) G.harvestTree(state,index)});
        if(waiting.length) harvest(waiting,true);
        else {changed('harvest',true); earn(before,'Плоды на складе');}
        break;
      }
      case 'craftTree': {
        const needed=workshop.plan(state,i).trees[0];
        const spare=state.trees.findIndex(t=>!t || G.isDry(t));
        const plot=spare>=0 ? spare : Math.max(0,state.trees.findIndex(t=>!workshop.jobs[i].needs[t.id]));
        open('tree',{plot,required:needed,replace:Boolean(state.trees[plot])});
        break;
      }
      case 'useDrop':
        if(workshop.useDrop(state,id)){
          changed('harvest',true);
          earn(before,'На складе');
        }else refreshPanel();
        break;
      case 'plantBonus': plantBonus(id); break;
      case 'revive': water(allPots().filter(wiltedFlower),false,true); break;
      case 'seedShop': {
        const card = button.closest('[data-guest]');
        open('seedShop',{focus:id,from:panel,back:card ? {guest:card.dataset.guest} : options});
        break;
      }
      case 'backSeeds': open(options.from,options.back); break;
      case 'buySeeds':
        if (G.buySeeds(state,id)) {
          const {from,back}=options;
          changed('reward',!from);
          if (from) open(from,from==='plant'?{...back,filter:'all',focus:id}:back);
          toast(img('seeds')+' '+G.flowers[id].name+' · Теперь можно сажать бесплатно!');
        }
        break;
      case 'goWelcome': goToWelcome(i); break;
      case 'claimWelcome':
        if (G.claimWelcome(state,i)) {
          changed('reward',true);
          content.scrollTop=0;
          earn(before,state.welcome===8?'Праздничные флажки открыты!':'Новоселье');
        }
        break;
      case 'nextStory':
        if (opening.dataset.step==='0') manor.showStory(1);
        else finishStory();
        break;
      case 'skipStory': finishStory(); break;
      case 'replay':
        close();
        manor.showStory();
        break;
      case 'guide': followHint(); break;
      case 'skipGuide':
        state.guide=5;
        save();
        render();
        break;
      case 'close': close(); break;
      case 'showMenu':
        menuToggle.setAttribute('aria-expanded','true');
        menu.showModal();
        break;
      case 'closeMenu': break;
      case 'display': open('display',{place:i}); break;
      case 'arrange': {
        const index=options.place;
        if (!G.arrange(state,index,id || null)) break;
        close();
        changed('decor');
        bounce(document.querySelectorAll('.windowBox')[index]);
        toast(id ? 'Цветы останутся у входа даже после сбора' : 'Кашпо свободно');
        break;
      }
      case 'tree': open('tree',{plot:i}); break;
      case 'replaceTree':
        options.replace=true;
        refreshPanel();
        break;
      case 'plantTree': {
        const index=options.plot;
        const replace=options.replace || G.isDry(state.trees[index]);
        if ((replace ? G.replaceTree : G.plantTree)(state,index,id)) {
          close();
          changed('plant');
          bounce($('#tree-'+index));
          toast('Дерево посажено. Полейте, чтобы ускорить рост');
        }
        break;
      }
      case 'waterTree':
        if (G.waterTree(state,i)) {
          changed('water',true);
          toast('Урожай созреет вдвое быстрее');
        }
        break;
      case 'harvestTree':
        if (G.harvestTree(state,i)) {
          changed('harvest',true);
          earn(before,G.trees[state.trees[i].id].fruit+' на складе');
        }
        break;
      case 'chapter':
        options.chapter=i;
        refreshPanel();
        break;
      case 'chapterFlower': {
        const growing=allPots().filter(s=>s.pot?.id===id).sort((a,b)=>a.pot.end-b.pot.end)[0];
        if (!growing) return plantBonus(id);
        close();
        clickPot(growing.f,growing.p);
        break;
      }
      case 'claimChapter':
        if (G.claimChapter(state,i)) {
          options.chapter=i;
          changed(i===6?'level':'reward',true);
          earn(before,i===6 ? 'Фонарики зажглись!' : 'Глава завершена');
        }
        break;
      case 'pot': clickPot(+f,+p); break;
      case 'zoom': open('zoom',{f:id==null?state.floors.length-1:i}); break;
      case 'care': clickPot(options.f,+p); break;
      case 'tend': {
        const {f,p}=options;
        close();
        clickPot(f,p);
        break;
      }
      case 'water': water(allPots(),true); break;
      case 'main':
        if (G.readyCount(state)) harvest(allPots());
        else if (allPots().some(wiltedFlower)) water(allPots().filter(wiltedFlower));
        else if (free().length) seedPicker();
        else open('post');
        break;
      case 'mode': options.mode=mode; refreshPanel(); break;
      case 'seedFilter': options.filter=id; refreshPanel(); break;
      case 'seed': {
        let slots = free();
        if (options.mode==='floor') slots = slots.filter(s=>s.f===options.f);
        if (options.mode==='one') slots = [{f:options.f, p:options.p}];
        plantMany(slots,id==='mix' ? G.blend(state,slots.length) : slots.map(()=>id));
        break;
      }
      case 'build':
        if (G.build(state)) {
          close();
          changed('build');
          animate(house,[{scale:'.9 .8'},{scale:'1 1.03'},{scale:1}],650);
          toast(`${img('home')} ${state.floors.length}-й этаж готов! Ещё 5 горшков`);
        }
        break;
      case 'floor': options.floor=i; refreshPanel(); break;
      case 'decorate': {
        const floor = options.floor || 0;
        if (G.decorate(state,floor,i)) {
          close();
          changed('decor');
          if (i) animate($('#floor-'+floor+' img'),[{translate:'0 -28%',opacity:0},{translate:'0 0',opacity:1}],500);
          toast(i ? `${floor+1}-й этаж · ${views.decorNames[i]}` : 'Декор снят и останется в коллекции');
        }
        break;
      }
      case 'sell':
        if (G.sell(state,id,mode==='all'?state.stock[id]:1)) {
          changed('coin',true);
          earn(before,'Продано');
        }
        break;
      case 'task': goToTask(i); break;
      case 'order': placeOrder(i); break;
      case 'swapGuest':
        if ((state.guide===5 || state.guests[i].request) && G.swapGuest(state,i)) changed('tap',true);
        break;
      case 'deliver':
        if (G.deliver(state,i)) { changed('reward',true); earn(before,'Заказ выполнен!'); }
        break;
      case 'claim':
      case 'medal': {
        const ok = action==='claim' ? G.claim(state,i) : G.claimAchievement(state,i);
        if (ok) {
          changed('reward',true);
          earn(before,before.taskSet!==state.taskSet ? 'Новый список дел!' : 'Награда');
        }
        break;
      }
      case 'catch':
        if (!bug.hidden && G.catchButterfly(state)) {
          fly(bug.getBoundingClientRect(),$('#coins'),ui('coin'));
          bug.hidden = true;
          nextBug = Date.now()+11000;
          changed('butterfly');
          earn(before,'Бабочка!');
        }
        break;
      case 'pet':
        bounce(cat);
        if (G.petCat(state)) {
          fly(cat.getBoundingClientRect(),$('#gems'),ui('gem'));
          changed('cat');
          earn(before,'Подарок от Рыжика');
        } else {
          Sounds.play('cat');
          toast('Мур-р! Рыжик рад, что вы рядом');
        }
        break;
      case 'switch':
        prefs[id] = !prefs[id];
        syncOptions();
        save();
        refreshPanel(true);
        break;
    }
  }
  document.addEventListener('click',event=>{
    if (event.target===miniInfo) { miniInfo.close(); return; }
    if (event.target===menu) { menu.close(); return; }
    if (event.target===dialog) { close(); return; }
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    Sounds.unlock();
    Sounds.play('tap');
    tick();
    if (button.isConnected) dispatch(button);
  });
  document.addEventListener('visibilitychange',()=> { if (!document.hidden) tick(); });
  window.addEventListener('storage',event=>{
    if (event.key!==STORAGE || !event.newValue) return;
    state = G.load(event.newValue);
    restoreActivities();
    level = G.level(state).number;
    if (menu.open) menu.close();
    if (dialog.open) close();
    if (state.guide===-1) manor.showStory();
    else if (opening.open) opening.close();
    render();
  });
  for (let i=0;i<18;i++) {
    const petal = el('i','');
    petal.style.left = `${Math.random()*100}%`;
    petal.style.animationDuration = `${10+Math.random()*12}s`;
    petal.style.animationDelay = `${Math.random()*-21}s`;
    petal.style.scale = .5+Math.random()*.7;
    $('#petals').append(petal);
  }
  syncOptions();
  render();
  save();
  if (state.guide===-1) manor.showStory();
  else if (!onDisk) toast('Сохранения недоступны. Игра продолжится до закрытия страницы');
  else if (seenBonus!==state.day) {
    if (saved && state.day!==readDay(saved)) rewardToday();
    const start = $('#door').getBoundingClientRect();
    fly(start,$('#coins'),ui('coin'),180);
    fly(start,$('#gems'),ui('gem'),410);
  }
  function readDay(raw) {
    try { return JSON.parse(raw)?.day; } catch { return ''; }
  }
  setInterval(()=>{ if (!document.hidden) tick(); },500);
})();
