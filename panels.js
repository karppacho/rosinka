'use strict';
window.makePanels = function makePanels(helpers) {
  const {G,img,plantImg,scene,num,time} = helpers;
  const species = Object.entries(G.flowers);
  const trees = Object.entries(G.trees);
  const crops = [...species, ...trees];
  const decorNames = ['Без украшений','Лунные огоньки','Розовый бал','Глициния','Флажки новоселья'];
  const clients = [
    {name:'Ася',pic:'florist', lines:[
      'Соберу букет для витрины. Пусть все узнают, что «Росинка» снова открыта!',
      'Сплетём венок на дверь цветочной лавки?',
      'У Льва с женой годовщина. Приготовим им сюрприз?',
      'Хочу поставить у калитки кувшин с цветами.',
      'Ребята ждут меня на лугу. Будем плести венки!'
    ]},
    {name:'Дедушка Лев',pic:'grampa', lines:[
      'У нас с бабушкой сегодня свидание в саду.',
      'Расставлю цветы на веранде перед чаепитием.',
      'Засушу пару цветков для гербария.',
      'У внучки первый концерт. Поможешь с букетом?',
      'Подарю весенние цветы соседкам.'
    ]},
    {name:'Пекарь Макс',pic:'baker', lines:[
      'В пекарне открылась летняя терраса. Украсим её?',
      'К нашей вывеске так и просится букет.',
      'Нужен маленький букет к праздничному торту.',
      'Поставлю букет на прилавок возле круассанов.',
      'Хочу порадовать команду после утренней смены.'
    ]}
  ];
  // Записи идут в том же порядке, что и цели в Garden.chapters.
  const story = [
    {
      title:'Почта открыта', pic:'guests',
      text:'Между страницами дневника лежат два конверта. На каждом бабушкиной рукой выведено «Приглашаем на Праздник фонариков». Осталось привязать их к первым букетам.',
      hint:'Загляните к гостям. Кнопка «Посадить» подберёт цветы для заказа.',
      after:'За калиткой уже шепчутся о празднике. Ася бежит к нам с запиской от Макса.'
    },
    {
      title:'Письмо из пекарни', pic:'baker',
      text:'Ася принесла записку с запахом корицы. «Нашёл рецепт пирога твоей бабушки! Для начинки она брала первые спелые плоды из сада. Наберём парочку? Твой сосед Макс».',
      hint:`Со ${G.trees.apple.level}-го уровня посадите у дома яблоню за ${G.trees.apple.cost} монет. Одного дерева хватит на ${G.treeLimit} урожаев.`,
      after:'Под золотистой корочкой булькает начинка. Макс вырезал в тесте окошки, совсем как у «Росинки».'
    },
    {
      title:'Огонёк за холмом', pic:'grampa',
      text:'Дедушка Лев принёс старый медный фонарь. «Я столько лет развозил почту! Стоило выехать из леса, и уже видел огонёк Розы в окошке третьего этажа».',
      hint:'Откройте ещё один ряд окон. На стройку можно заработать заказами и продажей урожая.',
      after:'Лев поднял фонарь к окошку и помахал нам шляпой. Теперь дорогу к дому найдёт каждый!'
    },
    {
      title:'Бумажная лилия', pic:'florist',
      text:'Ася достала из кармана бумажный фонарик в форме цветка. Один лепесток помялся. «Роза учила меня складывать их по живым лилиям. Давай попробуем?»',
      hint:'Лилия распустится за '+duration(G.flowers.lily.seconds)+'. Если полить её сразу, хватит и '+duration(G.flowers.lily.seconds/2)+'.',
      after:'Ася расправила лепестки. Внутри фонарика виден почтовый штемпель. Вот куда шли старые конверты!'
    },
    {
      title:'Гирлянды Рыжика', pic:'decor',
      text:'Рыжик вынырнул из корзины с лентой на хвосте. За ним по ступенькам тянутся гирлянды, целых три мотка! Успеем украсить окна, пока он спит?',
      hint:'В «Декоре» выберите этаж и повесьте гирлянду. Повторите ещё на двух этажах.',
      after:'Каждое окно теперь в нарядной рамке. Рыжик получил собственную ленту. Золотую!'
    },
    {
      title:'Секрет гербария', pic:'album',
      text:'На развороте с отпечатками лепестков лежит засушенная маргаритка. Рядом мелко написано «Собери двенадцать разных цветов, и я открою тебе секрет самого редкого из них».',
      hint:'Сверьтесь с альбомом. Там отмечены все виды, которые вы когда-либо собирали.',
      after:'Из переплёта выпал рисунок цветка с серебряным месяцем и подписью «Лунный цветок».'
    },
    {
      title:'Праздник фонариков', pic:'light',
      text:'У ворот собралась вся деревня. В конце тетради бабушка написала про маленькую хитрость лунного цветка. Он копит солнечный свет и делится им с фонариками.',
      hint:'Лунный цветок распустится за '+duration(G.flowers.moon.seconds)+'. После сбора вернитесь сюда, чтобы зажечь огни на фасаде.',
      after:'Во всех окнах зажглись огоньки. Лев поднимает свой фонарь, Макс режет пирог, а на пороге «Росинки» уже ждут новые гости. С праздником!'
    }
  ];
  const money = (key,n,add=false) => {
    const label = {coin:'Монеты',gem:'Кристаллы',star:'Опыт'}[key];
    return `<span class="amount">${img(key,label)}${add?'+':''}${num(n)}</span>`;
  };
  function rewards({coins,gems,xp}, add=false) {
    return `<span class="reward">${coins>0?money('coin',coins,add):''}${gems>0?money('gem',gems,add):''}${xp>0?money('star',xp,add):''}</span>`;
  }
  const action = (act,id,text,color='',attrs='') =>
    `<button class="action ${color}" data-action="${act}" data-id="${id}" ${attrs}><span>${text}</span></button>`;
  const link = (panel,text,icon=panel) =>
    `<button class="link tile" data-open="${panel}">${img(icon)}<span>${text}</span><b>›</b></button>`;
  const plant = id => `<img class="mini-pot" src="${plantImg(id)}" alt="${(G.flowers[id] || G.trees[id]).name}">`;
  function duration(seconds) {
    return [
      [Math.floor(seconds/3600),'ч'],[Math.floor(seconds%3600/60),'мин'],[seconds%60,'с']
    ].filter(([n])=>n).map(([n,unit])=>n+' '+unit).join(' ');
  }
  const msg = text => `<p class="hint">${text}</p>`;
  const counter = (n,m) => `<b class="counter ${n>=m?'complete':''}">${n} / ${m}</b>`;
  const meter = (n,m) => `<div class="meter"><i style="width:${Math.min(100,n*100/m)}%"></i></div>`;
  const row = html => `<div class="row">${html}</div>`;
  const book = (name,icon,html)=>({name,icon,html});
  const positions = state => state.floors.flatMap(f=>f.pots).filter(Boolean);
  const postSeeds = species.filter(([,fl])=>fl.round);
  function welcomeLink(state) {
    const goal = G.welcome(state)[state.welcome];
    if (!goal) return link('post','Сыграть на цветочной почте','mailbox');
    const label = goal.count>=goal.goal ? 'Забрать награду' : goal.name;
    return `<button class="link tile housewarming" data-open="welcome">${img('mailbox')}<span>Новоселье · ${state.welcome} из 8<small>${label}</small></span><b>›</b></button>`;
  }
  function welcomeView(state) {
    const goals = G.welcome(state);
    const current = goals[state.welcome];
    const count = state.welcome;
    const tips = {
      post:['На старой почте перепутались открытки. Поможем бабушке найти пары? За первый раунд она пришлёт семена космеи.','Найти пары'],
      display:['Пусть соседи видят, что в доме снова кто-то живёт. Поставьте цветы из альбома в два разных кашпо у двери.','Украсить окно'],
      cosmos:['Космея любит солнце. Посадите её на окне и сразу полейте. Через полминуты она зацветёт.','К космее'],
      build:['Места на окнах мало. Заберите награды за заказы, главу и задания, чтобы надстроить этаж.','Строить'],
      fruit:[`Яблоня открывается на уровне ${G.trees.apple.level}. Саженец стоит ${G.trees.apple.cost} монет. Снимите для Макса спелый плод с любого дерева.`,'В сад'],
      order:['Соседи прислали заказы к новоселью. Цветы для каждого букета можно посадить прямо из письма.','К гостям'],
      seeds:['Найдите все пары в шести раундах, чтобы получить три пакетика семян от бабушки.','На почту'],
      variety:['В альбом попадут любые шесть видов, включая те, что прислала бабушка.','К цветам']
    };
    const [tip,cta] = tips[current?.kind] || [];
    const complete = current && current.count===current.goal;
    const seeds = postSeeds.map(([id,item])=>`<div class="${G.available(state,id)?'earned':''}">
      ${plant(id)}<strong>${item.name}</strong><small>${G.available(state,id)?'✓ В каталоге':'Раунд '+item.round}</small></div>`).join('');
    const step = current ? `<article class="welcome-goal tile">
      <b>Дело ${count+1} из ${goals.length} · ${current.count} / ${current.goal}</b>
      <h2>${current.name}</h2>
      ${complete ? '' : `<p>${tip}</p>`}
      ${row('Награда '+rewards(current))}
      ${complete ? action('claimWelcome',count,'Забрать награду','green big') : action('goWelcome',count,cta,'green big')}
      </article>` :
      `<article class="welcome-goal tile"><h2>С новосельем!</h2><p>На крыльце уже пахнет пирогом. Соседи подарили вам флажки для всех этажей. Их можно повесить бесплатно в разделе «Декор».</p>
        <button data-open="decor" class="action big"><span>К украшениям</span></button></article>`;
    return book('Новоселье','home',`
      <div class="welcome-progress" aria-label="Готово ${count} из 8">${goals.map((goal,i)=>`<i class="${goal.claimed?'done':!goal.locked?'active':''}">${goal.claimed?'✓':i+1}</i>`).join('')}</div>
      ${step}
      <button class="post-collection tile" data-open="post">
        <span>Цветочная почта · ${state.post.rounds ? 'Раунд '+(state.post.rounds+1) : 'Играть'} ›</span>
        <div>${seeds}</div>
      </button>
      <div class="welcome-gift"><img src="${scene('decor4')}" alt="">
        <b>${current?'За все 8 дел — праздничные флажки':'Флажки открыты для всех этажей'}</b>
        ${current?msg('Выполняйте дела в любом порядке, а награды забирайте по очереди.'):''}</div>
      ${goals.slice(count+1).map((goal,j)=>`<button class="welcome-next tile" data-action="goWelcome" data-id="${count+1+j}">
        <span>${count+2+j}. ${goal.name}</span><b>${goal.count===goal.goal?'✓':goal.count+' / '+goal.goal+' ›'}</b></button>`).join('')}
      ${link('journal','Дневник Розы')}`);
  }

  function journalView(state,{chapter}={}) {
    const pages = G.chapters(state);
    const first = Math.min(state.chapters.length,pages.length-1);
    const index = chapter ?? first;
    const page = pages[index], entry = story[index];
    const next = pages[index+1];
    const ready = !page.locked && page.count>=page.goal;
    const section = {
      order:['guests','К гостям'],build:['build','Строить'],decor:['decor','Украсить дом'],
      variety:['album','В альбом']
    }[page.kind];
    let cta = '';
    if (page.claimed) {
      if (next) cta = action('chapter',index+1,`Глава ${next.number} · ${story[index+1].title} ›`,'green');
      else cta = link('workshop','Сделать подарок для соседей','craft-basket')+link('puzzle','Заглянуть в цветочную лавку','craft-can');
    } else if (page.locked) {
      cta = msg('Заберите награду за предыдущую главу. Выполненные цели сохранятся.')+
        action('chapter',first,`К главе ${first+1}`,'blue');
    } else if (ready) cta = action('claimChapter',index,next?'Забрать награду':'Зажечь фонарики','green big');
    else if (section) cta = `<button class="action blue" data-open="${section[0]}"><span>${section[1]}</span></button>`;
    else if (page.kind==='fruit') {
      const live = state.trees.findIndex(t=>t && !G.isDry(t));
      const ripe = state.trees.findIndex(t=>t && !G.isDry(t) && t.end<=Date.now());
      const plot = ripe>=0 ? ripe : live>=0 ? live : Math.max(0,state.trees.indexOf(null));
      cta = action('tree',plot,'К деревьям','blue');
    }
    else if (page.kind==='lily' || page.kind==='moon') {
      const planted = positions(state).some(p=>p.id===page.kind);
      cta = G.available(state,page.kind) ? action('chapterFlower',page.kind,planted?'К цветку':'Посадить цветок','blue')
        : action('seedShop',page.kind,'К семенам · '+money('coin',G.flowers[page.kind].seedCost),'gold');
    }

    return book('Дневник Розы','journal',`
      <div class="split"><strong>Праздник фонариков</strong><span>Готово ${state.chapters.length} / ${pages.length}</span></div>
      <div class="page-tabs">${pages.map((t,i)=>`
        <button data-action="chapter" data-id="${i}" aria-label="Глава ${t.number}${t.claimed?', пройдена':t.locked?', пока закрыта':''}" aria-pressed="${i===index}" class="${t.claimed?'finished':t.locked?'later':'current'}">${t.number}</button>`).join('')}</div>
      <article class="page-story tile">
        <div class="entry-banner">
          <div><b>Глава ${page.number} ${page.claimed?'· Готово':''}</b><h2>${entry.title}</h2></div>
          ${img(entry.pic)}
        </div>
        ${!page.locked?`<p>${entry.text}</p>`:''}
        ${page.claimed?`<p class="postscript">${entry.after}</p>`:!page.locked?`
          <div class="chapter-task">
            <strong>${page.name}</strong>
            <div class="progress">${meter(page.count,page.goal)}${counter(page.count,page.goal)}</div>
            ${ready?'':msg(entry.hint)}
            ${row('Награда '+rewards(page))}
          </div>`:''}
        <div class="chapter-cta">${cta}</div>
      </article>
      <div class="new-crops"><strong>Из гербария Розы</strong>
        <div>${crops.filter(([,item])=>item.group===page.number).map(([id,item])=>`<div>${plant(id)}<b>${item.name}</b></div>`).join('')}</div>
      </div>
      ${link('gift','Подарки за вход')}`);
  }

  function treeProgress(state) {
    const next = trees.find(([id])=>!G.available(state,id));
    if (!next) return '';
    const [id,tree] = next;
    const left = G.xpForLevel(tree.level)-state.xp;
    return `<button class="link tile tree-next" data-open="tasks">${plant(id)}
      <span>${tree.name} · уровень ${tree.level}<small>Осталось ${num(left)} опыта · К заданиям</small></span><b>›</b></button>`;
  }
  function treeView(state,{plot=0,replace=false,required}={}) {
    const tree = state.trees[plot];
    const dry = G.isDry(tree);
    const title = (plot?'Правый':'Левый')+' участок';
    if (tree && !dry && !replace) {
      const def = G.trees[tree.id];
      const last = tree.picked===G.treeLimit-1;
      return book(title,'seeds',`
        <article class="tree-status tile">
          ${plant(tree.id)}
          <h2>${def.name}</h2>
          <strong>${def.fruit} · созревают за ${duration(def.seconds)}</strong>
          <div class="tree-count ${last?'last':''}">
            <b>Собрано ${tree.picked} из ${G.treeLimit} урожаев</b>
            ${last?'<strong>Последний урожай</strong>':''}
          </div>
          ${row('За сбор '+rewards(def,true))}
          <div class="progress" data-tree-start="${tree.start}" data-tree-end="${tree.end}">${meter(0,1)}<b></b></div>
          ${action('harvestTree',plot,'Собрать','green big',`data-date="${tree.end}"`)}
          ${!tree.watered?`<div data-tree-water>${action('waterTree',plot,'Полить','blue')}</div>`:''}
        </article>
        ${msg(last?'Снимите последний плод. Затем дерево засохнет, и на его месте можно будет посадить новое.':
          `Дерево даёт ${G.treeLimit} урожаев. После каждого сбора полив снова вдвое ускоряет созревание плодов.`)}
        ${link('stock','На склад','crate')}
        <button class="change-tree" data-action="replaceTree" data-id="${plot}">Заменить дерево</button>`);
    }
    const locked = !trees.some(([id])=>G.available(state,id));
    const replacing = tree && !dry;
    const short = trees.some(([id,item])=>G.available(state,id) && (!replacing || tree.id!==id) && state.coins<item.cost);
    return book(locked?'Плодовый сад':title,'seeds',`
      ${locked?treeProgress(state):''}
      ${dry?`<p class="tree-warning tile"><strong>${G.trees[tree.id].name} засохла.</strong> Все ${G.treeLimit} урожаев собраны. Выберите новый саженец.</p>`:
        replacing?`<p class="tree-warning tile">При замене пропадёт несобранный урожай. За новый саженец нужно заплатить.</p>
        ${action('tree',plot,'Оставить как есть','blue')}`:
        locked ? msg('Собирайте цветы, выполняйте заказы и забирайте награды за задания. С опытом откроются оба участка у дома.') :
        msg(`Каждый саженец даёт ${G.treeLimit} урожаев. Затем дерево засыхает и можно посадить новое.`)}
      ${required?msg(`В мастерскую нужны плоды · ${G.trees[required].fruit}`):''}
      <div class="split tree-balance"><strong>Саженцы</strong><span>У вас ${money('coin',state.coins)}</span></div>
      <div class="catalog saplings">${trees.map(([id,item])=>{
        const own = replacing && id===tree.id;
        const closed = !G.available(state,id);
        const gap = item.cost-state.coins;
        const note = own?'Уже растёт':closed?'Уровень '+item.level:gap>0?'Не хватает '+money('coin',gap):'';
        return `<button class="seed tile ${closed?'locked':''}" data-action="plantTree" data-id="${id}" ${note?'disabled':''}>
          ${required===id?'<b class="new-label">Для подарка</b>':''}
          ${plant(id)}<strong>${item.name}</strong><span>${item.fruit} · ${duration(item.seconds)}</span>
          ${rewards(item,true)}
          <b class="sapling-price">${note?'Цена':replacing?'Заменить':'Посадить'} ${money('coin',item.cost)}</b>
          ${note?`<small>${note}</small>`:''}
        </button>`;
      }).join('')}</div>
      ${short?link('stock','Продать урожай','crate'):''}
      ${!locked?treeProgress(state):''}
      ${msg('Плоды можно продать на складе или использовать в мастерской.')}`);
  }
  function missing(state,order) {
    const growing = positions(state);
    return Object.entries(order.needs).flatMap(([id,n])=>{
      const have = state.stock[id]+growing.filter(p=>p.id===id).length;
      return Array(Math.max(0,n-have)).fill(id);
    });
  }
  const gardenSeeds = species.filter(([,fl])=>!fl.round);
  const packets = gardenSeeds.filter(([,fl])=>fl.seedCost>0).sort((a,b)=>a[1].seedCost-b[1].seedCost);
  function seedShop(state,{focus,from}={}) {
    const opened = gardenSeeds.filter(([id])=>G.available(state,id)).length;
    const remaining = packets.filter(([id])=>!G.available(state,id));
    const labels = {plant:'К посадке',workshop:'К работе',journal:'К главе',album:'В альбом',guests:'К гостям'};
    const cards = focus ? packets.filter(([id])=>id===focus) : packets;
    const spare = positions(state).length<state.floors.length*5;
    const short = focus ? G.flowers[focus].seedCost>state.coins : remaining.length && remaining[0][1].seedCost>state.coins;
    return book('Семена цветов','seeds',`
      <div class="seed-summary">
        <div class="split">${from?action('backSeeds','','‹ '+labels[from],'blue'): '<strong>Сорта в саду</strong>'}
          <b>${opened} / ${gardenSeeds.length}</b>${money('coin',state.coins)}</div>
        ${meter(opened,gardenSeeds.length)}
      </div>
      ${msg(!remaining.length?'Все садовые сорта открыты!': 'Купите семена один раз и сажайте этот сорт сколько угодно.')}
      ${short && !focus?link('coins','Как заработать монеты','coin'):''}
      <div class="packet-grid ${focus?'single':''}">${cards.map(([id,fl])=>{
        const own = G.available(state,id);
        const gap = fl.seedCost-state.coins;
        const buy = gap>0 ? `<div class="packet-price">Цена ${money('coin',fl.seedCost)}<small>Не хватает ${money('coin',gap)}</small></div>`
          : action('buySeeds',id,'Купить '+money('coin',fl.seedCost),'gold');
        return `<article class="packet tile ${own?'owned':gap<=0?'in-reach':''}">
          <div>${plant(id)}<div><strong>${fl.name}</strong><small>${duration(fl.seconds)}</small></div></div>
          ${row('За сбор '+rewards(fl,true))}
          ${own ? (spare ? action('plantBonus',id,'Посадить','green') : '<b class="checked">✓ В каталоге</b>') : buy}
        </article>`;
      }).join('')}</div>
      ${short && focus?link('coins','Как заработать монеты','coin'):''}
      ${focus?link('seedShop','Все семена','seeds'):link('post','Редкие сорта с почты','mailbox')}`);
  }
  function floorView(state,{f}) {
    const now=Date.now();
    const windows=state.floors[f].pots.map((pot,p)=>{
      const stage=G.flowerStage(pot,now);
      const ready=stage==='ready', dry=stage==='wilted';
      const name=pot ? G.flowers[pot.id].name : 'Свободно';
      const source=stage==='empty'||stage==='sprout' ? stage : ready ? pot.id :
        pot.id+'-'+(stage==='recovering'?'opening':stage);
      const action=!pot?'Посадить':dry?'Оживить':ready?'Собрать':pot.watered?'Полито':'Полить';
      const label=ready?'До увядания':stage==='recovering'?'До восстановления':'До цветения';
      const timer=pot && !dry ? `<time title="${label}" data-until="${ready?pot.end+G.freshMs:pot.end}"></time>` :
        `<small>${dry?'Увяли':'Окно '+(p+1)}</small>`;
      return `<button class="floor-window" data-action="care" data-p="${p}" data-phase="${stage}"
        aria-label="Окно ${p+1}. ${name}. ${action}" ${pot?.watered && !dry && !ready?'disabled':''}>
        <span class="window-view"><img src="${plantImg(source)}" alt=""></span>
        <strong>${name}</strong>${timer}<b>${action}</b>
      </button>`;
    });
    return book(`Этаж ${f+1}`,'home',`
      <div class="tabs floor-tabs" role="group" aria-label="Выберите этаж">
        ${state.floors.map((_,i)=>`<button data-action="zoom" data-id="${i}" aria-label="Этаж ${i+1}" aria-pressed="${i===f}">${i+1}</button>`).join('')}
      </div>
      <div class="floor-windows" style="--villa:url('${scene('villa')}')">${windows.join('')}</div>
      <button class="floor-back" data-action="close">‹ К дому</button>`);
  }
  function flowerView(state,{f,p}) {
    const pot = state.floors[f].pots[p];
    const stage = G.flowerStage(pot);
    const flower = G.flowers[pot.id];
    const ready = stage==='ready', dry = stage==='wilted';
    const phase = stage==='recovering'?'opening':stage;
    const stages = [['sprout','Росток'],['bud','Бутоны'],['opening','Раскрытие'],['ready','Цветение']];
    const source = s=>plantImg(s==='sprout'?s:s==='ready'?pot.id:pot.id+'-'+s);
    const label = ready?'До увядания':stage==='recovering'?'До восстановления':'До цветения';
    return book(flower.name,'seeds',`<article class="flower-detail" data-phase="${stage}">
      <img src="${source(phase)}" alt="${flower.name}">
      <h2>${dry?'Цветы увяли':label+' · <span data-until="'+(ready?pot.end+G.freshMs:pot.end)+'"></span>'}</h2>
      ${row('За сбор '+rewards(flower,true))}
      <div class="flower-phases">${stages.map(([id,title])=>`
        <div class="${phase===id?'current':''}"><img src="${source(id)}" alt=""><small>${title}</small></div>`).join('')}</div>
      ${msg(dry?'Полейте цветы, и через минуту они снова распустятся.':'Соберите цветы в течение 24 часов после раскрытия. Увядшие цветы можно оживить лейкой.')}
      ${ready||dry?action('tend','',dry?'Оживить':'Собрать',dry?'blue':'green'):action('close','','В сад','blue')}
    </article>`);
  }
  function seedView(state,opts) {
    const available = species.filter(([id])=>G.available(state,id)).sort((a,b)=>a[1].seconds-b[1].seconds);
    const wanted = new Set(state.guests.flatMap(order=>missing(state,order)));
    const filter = opts.filter || 'all';
    const filters = [['all','Все'],['quick','До 4 мин'],['guests','Гостям'],['new','В альбом']];
    const shown = available.filter(([id,fl])=>filter==='all' || (filter==='quick' && fl.seconds<=240) ||
      (filter==='guests' && wanted.has(id)) || (filter==='new' && !state.album.picked[id]));
    const vacant = room => room.pots.filter(p=>!p).length;
    const floorCount = vacant(state.floors[opts.f]);
    const total = state.floors.reduce((sum,f)=>sum+vacant(f),0);
    const modes = [['one','Один горшок'],['floor',`Этаж ${opts.f+1} · ${floorCount}`],['all',`Все пустые · ${total}`]];
    const batchSize = {one:1,floor:floorCount,all:total}[opts.mode];
    const requested = filter==='guests' && packets.find(([id])=>wanted.has(id) && !G.available(state,id));
    const next = requested || packets.find(([id])=>!G.available(state,id));
    if (opts.focus) shown.sort(([a],[b])=>Number(b===opts.focus)-Number(a===opts.focus));
    return book('Что посадить?','seeds',`
      <div class="tabs">${modes.map(([mode,name])=>`<button data-action="mode" data-mode="${mode}" aria-pressed="${opts.mode===mode}">${name}</button>`).join('')}</div>
      ${batchSize>1 ? `<button class="link tile" data-action="seed" data-id="mix">${img('stock')}
        <span>Посадить смесь цветов<small>Сначала то, что нужно гостям</small></span><b>›</b></button>` : ''}
      <div class="seed-filters">${filters.map(([id,label])=>`<button data-action="seedFilter" data-id="${id}" aria-pressed="${filter===id}">${label}</button>`).join('')}</div>
      ${next?`<button class="link tile more-seeds" data-action="seedShop" ${requested?`data-id="${requested[0]}"`:''}>${img('seeds')}<span>${requested?'Семена для заказа':'Купить семена'}<small>${next[1].name} · ${money('coin',next[1].seedCost)}</small></span><b>›</b></button>`:''}
      ${msg(shown.length?'После цветения есть 24 часа на сбор. Увядшие цветы можно оживить лейкой.':filter==='new'?'Все открытые сорта уже в альбоме.':requested?'Купите семена или бесплатно смените заказ у гостя.':'Всё для заказов уже растёт или есть на складе.')}
      <div class="catalog">${shown.map(([id,fl])=>`
        <button class="seed tile" data-action="seed" data-id="${id}">
          ${opts.focus===id?'<b class="new-label">Новый</b>':fl.round ? '<b class="new-label">Почта</b>' : wanted.has(id)?'<b class="new-label">Заказ</b>':''}
          ${plant(id)}<strong>${fl.name}</strong>
          <span>${duration(fl.seconds)}</span>
          ${rewards(fl,true)}
        </button>`).join('')}</div>
      ${postSeeds.some(([id])=>!G.available(state,id))?link('post','Получить семена на почте','mailbox'):''}`);
  }
  function buildView(state) {
    const n = state.floors.length;
    const price = G.floorCosts[n];
    const short = price-state.coins;
    const road = `<div class="levels">${G.floorCosts.map((_,i)=>`<span class="${i<n?'built':i===n?'next':''}">${i+1}</span>`).join('')}</div>`;
    let details;
    if (!price) details = `<h2>Все пять этажей готовы!</h2><p>Теперь в усадьбе 25 горшков. Можно оформить каждый этаж по-своему.</p>${link('decor','Выбрать украшения')}`;
    else details = `<h2>${n+1}-й этаж</h2><p>Добавьте ещё 5 горшков. В доме станет ${5*(n+1)} мест для цветов.</p>
      ${row('У вас '+money('coin',state.coins))}
      ${short>0 ? `<p>Стоимость ${money('coin',price)}</p>${msg(`Осталось накопить ${money('coin',short)}`)}${link('coins','Как заработать монеты','coin')}` :
        action('build',n,'Построить за '+money('coin',price),'gold big')}`;
    return book('Строительство','build',`<div class="centered"><img class="tiny-house" src="${scene('villa')}" alt="">${road}${details}</div>`);
  }
  function decorView(state,{floor=0}) {
    const room=state.floors[floor];
    return book('Украшения','decor',`
      <div class="split"><strong>Выберите этаж</strong>${money('gem',state.gems)}</div>
      <div class="tabs">${state.floors.map((_,i)=>`<button data-action="floor" data-id="${i}" aria-pressed="${i===floor}">${i+1} эт.</button>`).join('')}</div>
      <div class="themes">${decorNames.map((name,i)=>{
        const equipped = room.decor===i;
        const owned = room.owned.includes(i);
        const price = G.decorCosts[i];
        const broke = !owned && price>state.gems;
        const label = owned || price===0 ? (i?'Повесить':'Снять') : broke ? `Нужно ${money('gem',price)}` : `Купить ${money('gem',price)}`;
        return `<div class="tile theme ${equipped?'selected':''}">
          <div class="sample"><img src="${scene('villa')}" alt="">${i?`<img class="detail" src="${scene('decor'+i)}" alt="">`:''}</div>
          <strong>${name}</strong>
          ${i===4 && state.welcome<8 ? '<button data-open="welcome" class="insufficient">За новоселье ›</button>' :
            equipped ? '<span class="checked">✓ Выбрано</span>' : broke ? `<button class="insufficient" data-open="gems">${label}</button>` :
            action('decorate',i,label,owned?'blue':'')}
        </div>`;
      }).join('')}</div>
      ${msg('Покупка действует для выбранного этажа. Купленные украшения можно менять бесплатно.')}
      <button class="link tile" data-action="display" data-id="0">${img('stock')}<span>Цветы у входа<small>Выберите украшения для четырёх кашпо</small></span><b>›</b></button>`);
  }
  function guestsView(state) {
    const garden = positions(state);
    const cards = state.guests.map((order,i)=>{
      const person = clients[i];
      const need = Object.entries(order.needs);
      const locked = need.find(([id])=>!G.available(state,id))?.[0];
      const ready = need.every(([id,n])=>state.stock[id]>=n);
      const todo = missing(state,order);
      const slots = state.floors.length*5 - garden.length;
      const delay = garden.filter(p=>need.some(([id,n])=>id===p.id && state.stock[id]<n)).map(p=>p.end);
      const needsWater = garden.some(p=>G.flowerStage(p)==='wilted' &&
        ((!slots && todo.length) || state.stock[p.id]<order.needs[p.id]));
      let button;
      if (locked) button = action('seedShop',locked,'Семена '+money('coin',G.flowers[locked].seedCost),'gold');
      else if (ready) button = action('deliver',i,'Отдать');
      else if (todo.length && slots) button = action('order',i,'Посадить','blue');
      else if (needsWater) button = action('revive',i,'Оживить','blue');
      else {
        // Если всё для заказа уже растёт, чужие цветы не включают кнопку сбора.
        const first = Math.min(...delay,...(!slots && todo.length ? garden.map(p=>p.end) : []));
        button = action('order',i,'Собрать','gold',`data-date="${first}"`);
      }
      return `<article class="order tile" data-guest="${i}">
        <div class="client">${img(person.pic)}<b>${person.name}</b>
          ${state.guide===5||locked?`<button class="swap-order" data-action="swapGuest" data-id="${i}">Сменить заказ</button>`:''}</div>
        <div class="request">
          <p>${person.lines[order.step]}</p>
          <div class="needed">${need.map(([id,n])=>`<div${id===locked?' class="new-variety"':''}>${plant(id)}<div><small>${G.flowers[id].name}</small>${counter(state.stock[id],n)}</div></div>`).join('')}</div>
          ${locked?'<small class="order-note">Нужен новый сорт. Купите семена или бесплатно смените заказ.</small>':''}
        </div>
        <div class="payment">${rewards(order)}${button}</div>
      </article>`;
    }).join('');
    const tip = state.guide===1 && state.guests[0].step===0 && state.stock.daisy && state.stock.tulip
      ? 'Первый букет готов! Нажмите «Отдать» в заказе Аси.'
      : state.guide===2 ? 'Ася принесла новый заказ. Нажмите «Посадить» рядом с её письмом.'
      : 'У Аси быстрые заказы. Любой заказ можно бесплатно сменить. Урожай останется на складе.';
    return book('Заказы гостей','guests',`${msg(tip)}<div class="list">${cards}</div>`);
  }
  function taskList(tasks,album=false,show=()=>true) {
    const buttons = {
      plant:['seeds','Сажать'], harvest:['stock','К цветам'], order:['guests','К гостям'],
      water:['water','Полить'], sell:['crate','На склад'], butterfly:['butterfly','В сад']
    };
    return `<div class="list">${tasks.map((t,i)=>{
      if (!show(t)) return '';
      const done = t.count>=t.goal;
      const pic = t.icon || buttons[t.kind][0];
      const end = t.claimed ? '<span class="checked">✓ Получено</span>' : done ?
        action(album?'medal':'claim',i,'Забрать') : album ? counter(t.count,t.goal) : action('task',i,buttons[t.kind][1],'blue');
      return `<article class="tile objective ${t.claimed?'collected':''}">
        ${img(pic)}<div><strong>${t.name}</strong>
        ${!t.claimed? `<div class="progress">${meter(t.count,t.goal)}${album?'':counter(t.count,t.goal)}</div>`:''}
        ${rewards(t)}</div>${end}</article>`;
    }).join('')}</div>`;
  }

  function bonusView(state) {
    const days = G.bonuses.map((b,i)=>{
      const cls = i+1===state.streak ? 'today' : i<state.streak?'past':'';
      return `<div class="tile ${cls}"><b>${cls?'✓ ':''}День ${i+1}</b>${rewards(b)}</div>`;
    }).join('');
    return book('Бонусы за вход','gift',`
      ${row(`День ${state.streak} · Начислено ${rewards(G.bonuses[state.streak-1],true)}`)}
      <div class="calendar">${days}</div>
      ${msg('После перерыва заново начинается только серия подарков. Весь прогресс в саду сохраняется.')}`);
  }
  function stockView(state) {
    const stock = crops.filter(([id])=>state.stock[id]>0);
    return book('Склад урожая','crate',`
      ${row('У вас '+money('coin',state.coins))}
      ${stock.length?`<div class="catalog">${stock.map(([id,fl])=>{
        const count = state.stock[id];
        const used = state.guests.reduce((n,g)=>n+(g.needs[id]||0),0);
        return `<div class="tile stock">${plant(id)}<strong>${fl.fruit||fl.name} × ${num(count)}</strong>
          ${used?`<small>Гостям нужно ${used}</small>`:''}
          ${action('sell',id,'Продать '+money('coin',fl.price),'gold')}
          ${count>1?`<button data-action="sell" data-mode="all" data-id="${id}" class="all-stock">Всё за ${money('coin',fl.price*count)}</button>`:''}
        </div>`;
      }).join('')}</div>
      ${msg('Продавайте плоды и цветы по одному или сразу весь запас одного вида. Цветы можно оставить для заказов.')}`:
      `<div class="centered">${img('stock')}<h2>Пока пусто</h2><p>Соберите цветы на окнах и плоды с деревьев. Они сразу попадут сюда.</p></div>`}
      ${link('workshop','Сделать подарок из урожая','craft-basket')}
      ${link('guests','Посмотреть заказы')}`);
  }
  function albumView(state) {
    const medals = G.achievements(state);
    const ready = t => t.count>=t.goal && !t.claimed;
    const collection = (title,items)=>`
      <div class="split"><strong>${title}</strong>${counter(items.filter(([id])=>state.album.picked[id]).length,items.length)}</div>
      <div class="collection">${items.map(([id,fl])=>{
        const count = state.album.picked[id];
        const locked = !G.available(state,id);
        const note = count ? num(count) : !locked ? 'Открыто' :
          fl.round ? `Раунд ${fl.round}` : fl.level ? `Ур. ${fl.level}` : money('coin',fl.seedCost);
        if (locked && fl.seedCost) return `<button class="unseen" data-action="seedShop" data-id="${id}">${plant(id)}<small>${fl.name}</small><b>${note}</b></button>`;
        return `<div class="${count?'':locked?'unseen':'available'}">${plant(id)}<small>${fl.name}</small><b>${note}</b></div>`;
      }).join('')}</div>`;
    return book('Альбом садовода','album',`
      ${medals.some(ready)?`<h2>Ваши награды</h2>${taskList(medals,true,ready)}`:''}
      ${collection('Цветы в саду',species.filter(([,fl])=>!fl.round))}
      ${collection('Семена с почты',postSeeds)}
      ${link('post','Найти пары открыток','mailbox')}
      ${collection('Деревья',trees)}
      ${msg('Цифра под растением показывает весь собранный урожай, даже после продажи.')}
      ${medals.every(ready)?'':`<h2>Достижения</h2>${taskList(medals,true,t=>!ready(t))}`}`);
  }
  function profileView(state) {
    const lvl = G.level(state);
    const stats=helpers.activities(state);
    return book('Усадьба «Росинка»','home',`
      <div class="bio">${img('hero')}<div><h2>Уровень ${lvl.number}</h2><p>Опыт ${num(lvl.xp)} из ${num(lvl.need)}</p>${meter(lvl.xp,lvl.need)}</div></div>
      ${treeProgress(state)}
      ${link('seedShop',`Садовые сорта · ${gardenSeeds.filter(([id])=>G.available(state,id)).length} / ${gardenSeeds.length}`,'seeds')}
      <div class="stats">${[['home','Этажей',state.floors.length+' / 5'],['stock','Собрано цветов',species.reduce((n,[id])=>n+state.album.picked[id],0)],['crate','Собрано плодов',trees.reduce((n,[id])=>n+state.album.picked[id],0)],['guests','Заказов выполнено',state.album.orders],['butterfly','Бабочек поймано',state.album.butterflies]].map(([icon,txt,count])=>`<div>${img(icon)}${txt}<b>${count}</b></div>`).join('')}</div>
      ${link('journal',`Главы дневника · ${state.chapters.length} / ${G.chapters(state).length}`)}
      ${link('workshop',`Работы в мастерской · ${stats.workshop.done} / ${stats.workshop.total}`,'craft-basket')}
      ${link('puzzle',`Уровни лавки · ${stats.puzzle.done} / ${stats.puzzle.total}`,'craft-can')}
      ${link('album','Мои достижения')}${link('help','Как играть','seeds')}`);
  }
  function currencyView(state,coins) {
    const pic = coins?'coin':'gem';
    return book(coins?'Монеты':'Кристаллы',pic,`
      <div class="centered"><h2>У вас ${money(pic,coins?state.coins:state.gems)}</h2>
      <p>${coins?'Покупайте семена и саженцы, стройте этажи за монеты. Их приносят сбор и продажа урожая, заказы и пойманные бабочки.':'Покупайте украшения за кристаллы. Их дарят гости и котёнок Рыжик. Каждая пятая бабочка приносит ещё один кристалл.'}</p></div>
      ${coins?link('stock','Продать урожай','crate'):link('decor','Выбрать украшения')}
      ${link('guests','Выполнить заказ')}${link('tasks','Дела в саду')}${link('gift','Подарки за вход')}`);
  }
  function get(name,state,opts,prefs,disk) {
    switch (name) {
      case 'welcome': return welcomeView(state);
      case 'journal': return journalView(state,opts);
      case 'tree': return treeView(state,opts);
      case 'plant': return seedView(state,opts);
      case 'zoom': return floorView(state,opts);
      case 'flower': return flowerView(state,opts);
      case 'seedShop': return seedShop(state,opts);
      case 'build': return buildView(state);
      case 'decor': return decorView(state,opts);
      case 'guests': return guestsView(state);
      case 'tasks': return book('Дела в саду','tasks',`
        ${welcomeLink(state)}
        <div class="split"><strong>Список № ${state.taskSet}</strong><b>${state.daily.filter(t=>t.claimed).length} / 3</b></div>
        ${taskList(state.daily)}
        ${msg('Заберите три награды, и следующий список появится сразу. Начатые дела сохраняются.')}
        ${link('workshop','Мастерская Розы','craft-basket')}
        ${link('puzzle','Цветочная лавка','craft-can')}
        ${link('journal','Главная цель в дневнике Розы')}`);
      case 'gift': return bonusView(state);
      case 'stock': return stockView(state);
      case 'album': return albumView(state);
      case 'profile': return profileView(state);
      case 'coins': case 'gems': return currencyView(state,name==='coins');
      case 'settings': return book('Настройки','settings',`
        ${Object.entries({sound:'Звуки',music:'Музыка',motion:'Анимации'}).map(([id,label])=>`
        <button class="switch tile" data-action="switch" data-id="${id}" role="switch" aria-checked="${prefs[id]}">${label}<i></i></button>`).join('')}
        ${link('help','Как играть','seeds')}
        <button class="link tile" data-action="replay">${img('guests')}<span>Посмотреть вступление ещё раз</span><b>›</b></button>
        ${msg(disk?'Игра сохраняется автоматически в этом браузере.':'Браузер блокирует сохранение. Прогресс доступен, пока открыта страница.')}`);
      case 'help': return book('Как играть','seeds',`
        <div class="instructions">${[
          ['journal','Заберите награду за главу, и сразу откроется следующая. В дневнике семь глав, заранее выполненные цели засчитываются.'],
          ['home','Нажмите на дверь дома, чтобы заглянуть в гостиную. Там вас ждут гости, дневник и календарь подарков.'],
          ['mailbox','Красный ящик у крыльца открывает цветочную почту. Собирайте пары открыток. За 1-й, 3-й и 6-й раунд бабушка пришлёт новые сорта. Через «Задания» открывается новоселье с восемью делами и флажками для дома.'],
          ['stock','Кнопка «Собрать цветы» отправит на склад распустившиеся цветы. Вы получите монеты и опыт. Плоды снимайте с каждого дерева отдельно.'],
          ['decor','В четырёх кашпо у входа можно бесплатно разместить любые уже собранные цветы. Они останутся там даже после сбора урожая.'],
          ['seeds','Начните с ромашек и тюльпанов. В разделе «Семена» можно купить ещё 16 сортов за монеты. После покупки сажайте их бесплатно в один горшок, на этаж или во все свободные горшки.'],
          ['craft-basket','В мастерской выберите подарок и соберите материалы со склада. Можно делать несколько подарков параллельно.'],
          ['craft-can','В лавке расставляйте горшки по сортам. Пока вы играете, сад продолжает расти.'],
          ['crate',`С опытом открываются деревья. ${trees.map(([,t])=>t.name+' — уровень '+t.level+', '+t.cost+' монет').join('. ')}. Каждый саженец даёт ${G.treeLimit} урожаев и засыхает. Для новой посадки купите ещё один саженец.`],
          ['water','Полейте растение, чтобы вдвое сократить ожидание. Нажмите на политый цветок ещё раз, чтобы рассмотреть бутоны и узнать время до цветения. Сад растёт даже при закрытой игре.'],
          ['stock','Урожай цветов можно собрать в течение 24 часов с момента цветения. Затем цветы на окнах вянут. Нажмите «Полить», и через минуту они снова расцветут. Цветам в кашпо у двери уход не нужен.'],
          ['guests','Иногда гости просят новый сорт. Нажмите «Семена» в письме, чтобы купить его. Заказ можно сменить бесплатно, цветы останутся на складе.'],
          ['build','Стройте за монеты до пяти этажей и украшайте их за розовые кристаллы. Нажмите «Этажи» у крыши, чтобы рассмотреть окна, полить или собрать цветы.'],
          ['butterfly','Ловите бабочек и гладьте Рыжика. Раз в день котёнок дарит три кристалла.']
        ].map(([pic,text])=>`<div>${img(pic)}<p>${text}</p></div>`).join('')}</div>`);
    }
  }
  function updateClock(content) {
    const now = Date.now();
    for (const until of content.querySelectorAll('[data-until]')) {
      const stamp = time(until.dataset.until-now);
      if (until.textContent!==stamp) {
        until.textContent=stamp;
        if (until.title) until.closest('button')?.setAttribute('aria-description',until.title+' '+stamp);
      }
    }
    for (const btn of content.querySelectorAll('[data-date]')) {
      const delta = Number(btn.dataset.date)-now;
      btn.disabled = delta>0;
      btn.firstElementChild.textContent = delta>0 ? time(delta) : 'Собрать';
    }
    const tree = content.querySelector('[data-tree-end]');
    if (tree) {
      const start = Number(tree.dataset.treeStart), end = Number(tree.dataset.treeEnd);
      tree.querySelector('i').style.width = Math.max(0,Math.min(100,(now-start)*100/(end-start)))+'%';
      tree.querySelector('b').textContent = end<=now?'Урожай созрел':'Растёт';
      const water = content.querySelector('[data-tree-water]');
      if (water) water.hidden = end<=now;
    }
  }
  return {get,rewards,decorNames,missing,updateClock};
};
