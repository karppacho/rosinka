'use strict';

(function () {
  // У каждого подарка пять независимых работ. Индекс работы сохраняется в альбоме.
  const gifts = [
    {
      art:'basket', title:'Первый букет', who:'Ася',
      request:'Мы с Розой носили полевые цветы на пристань. Хочу снова встречать ими пассажиров первого парома.',
      after:'С парома сошёл мальчик и выбрал ромашку для мамы. Так у нашей лавки появился первый покупатель!',
      parts:[
        ['Букет для пристани',{daisy:2,tulip:1}],
        ['Лента для ручки',{poppy:2,tulip:2}],
        ['Душистый бортик',{lavender:2,daisy:3}],
        ['Бутоньерки матросам',{daffodil:3,tulip:2}],
        ['Веночек на корзину',{daisy:4,poppy:2,tulip:2}]
      ]
    },
    {
      art:'pie',title:'Вишнёвый пирог',who:'Макс',
      request:'В бабушкиной тетради от рецепта остался уголок. Сохранилась пометка «кислинка в начинке, фиалки на блюде».',
      after:'Внутри пирога нашли вишнёвую косточку. По старой традиции тот, кому она попалась, сажает новое дерево.',
      parts:[
        ['Украшение для блюда',{violet:3,daisy:2}],
        ['Яблочная прослойка',{apple:2}],
        ['Вишнёвая начинка',{cherry:2,apple:1}],
        ['Букет на скатерть',{violet:4,lavender:3}],
        ['Ягодная глазурь',{cherry:2,apple:2}]
      ]
    },
    {
      art:'can',title:'Лейка мельника',who:'Дедушка Лев',
      request:'Старая лейка прохудилась. Посадим в неё целый луг и поставим у мельницы, прямо под крыльями.',
      after:'Мельник привинтил лейку к воротам. Теперь носик показывает дорогу к нашей усадьбе.',
      parts:[
        ['Золотая серединка',{sunflower:3,marigold:3}],
        ['Красный край',{poppy:5,tulip:3}],
        ['Синий узор',{cornflower:3,iris:3}],
        ['Белая россыпь',{daisy:6,daffodil:3}],
        ['Луг в миниатюре',{sunflower:4,poppy:4,cornflower:2}]
      ]
    },
    {
      art:'bell',title:'Школьный звонок',who:'Учительница Вера',
      request:'У ребят первый спектакль. Латунный звонок подаст сигнал открывать занавес. Поможешь украсить сцену?',
      after:'Звонок прозвенел, а за занавесом сидел Рыжик. Дети решили, что он тоже актёр, и выдали ему бант.',
      parts:[
        ['Банты на занавес',{iris:4,lavender:3}],
        ['Лепестки для афиши',{violet:4,iris:4}],
        ['Кисточки для шнура',{bell:2,lavender:4}],
        ['Цветы артистам',{dahlia:5,tulip:3,daffodil:3}],
        ['Подвеска на ручку',{bell:3,iris:3,lavender:4}]
      ]
    },
    {
      art:'wreath',title:'Свадебный венок',who:'Ася',
      request:'Поженятся мои старые друзья. Невеста мечтает о венке из сада, где они впервые встретились.',
      after:'На память они оставили веточку с двумя бутонами. Посмотрим, какой из них раскроется первым.',
      parts:[
        ['Арка у калитки',{rose:4,peony:3}],
        ['Цветы для причёски',{lily:3,rose:4}],
        ['Букет подружки',{dahlia:5,peony:3,tulip:3}],
        ['Гирлянда на качели',{hydrangea:3,daisy:6,rose:3}],
        ['Венок для молодых',{peony:5,rose:6,lily:3}]
      ]
    },
    {
      art:'jam',title:'Сад в банке',who:'Макс',
      request:'Собираю посылку сестре на север. Хочу, чтобы она открыла баночку и сразу вспомнила наше лето.',
      after:'В ответ пришёл конверт со снежинкой из бумаги. Её вырезали из этикетки от сливового варенья.',
      parts:[
        ['Яблочные дольки',{apple:3,pear:1}],
        ['Грушевое повидло',{pear:3}],
        ['Вишнёвый сироп',{cherry:3,apple:1}],
        ['Сливовый джем',{plum:3,pear:1}],
        ['Подарочный ящик',{plum:2,cherry:1,lavender:4}]
      ]
    },
    {
      art:'perfume',title:'Духи Розы',who:'Парфюмер Майя',
      request:'У Розы был флакон с надписью «Сад после дождя». На донышке осталась капля. Попробуем повторить аромат?',
      after:'Роза узнала аромат с закрытыми глазами. «Не хватает только запаха тёплого кота», — засмеялась она.',
      parts:[
        ['Свежие ноты',{lily:4,iris:5}],
        ['Первая капля',{lavender:5,violet:4,rose:3}],
        ['Голубая дымка',{hydrangea:4,cornflower:5}],
        ['Сердце аромата',{orchid:6,rose:5,lily:4}],
        ['Шлейф после дождя',{hydrangea:5,peony:4,lavender:6}]
      ]
    },
    {
      art:'letter',title:'Письма из сада',who:'Дедушка Лев',
      request:'Нашёл в почтовой сумке пять писем. Узнаю адресатов по цветам на конвертах. За редкими семенами загляни на почту.',
      after:'Последним оказалось письмо самой Розе. Мы всей деревней дописали к нему по строчке.',
      parts:[
        ['Открытка из-за реки',{cosmos:3,daisy:3}],
        ['Письмо скрипачу',{pansy:4,violet:3}],
        ['Конверт для пекаря',{fuchsia:4,rose:3}],
        ['Закладка из гербария',{cosmos:5,pansy:4,cornflower:3}],
        ['Письмо бабушке',{pansy:4,fuchsia:5,cosmos:5}]
      ]
    },
    {
      art:'lantern',title:'Маяк у реки',who:'Лодочник Федя',
      request:'Раньше с воды было видно окно бабушки Розы. На излучине выросли ивы. Поможешь зажечь ещё один огонёк у причала?',
      after:'За рекой ответил второй огонёк, потом третий. Теперь от самой мельницы до пристани тянется светлая дорожка.',
      parts:[
        ['Звёзды на стекле',{moon:3,daffodil:5}],
        ['Подвески для ветра',{bell:4,iris:5}],
        ['Синий вечер',{hydrangea:5,cornflower:4,bell:3}],
        ['Белое сияние',{moon:5,lily:5,orchid:6}],
        ['Огонь маяка',{moon:6,sunflower:6,marigold:5}]
      ]
    }
  ];
  const jobs = gifts.flatMap((gift,g) => gift.parts.map(([title,needs],i)=>({id:g*5+i,g,title,needs})));
  const complete = (s,g) => giftCount(s,g)===5;
  const giftCount = (s,g) => s.workshop.done.filter(id=>jobs[id].g===g).length;
  const ready = (s,job) => !s.workshop.done.includes(job.id) &&
    Object.entries(job.needs).every(([id,n])=>s.stock[id]>=n);
  const isJob = id => Number.isInteger(id) && id>=0 && id<jobs.length;
  const earned = s => gifts.filter((_,g)=>complete(s,g)).length +
    Math.floor(s.post.rounds/3) + Math.floor((s.puzzle?.done||0)/6);
  const drops = s => earned(s)-s.workshop.spent;
  function normalize(s) {
    const data=s.workshop || {};
    const done=Array.isArray(data.done) ? [...new Set(data.done.filter(isJob))] : [];
    s.workshop={done,spent:0,focus:isJob(data.focus)?data.focus:null};
    if (Number.isSafeInteger(data.spent) && data.spent>0) s.workshop.spent=Math.min(data.spent,earned(s));
  }

  function makeWorkshop({G,img,plantImg,rewards}) {
    function payout(s,job) {
      const value=Object.entries(job.needs).reduce((sum,[id,n])=>sum+n*(G.flowers[id]||G.trees[id]).price,0);
      const last=giftCount(s,job.g)===4;
      return {coins:Math.ceil(value*1.25)+10+(last?60:0),gems:last?5:1,xp:last?30:10};
    }
    function craft(s,id) {
      if (!isJob(id) || !ready(s,jobs[id])) return false;
      const job=jobs[id], reward=payout(s,job);
      for(const [key,n] of Object.entries(job.needs)) s.stock[key]-=n;
      for(const [key,n] of Object.entries(reward)) s[key]+=n;
      s.workshop.done.push(id);
      const next=jobs.find(j=>j.g===job.g && ready(s,j)) || jobs.find(j=>j.g===job.g && !s.workshop.done.includes(j.id));
      s.workshop.focus=next?.id ?? id;
      return true;
    }
    function plan(s,id,now=Date.now()) {
      const result={flowers:[],trees:[],locked:[],growing:[],harvest:[],wilted:[]};
      if (!isJob(id) || s.workshop.done.includes(id)) return result;
      const pots=s.floors.flatMap(room=>room.pots).filter(Boolean);
      for(const [key,n] of Object.entries(jobs[id].needs)){
        const need=n-s.stock[key];
        if (need<=0) continue;
        if(!G.available(s,key)) {result.locked.push(key); continue}
        const tree=!!G.trees[key];
        const wilted=t=>!tree && G.flowerStage(t,now)==='wilted';
        const due=t=>wilted(t)?now+G.recoveryMs:t.end;
        const plants=(tree?s.trees:pots).filter(t=>t?.id===key && (!tree || !G.isDry(t)))
          .sort((a,b)=>due(a)-due(b)).slice(0,need);
        for(const t of plants) {
          if (wilted(t)) result.wilted.push(t);
          else (t.end<=now?result.harvest:result.growing).push(t);
        }
        if(tree && !plants.length) result.trees.push(key);
        if(!tree) for(let j=plants.length;j<need;j++)result.flowers.push(key);
      }
      return result;
    }
    // Сбор и начисление проходят через те же методы, что и у обычного урожая.
    function useDrop(s,position,now=Date.now()) {
      if (typeof position!=='string' || !/^(?:tree-[01]|pot-[0-4]-[0-4])$/.test(position)) return false;
      const [type,f,p]=position.split('-');
      const tree=type==='tree';
      const t=tree?s.trees[f]:s.floors[f]?.pots[p];
      if(!t || t.end<=now || (tree && G.isDry(t)) || drops(s)<1) return false;
      const end=t.end;
      t.end=now;
      const ok=tree ? G.harvestTree(s,+f,now) : G.harvest(s,+f,+p,now);
      if(!ok){ t.end=end; return false; }
      // Засохшее дерево сохраняет таймер последнего урожая. Не записываем
      // в сохранение укороченное время, которое понадобилось для сбора.
      if(tree && G.isDry(s.trees[f])) s.trees[f].end=end;
      s.workshop.spent++;
      return true;
    }
    const progress = s=>({done:s.workshop.done.length,total:jobs.length,ready:jobs.filter(job=>ready(s,job)).length});
    const picture = g=>img('craft-'+gifts[g].art);
    const partButton=(action,id,title,color='green')=>`<button class="action ${color}" data-action="${action}" data-id="${id}"><span>${title}</span></button>`;
    const help=`<p>Выберите подарок и любую из пяти работ. Звезда отмечает работу, для которой всё есть, а галочка — готовую.</p>
      <p>Под каждым растением указано, сколько есть на складе и сколько нужно. Нажмите на цену, чтобы купить семена, или на номер раунда, чтобы открыть почту.</p>
      <p>Когда вы нажмёте «Сделать», материалы спишутся со склада. За работу вы получите монеты, кристаллы и опыт. За последнюю работу полагается ещё и капля солнечной росы. Ею можно сразу собрать цветок или плод.</p>`;
    function dropLink(s,short=false) {
      const label='Солнечная роса · '+drops(s);
      return `<button data-open="drops" class="drop-link" aria-label="${label}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12Z"/></svg>
        <span>${short?'Роса':label}</span></button>`;
    }
    function shelf(s){
      const finished=gifts.filter((_,g)=>complete(s,g)).length;
      const mini={type:'gifts',title:'Подарки',count:`${finished} / ${gifts.length}`,help,
        tip:'У каждого подарка пять работ. Начните с любой.'};
      const items=gifts.map((gift,g)=>{
        const n=giftCount(s,g);
        const can=jobs.find(j=>j.g===g && ready(s,j));
        const next=can?.id ?? jobs.find(j=>j.g===g && !s.workshop.done.includes(j.id))?.id ?? g*5;
        const label=`${gift.title}. Готово ${n} из 5${can?'. Можно сделать работу':''}`;
        return `<button class="souvenir ${n===5?'complete':can?'ready':''}" data-action="giftJob" data-id="${next}" aria-label="${label}">
          ${picture(g)}<strong>${gift.title}</strong><b>${n===5?'✓ ':can?'★ ':''}${n} / 5</b></button>`;
      });
      return {mini,html:`<div class="souvenirs">${items.join('')}</div>${dropLink(s)}`};
    }
    function material(s,todo,key,n,finished) {
      const item=G.flowers[key]||G.trees[key];
      const name=item.fruit||item.name;
      const crop=`<img src="${plantImg(key)}" alt=""><strong>${name.replace('Колокольчики','Колоколь&shy;чики')}</strong>`;
      if (finished) return `<div class="enough">${crop}<b>✓ ${n}</b></div>`;
      const enough=s.stock[key]>=n;
      const count=`<b>${enough?'✓ ':''}${s.stock[key]} / ${n}</b>`;
      if (todo.locked.includes(key)) {
        let link, label, action;
        if (item.round) {
          link='data-open="post"';
          label='Раунд '+item.round;
          action='Открыть почту. '+label;
        } else if (G.trees[key]) {
          link='data-open="profile"';
          label='Уровень '+item.level;
          action='Открыть профиль. '+label;
        } else {
          link=`data-action="seedShop" data-id="${key}"`;
          label=`<span>${item.seedCost}${img('coin','монет')}</span>`;
          action='Купить семена за '+item.seedCost+' монет';
        }
        return `<button ${link} aria-label="${name}. На складе ${s.stock[key]} из ${n}. ${action}">
          ${crop}<small>${label}&nbsp;›</small>${count}</button>`;
      }
      const growing=todo.growing.filter(t=>t.id===key);
      const wilted=todo.wilted.filter(t=>t.id===key).length;
      let label='';
      if (todo.harvest.some(t=>t.id===key)) label='Сбор урожая';
      else if (todo.trees.includes(key)) label=s.trees.some(t=>t?.id===key && G.isDry(t))?'Дерево засохло':'Нужен саженец';
      else if (wilted) label='Увяли · '+wilted;
      else if (growing.some(t=>t.recovering)) label='Оживают';
      else if (growing.length) label='Растёт · '+growing.length;
      return `<div class="${enough?'enough':''}">${crop}${label?`<small>${label}</small>`:''}${count}</div>`;
    }
    function detail(s,id,now) {
      const job=jobs[id], g=job.g, gift=gifts[g];
      const count=giftCount(s,g);
      const done=count===5;
      const finished=s.workshop.done.includes(id);
      const needs=Object.entries(job.needs);
      const todo=plan(s,id,now);
      const pots=s.floors.flatMap(room=>room.pots);
      const willGrow=todo.flowers.length && pots.includes(null);
      const blocked=todo.flowers.length && !willGrow;
      // Перерисовываем рецепт при созревании или увядании, включая занятые
      // другими сортами окна, которые предлагается освободить.
      const changes=todo.growing.map(t=>t.end);
      for (const pot of pots) {
        if (!pot) continue;
        if (pot.end>now && blocked) changes.push(pot.end);
        if (G.flowerStage(pot,now)==='ready') changes.push(pot.end+G.freshMs);
      }
      const reward=finished?'':rewards(payout(s,job),true);
      const mini={type:'recipe',title:gift.title,count:`${count} / 5`,tip:'Нажмите на конверт, чтобы прочесть письмо.',
        help:help+reward,letter:`<strong>${gift.who}</strong><p>${done?gift.after:gift.request}</p>`};
      let cta;
      if (done) cta='<div class="craft-finish"><strong>Подарок на витрине!</strong><p>Вы получили каплю росы и письмо.</p></div>';
      else if (finished) cta='<p>Эта работа готова! Выберите другую по номеру.</p>';
      else {
        if(ready(s,job)) cta=partButton('craft',id,count===4?'Завершить подарок':'Сделать');
        else if(todo.harvest.length) cta=partButton('craftHarvest',id,'Собрать урожай');
        else if(todo.wilted.length || (blocked && !G.readyCount(s,now) && pots.some(p=>G.flowerStage(p,now)==='wilted'))) {
          cta=partButton('revive',id,'Полить увядшие цветы','blue');
        }
        else if(willGrow) cta=partButton('craftSow',id,'Посадить недостающее','blue');
        else if(todo.trees.length) {
          const tree=G.trees[todo.trees[0]];
          const title=`${tree.name} · <span class="amount">${tree.cost}${img('coin','монет')}</span> ›`;
          cta=partButton('craftTree',id,title,'blue');
        }
        else if(blocked && G.readyCount(s,now)) cta=partButton('craftHarvest',id,'Освободить горшки');
        else if(todo.locked.length) {
          const first=todo.locked[0];
          const hint=G.trees[first]?'Набирайте опыт, чтобы открыть деревья.':
            G.flowers[first].round?'Нажмите на раунд, чтобы сыграть за семена.':
            'Нажмите на цену, чтобы купить семена.';
          cta=`<p class="hint">${hint}</p>`;
        }
        else cta=`<button class="action blue" data-open="puzzle"><span>${blocked?'Горшки заняты':'Урожай растёт'} · В лавку ›</span></button>`;
      }
      const parts=gift.parts.map(([title],i)=>{
        const k=g*5+i;
        const check=s.workshop.done.includes(k), can=ready(s,jobs[k]);
        const label=`Работа ${i+1}. ${title}${check?'. Готово':can?'. Можно сделать':''}`;
        return `<button data-action="giftJob" data-id="${k}" aria-pressed="${k===id}" aria-label="${label}" title="${title}">
          ${i+1}${check?' ✓':can?' ★':''}</button>`;
      });
      const html=`<div class="gift-detail">
        <div class="gift-preview">${picture(g)}
          <div class="gift-links">
            <button class="gift-letter" data-action="miniLetter" aria-label="Письмо · ${gift.who}" aria-haspopup="dialog">${img('guests')}${gift.who.split(' ').pop()}</button>
            ${dropLink(s,true)}
          </div>
        </div>
        <div class="craft-descr" ${changes.length?'data-mature="'+Math.min(...changes)+'"':''}>
          <div class="gift-parts">${parts.join('')}</div>
          <h2 aria-live="polite">${job.title}</h2>
          <div class="materials" role="group" aria-label="${finished?'Использовано':'На складе и требуется'}">
            ${needs.map(([key,n])=>material(s,todo,key,n,finished)).join('')}
          </div>
          ${reward}${cta}
        </div>
      </div>`;
      return {mini,html};
    }
    function dropView(s,now=Date.now()){
      const choices=[];
      const option=(t,pos,where)=>{
        if (!t || t.end<=now) return;
        const item=G.flowers[t.id]||G.trees[t.id];
        choices.push(`<button class="link tile" data-action="useDrop" data-id="${pos}" data-mature="${t.end}">
          <img src="${plantImg(t.id)}" alt=""><span>${item.fruit||item.name}<small>${where} · ${Math.ceil((t.end-now)/60000)} мин</small></span><b>›</b></button>`);
      };
      s.trees.forEach((t,i)=>{
        if (t && !G.isDry(t)) option(t,'tree-'+i,i?'Правый участок':'Левый участок');
      });
      s.floors.forEach((room,i)=>room.pots.forEach((pot,j)=>option(pot,`pot-${i}-${j}`,`Этаж ${i+1}, окно ${j+1}`)));
      return {name:'Солнечная роса',icon:'water',html:`
        <div class="split"><button class="craft-back" data-open="workshop">‹ Мастерская</button><b>Капель · ${drops(s)}</b></div>
        <p class="hint">Каплю дают за каждый готовый подарок, три раунда на почте или шесть новых уровней в лавке.</p>
        ${drops(s) && choices.length?`<h2>Собрать сразу за 1 каплю</h2>${choices.join('')}`:`
          <p class="hint">${choices.length?'Сыграйте, чтобы получить росу.':'В саду пока нет растущих растений.'}</p>
          <div class="row"><button class="action blue" data-open="post"><span>Почта</span></button><button class="action" data-open="puzzle"><span>Лавка</span></button></div>`}`};
    }
    function view(s,now=Date.now()){
      const id=s.workshop.focus;
      const page=isJob(id)?detail(s,id,now):shelf(s);
      return {name:'Мастерская Розы',icon:'craft-basket',...page};
    }
    return {normalize,progress,drops,view,dropView,craft,plan,useDrop,jobs,gifts};
  }
  if (typeof module!=='undefined') module.exports={makeWorkshop,gifts,jobs};
  if (typeof window!=='undefined') window.makeWorkshop=makeWorkshop;
})();
