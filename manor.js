'use strict';

window.makeManor = function makeManor({G, img, scene, plantImg, time}) {
  const $ = sel => document.querySelector(sel);
  const opening = $('#opening');
  const story = [
    {
      picture:'lantern', title:'Как появилась «Росинка»', next:'Что было дальше?',
      line:'Когда почта закрылась, бабушка Роза расставила на её окнах горшки с цветами. Соседи приносили семена со всей округи. Так выросла «Росинка». Летом на праздник здесь собиралась вся деревня. А первый фонарик бабушка доверяла зажигать мне.'
    },
    {
      picture:'key', title:'Ключ от дома', next:'Вернуться в усадьбу',
      line:'В посылке от бабушки я нашла ключ, садовый дневник и записку. «Внучка, на окнах снова зацвели ромашки. Собери соседей на Праздник фонариков, как в детстве. А в мастерской я оставила тебе свои рецепты. Рыжик уже ждёт!»'
    }
  ];
  function showStory(step = 0) {
    const page = story[step];
    opening.dataset.step = step;
    $('#memory').src = scene(page.picture);
    $('#part').textContent = step ? 'Наши дни' : 'Много лет назад';
    $('#storyTitle').textContent = page.title;
    $('#storyLine').textContent = page.line;
    $('#opening .action span').textContent = page.next;
    if (!opening.open) opening.showModal();
  }

  function parlor() {
    return {
      icon:'home', name:'Гостиная',
      html:`<div class="parlor"><img src="${scene('parlor')}" alt="Гостиная старой почты">
        <div>${[['guests','Письма'],['journal','Дневник'],['gift','Подарки']].map(([id,label])=>
          `<button data-open="${id}"><span>${label}</span></button>`).join('')}</div>
      </div>
      <p class="hint">На столе ждут письма гостей, бабушкин дневник и подарок за вход.</p>`
    };
  }
  function display(s, place) {
    const chosen = s.display[place];
    const found = Object.keys(G.flowers).filter(id=>s.album.picked[id]);
    return {
      name:'Цветы у входа', icon:'decor',
      html:`<div class="boxRow">${s.display.map((id,i)=>
          `<button class="tile" data-action="display" data-id="${i}" aria-pressed="${i===place}">
            <img src="${id?plantImg(id):scene('box')}" alt="${id?G.flowers[id].name:'Пусто'}">
            <span>Кашпо ${i+1}</span></button>`).join('')}</div>
        <p class="hint">Любые цветы из альбома можно поставить под окнами бесплатно. Они останутся здесь после сбора урожая.</p>
        ${found.length ? `<div class="keepsakes">${found.map(id=>
          `<button class="tile" data-action="arrange" data-id="${id}" aria-pressed="${id===chosen}">
            <img src="${plantImg(id)}" alt=""><span>${G.flowers[id].name}</span></button>`).join('')}</div>` :
          '<p class="tile">Соберите первый цветок на верхнем этаже, и он появится здесь.</p>'}
        ${chosen ? '<button data-action="arrange" data-id="" class="link tile">Освободить кашпо</button>' : ''}`
    };
  }

  // Крыша, один повторяемый ряд из пяти окон и вход. Размеры в пикселях villa.webp.
  function buildHouse(count,house,cat) {
    const width = 1610, roof = 275, pitch = 268;
    const ground = roof + count*pitch;
    const height = 977 + (count-1)*pitch;
    const x = n => 100*n/width+'%';
    const y = n => 100*n/height+'%';
    house.style.setProperty('--ratio', width/height);
    const art = scene('villa');
    function slice(start,end,offset) {
      return `<div class="slice" style="top:${y(offset)};height:calc(${y(end-start)} + .6px)">
        <img src="${art}" alt="" style="top:${-100*start/(end-start)}%"></div>`;
    }
    let html = slice(0,roof,0);
    for (let f=count-1; f>=0; f--) {
      const row = ground - pitch*(f+1);
      html += slice(roof,roof+pitch,row);
      html += `<section class="room" id="floor-${f}" aria-label="Цветочный этаж ${f+1}" style="top:${y(row)};height:${y(pitch)}">
        <div class="garland" aria-hidden="true" hidden></div>
        ${Array.from({length:5},(_,p)=>`<button class="pot" id="slot-${f}-${p}" data-action="pot" data-f="${f}" data-p="${p}"
          style="left:${x(204+301.5*p)};--shift:${-(f*5+p)*.69}s"></button>`).join('')}</section>`;
    }
    html += slice(roof+pitch,977,ground);
    html += `<button id="door" data-open="parlor" title="Войти в гостиную" aria-label="Войти в гостиную">
      <span>Войти</span></button>`;
    html += `<button id="mailbox" data-open="post" title="Цветочная почта · Найти пары открыток" aria-label="Цветочная почта · Найти пары открыток">
      ${img('mailbox')}<span>Почта</span></button>`;
    html += [251,491,1119,1360].map((center,i)=>
      `<button class="windowBox" style="left:${x(center)}" data-action="display" data-id="${i}">
        <span></span><img src="${scene('box')}" alt=""></button>`).join('');
    html += `<div id="lights" aria-hidden="true">${[52,354,656,954,1256,1558].map((center,i)=>
      `<i style="left:${x(center)};animation-delay:${-i*.7}s">${img('light')}</i>`).join('')}</div>`;
    house.innerHTML = html;
    house.append(cat);
  }

  function facade(s) {
    const night = s.chapters.includes(6);
    $('#game').classList.toggle('festival',night);
    document.querySelectorAll('.windowBox').forEach((box,i)=>{
      const id = s.display[i];
      if (box.dataset.flower===(id || 'empty')) return;
      box.dataset.flower = id || 'empty';
      const text = id ? G.flowers[id].name+' · Изменить' : 'Украсить окно';
      box.title = text;
      box.setAttribute('aria-label', `Кашпо ${i+1}. ${text}`);
      box.firstElementChild.innerHTML = id ? [1,2,3].map(()=>`<img src="${plantImg(id)}" alt="">`).join('') : '';
    });
  }

  function timer(ms) {
    if (ms<60000) return Math.ceil(ms/1000)+'с';
    if (ms<3600000) return Math.ceil(ms/60000)+'м';
    const minutes = Math.ceil(ms/60000);
    return Math.floor(minutes/60)+'ч'+(minutes%60 || '');
  }
  function orchard(s, now) {
    const locked = !Object.keys(G.trees).some(id=>G.available(s,id));
    s.trees.forEach((tree,i)=>{
      const node = $('#tree-'+i);
      const dry = G.isDry(tree);
      const full = tree && !dry && tree.end<=now;
      const small = tree && tree.picked===0 && G.progress(tree,now)<.45;
      const stage = !tree ? 'plot' : dry ? 'dry' : full ? tree.id : small ? 'sapling' : 'tree';
      const key = [stage,tree?.id,tree?.watered,locked].join('/');
      if (node.dataset.key!==key) {
        node.dataset.key = key;
        node.dataset.stage = stage;
        const text = dry ? 'Заменить' : tree ? (full ? 'Собрать' : '') : locked ? 'Ур. '+G.trees.apple.level : 'Дерево';
        const title = tree ? G.trees[tree.id].name+' · '+(dry?'Дерево засохло. Заменить':full?'Собрать урожай':'Уход за деревом') :
          locked ? 'Плодовый сад с уровня '+G.trees.apple.level : 'Посадить дерево';
        node.setAttribute('aria-label',title+' · участок '+(i+1));
        node.title = title;
        node.innerHTML = `<img src="${tree?plantImg(stage):scene('plot')}" alt="">
          ${tree?'':locked?'<i class="plot-lock"></i>':'<i class="plus"></i>'}<span class="treeLabel">${text}</span>`;
        node.classList.toggle('locked',locked);
        node.classList.toggle('ready',Boolean(full));
        node.classList.toggle('wet',!dry && Boolean(tree?.watered));
      }
      if (tree && !full && !dry) {
        const label = node.querySelector('.treeLabel');
        const text = time(tree.end-now);
        if (label.textContent!==text) label.textContent = text;
      }
    });
  }

  const lessons = [
    ['Первый букет','Нажмите «Собрать всё» для первого букета.','#harvest'],
    ['Письмо от Аси','Загляните в «Гости» и отдайте букет Асе.','.rail [data-open="guests"]'],
    ['Новые ростки','Нажмите «Посадить» и выберите смесь.','#harvest'],
    ['Время полива','Нажмите «Полить» для быстрого роста.','#water'],
    ['Новый сорт','Откройте «Семена» и купите новый сорт.','.rail [data-open="seedShop"]']
  ];
  // Рамка охватывает саму кнопку, в том числе при повороте и смене высоты панелей Safari.
  const spot = $('#guideSpot');
  function positionSpot() {
    const target = $('#game .guided');
    spot.hidden = !target;
    if (!target) return;
    const {left,top,width,height} = target.getBoundingClientRect();
    spot.classList.toggle('shortcut',Boolean(target.closest('.rail')));
    Object.assign(spot.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
  }
  window.addEventListener('resize',positionSpot);
  document.fonts.ready.then(positionSpot);
  function hints(s) {
    const guide = $('#guide');
    const step = s.guide;
    const lesson = lessons[step];
    guide.hidden = !lesson;
    let [title,line,selector] = lesson || [];
    if (step===0 && !G.readyCount(s)) {
      if (s.floors.some(room=>room.pots.some(p=>G.flowerStage(p)==='wilted'))) {
        line='Цветы увяли. Нажмите «Оживить» и подождите минуту.';
      } else {
        line='Когда цветы распустятся, соберите их для Аси.';
      }
    }
    if (step===2 && G.readyCount(s)) line = 'Соберите цветы, затем выберите «Посадить».';
    if (step===3 && !s.floors.some(room=>room.pots.some(p=>p && !p.watered && p.end>Date.now()))) {
      line = 'Посадите ещё цветы и полейте, пока они растут.';
      selector = '#harvest';
    }
    if (guide.dataset.key===String(line)) return;
    guide.dataset.key = line;
    $('#game .guided')?.classList.remove('guided');
    if (lesson) {
      $('#lesson').innerHTML = `<b>${title} <small>${step+1} / 5</small></b><span>${line}</span>`;
      $(selector).classList.add('guided');
    }
    positionSpot();
  }

  return {showStory,parlor,display,buildHouse,facade,orchard,timer,hints,positionSpot};
};
