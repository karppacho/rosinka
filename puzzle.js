(function () {
  'use strict';

  // Каждый ряд описывает одну витрину. На полке цветы идут снизу вверх,
  // точка означает свободную полку. Для каждого задания есть проверка решения.
  const places = [
    {
      name: 'Утро в лавке', color: '#249c89',
      flowers: ['tulip','daisy','lavender'],
      story: 'Ася распахнула ставни. За первым букетом уже пришли соседи!',
      rows: [
        'AB A B', 'AB BA .', 'AB BC CA .', 'BAA BBA .',
        'CCA AAB CBB . .', 'CBB CAC AAB . .'
      ]
    }, {
      name: 'У булочной', color: '#ba535e',
      flowers: ['violet','sunflower','rose','daisy'],
      story: 'Макс поставил цветы у столиков и угостил всех вишнёвыми булочками.',
      rows: [
        'ACB BAB CCA . .', 'CAB ACB ACB . .', 'ACA BBC CAB .',
        'BBA CAB ADC CDD . .', 'DCC BDA BBA CAD . .', 'BAA DAC DCC BDB . .'
      ]
    }, {
      name: 'Пруд с утками', color: '#347cae',
      flowers: ['lily','hydrangea','marigold','poppy'],
      story: 'Утята задремали под помостом. В пруду отражается целый цветник.',
      rows: [
        'BACC BAAA CCBB . .', 'AACB CCBA ACBB .', 'BDB DCC ABA ADC .',
        'DDBA BBAC DABA CCCD . .', 'ABAA CBAC CCBD DDDB . .', 'ACBB CACC DDDB ADBA . .'
      ]
    }, {
      name: 'Старая мельница', color: '#968340',
      flowers: ['lavender','poppy','sunflower','daisy','cosmos'],
      story: 'Мельник вышел на крыльцо и снял шляпу перед мастером цветов.',
      rows: [
        'CCE ADB BAD BCE EAD . .', 'BCC CDA EBA AEE DBD . .', 'ADDC CBBD CAAC BBAD . .',
        'CDAA DBBA BCAD CBDC . .', 'CCDD AABD CACB BBAD .', 'BBDC ADAC DCDA ACBB .'
      ]
    }, {
      name: 'Открытие театра', color: '#9e5182',
      flowers: ['dahlia','bell','daffodil','lily','peony'],
      story: 'После премьеры артисты вынесли на поклон охапки цветов из лавки.',
      rows: [
        'BBCD BACD EEAD AABD CECE . .', 'EEDC BBAD ACEC DAEA DCBB . .', 'BBDC DBED EAAD AACE CBEC . .',
        'CDDE AABC BCBD CEDE BAAE . .', 'BDEA CBCD CDEB BDCA AEAE . .', 'BBAC ADCD DBCD AABC .'
      ]
    }, {
      name: 'Цветочный поезд', color: '#407e69',
      flowers: ['cornflower','rose','daisy','fuchsia','sunflower'],
      story: 'Лев дал свисток. В каждом окне поезда виднеется маленький сад.',
      rows: [
        'BDB CEA CCD DBA EAE .', 'AACA DDEB CAEC BBEC BDDE .', 'BAAB ADAD EECC DDCB EBCE .',
        'EEEB BADC ADBE CBDA DCCA .', 'CCAE AADC DAEB ECDB BEBD .', 'DAEE EDAC BCDB EDBA ABCC .'
      ]
    }, {
      name: 'Лунная терраса', color: '#565693',
      flowers: ['iris','moon','orchid','marigold','tulip'],
      story: 'Над террасой взошла луна. К светящимся цветам слетелись мотыльки.',
      rows: [
        'CABDC CCBAA BBDDB AACDD .', 'CBCAB DDDBD AACAC ACBDB .', 'BADAD BCCBC AABAC DDBDC .',
        'CDADA BAACD BEDBB EBADC EEECC . .', 'BBEEA CEBDC CADED BCBEA AADDC . .', 'CCEBB ACBDE ADEEC EDBAD ADBAC . .'
      ]
    }, {
      name: 'Бал в оранжерее', color: '#bf6132',
      flowers: ['pansy','rose','lily','hydrangea','sunflower','peony'],
      story: 'Все витрины готовы! Роза вручила вам ключ от оранжереи и пригласила на первый танец.',
      rows: [
        'FAFE BBBC CDAE AADC FCFE DBDE .', 'DECF FFAB DDBA EBAD EBEC CCAF .', 'EAAF AEBF BECD BABC CCFD FEDD .',
        'BBEC EFBF CEBA DDCD ADAC FAFE .', 'BCACB ABEDE CBDAC EEBED ACDAD .', 'BCDDE EABBD DCACA CDBEE ACBAE .'
      ]
    }
  ];
  const levels = places.flatMap((place, index) => place.rows.map((row, i) => {
    const start = row.split(' ').map(s => s === '.' ? '' : s);
    const prize = { coins: 10 + 2 * index, xp: 4 + index, gems: i === place.rows.length - 1 ? 2 : 0 };
    return { start, capacity: Math.max(...start.map(s => s.length)), place, prize };
  }));

  const complete = (s, capacity) => s.length === capacity && s === s[0].repeat(capacity);
  const won = (board, capacity) => board.every(s => !s || complete(s, capacity));
  const indexIn = (arr, i) => Number.isInteger(i) && i >= 0 && i < arr.length;

  function possible(board, capacity, a, b) {
    if (!indexIn(board,a) || !indexIn(board,b) || a === b) return false;
    const source = board[a], dest = board[b];
    return !!source && !complete(source,capacity) && dest.length < capacity &&
      (!dest || dest.at(-1) === source.at(-1));
  }

  function move(board, a, b) {
    const next = board.slice();
    next[b] += next[a].at(-1);
    next[a] = next[a].slice(0,-1);
    return next;
  }

  // Две цифры на ход. Храним только историю, поле восстанавливаем из неё
  // при загрузке и отмене. Чужой или повреждённый ход принять невозможно.
  function replay(level, path) {
    if (typeof path !== 'string' || path.length % 2 || /[^0-9]/.test(path)) return null;
    let board = level.start;
    for (let i=0; i<path.length; i+=2) {
      const a = Number(path[i]), b = Number(path[i+1]);
      if (!possible(board,level.capacity,a,b)) return null;
      board = move(board,a,b);
    }
    return board;
  }

  // Кратчайшая подсказка именно с текущей позиции. Перестановка целых
  // полок не меняет задачу, поэтому повторно их исследовать не нужно.
  function solve(board, capacity) {
    if (won(board, capacity)) return '';
    const queue = [{ board, path: '' }], seen = new Set();
    for (let i=0; i<queue.length && i<12000; i++) {
      const { board, path } = queue[i];
      for (let a=0; a<board.length; a++) {
        const s = board[a];
        if (!s || complete(s,capacity)) continue;
        for (let b=0; b<board.length; b++) {
          if (!possible(board,capacity,a,b)) continue;
          if (!board[b] && (board.indexOf('') !== b || s === s[0].repeat(s.length))) continue;
          const next = move(board,a,b), key = next.slice().sort().join('/');
          if (seen.has(key)) continue;
          seen.add(key);
          const steps = path+a+b;
          if (won(next,capacity)) return steps;
          queue.push({ board: next, path: steps });
        }
      }
    }
    return null;
  }

  function normalize(state) {
    const raw = state.puzzle || {};
    const done = Number.isInteger(raw.done) ? Math.min(levels.length,Math.max(0,raw.done)) : 0;
    const index = indexIn(levels,raw.index) && raw.index <= done ? raw.index : Math.min(done,levels.length-1);
    const paths = {};
    for (let i=0; i<=done && i<levels.length; i++) {
      const path = raw.paths?.[i];
      if (!path) continue;
      const board = replay(levels[i],path);
      if (board && (i < done || !won(board,levels[i].capacity))) paths[i] = path;
    }
    const selected = raw.selected, level = levels[index], board = replay(level,paths[index] || '');
    const valid = indexIn(board,selected) && board[selected] && !complete(board[selected],level.capacity);
    state.puzzle = { done, index, paths, selected: valid ? selected : null };
  }

  function progress(state) {
    return { done: state.puzzle?.done || 0, total: levels.length };
  }

  function makePuzzle({ G, img, plantImg }) {
    let list = false, hint = null, restart = false, drop = null;
    const flower = (level, code) => level.place.flowers[code.charCodeAt(0)-65];

    function shelves(p, board, level) {
      const { capacity } = level;
      const cleared = won(board,capacity);
      return board.map((s, i) => {
        const ready = complete(s,capacity), chosen = p.selected === i;
        const valid = possible(board,capacity,p.selected,i) && (hint === null || hint === i);
        const classes = ['puzzle-stack', ready && 'sorted', chosen && 'picked',
          valid && 'target', hint === i && 'suggested', drop === i && 'placed'];
        const names = [...s].map(code=>G.flowers[flower(level,code)].name);
        const label = s ? 'сверху вниз ' + names.reverse().join(', ') : 'свободна';
        const status = ready ? ', собрана' : hint === i ? ', подсказка' : valid ? ', можно поставить горшок' : '';
        const cells = Array.from({length: capacity}, (_, j) =>
          `<span class="puzzle-slot">${j < s.length ? `<img src="${plantImg(flower(level,s[j]))}" alt="">` : ''}</span>`);
        return `<button data-action="puzzle-stack" data-id="${i}" class="${classes.filter(Boolean).join(' ')}"
          aria-pressed="${chosen}" aria-label="Полка ${i+1}, ${label}${status}"
          ${cleared || ready || restart?'disabled':''}>
          <b>${i+1}${ready?' ✓':''}</b>${cells.join('')}
        </button>`;
      }).join('');
    }

    function payment(prize) {
      const items = [['coin','Монеты',prize.coins],['star','Опыт',prize.xp],['gem','Кристаллы',prize.gems]];
      return `<span class="reward">${items.filter(([, , n])=>n).map(([id,label,n])=>
        `<span class="amount">${img(id,label)}+${n}</span>`).join('')}</span>`;
    }

    function tools(p, cleared, count) {
      if (cleared) {
        const next = p.index+1;
        return `<button data-action="puzzle-${next<levels.length?'next':'list'}">${next<levels.length?'Уровень '+(next+1)+' ›':'Все уровни'}</button>`;
      }
      if (restart) return `<button data-action="puzzle-cancel">Отмена</button>
        <button data-action="puzzle-confirm">Начать заново</button>`;
      const icon = path => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
      const disabled = count ? '' : 'disabled';
      return `<button data-action="puzzle-undo" ${disabled}>${icon('M9 4L3 10l6 6M4 10h10a7 7 0 0 1 7 7v2')}Назад</button>
        <button data-action="puzzle-reset" ${disabled}>${icon('M4 5v6h6M4.6 10A8.3 8.3 0 1 1 6 18')}Заново</button>
        <button data-action="puzzle-hint">${icon('M9 21h6m-6-4c0-3-4-4-4-9a7 7 0 0 1 14 0c0 5-4 6-4 9Z')}Подсказка</button>`;
    }

    function play(p) {
      const level = levels[p.index], path = p.paths[p.index] || '';
      const board = replay(level,path), cleared = won(board,level.capacity);
      const count = path.length/2;
      const prize = payment(level.prize);
      const guide = hint !== null ? `С полки ${p.selected+1} на полку ${hint+1}.` :
        p.selected !== null ? 'Поставьте горшок на полку со стрелкой.' : 'Соберите на каждой полке один сорт.';
      const mini = {
        type:'puzzle',
        title:`<button data-action="puzzle-list" aria-label="Уровень ${p.index+1} из ${levels.length}. Открыть список уровней">Ур. ${p.index+1} ▾</button>`,
        count:`<span>Ходы</span> ${count}`,
        tip:cleared || restart ? '' : `<span>${guide}</span>${p.index<p.done?'':prize}`,
        help:`<p><b>${level.place.name} · Уровень ${p.index+1}</b></p>
          <p>Нажмите на полку, чтобы взять верхний горшок. Переставьте его на пустую полку или к цветам того же сорта. Для отмены выбора нажмите на ту же полку.</p>
          <p>Заполните каждую занятую полку цветами одного сорта. Запасы сада сохранятся.</p>
          <p>${p.index<p.done?'Награда уже получена':'За первое прохождение'}</p>${prize}
          <p>Каждые шесть новых уровней дают каплю солнечной росы.</p>`
      };
      const message = cleared ? `${level.prize.gems ? level.place.story : 'Витрина готова!'}<div class="row">Награда получена ${prize}</div>` :
        restart ? 'Начать уровень заново? Все ходы на этом уровне будут отменены.' : '';
      const columns = board.length < 5 ? board.length : Math.ceil(board.length/2);
      const html = `<section class="puzzle-shop${board.length<5?' arched':''}" style="--columns:${columns};--fabric:${level.place.color}">
          <div class="puzzle-awning"><b>${level.place.name}</b></div>
          <div class="puzzle-shelves">${shelves(p,board,level)}</div>
          ${message?`<div class="puzzle-message" role="status">${message}</div>`:''}
        </section>
        <div class="puzzle-tools">${tools(p,cleared,count)}</div>`;
      return {mini,html};
    }

    function catalog(p) {
      let i=0;
      return `<section class="puzzle-map">
        <div class="puzzle-head"><button data-action="puzzle-list">‹ К полкам</button><b>Готово ${p.done} / ${levels.length}</b></div>
        <p class="hint">Разберите цветы во всех лавках. Пройденные уровни можно повторить бесплатно.</p>
        ${places.map(place=>`<div class="tile" style="--fabric:${place.color}">
          <strong>${place.name}</strong>
          <div>${place.rows.map(()=>{
            const n = i++;
            return `<button data-action="puzzle-level" data-id="${n}" class="${n<p.done?'won':''}"
              aria-current="${p.index===n}" aria-label="Уровень ${n+1}${n<p.done?', пройден':''}" ${n>p.done?'disabled':''}>${n+1}</button>`;
          }).join('')}</div>
        </div>`).join('')}
      </section>`;
    }

    function view(state) {
      const screen = list ? {html:catalog(state.puzzle)} : play(state.puzzle);
      drop = null;
      return { name:'Цветочная лавка', icon:'florist', ...screen };
    }

    // Панель перерисовывается после каждого хода. Оставляем управление
    // клавиатурой на полке или подсказанном месте для перемещения.
    function keepFocus() {
      if (typeof document === 'undefined') return;
      const key = document.activeElement;
      if (!key?.matches('[data-action^="puzzle-"]:focus-visible')) return;
      const { action, id } = key.dataset;
      queueMicrotask(() => {
        const panel = document.querySelector('#dialog[open][data-panel=puzzle]');
        if (!panel) return;
        const next = panel.querySelector('.suggested, .puzzle-map [aria-current=true], [data-action=puzzle-next], [data-action=puzzle-confirm]') ||
          [...panel.querySelectorAll('button:enabled')].find(btn=>btn.dataset.action===action && btn.dataset.id===id) ||
          panel.querySelector('.puzzle-stack:enabled, [data-action=puzzle-list]');
        next?.focus();
      });
    }

    function act(state, action, id) {
      keepFocus();
      const p = state.puzzle;
      const i = id === '' || id == null ? NaN : Number(id), level = levels[p.index];
      const path = p.paths[p.index] || '', board = replay(level,path);
      const cleared = won(board,level.capacity);
      const confirm = restart;
      restart = false;
      hint = drop = null;
      const choose = next => {
        list = false;
        p.index = next;
        p.selected = null;
        const target = levels[next];
        if (won(replay(target,p.paths[next] || ''),target.capacity)) delete p.paths[next];
      };
      if (action === 'puzzle-list') {
        list = !list;
        return;
      }
      if (action === 'puzzle-level' && indexIn(levels,i) && i <= p.done) {
        choose(i);
        return;
      }
      if (cleared) {
        if (action === 'puzzle-next' && p.index+1<levels.length) choose(p.index+1);
        return;
      }
      if (action === 'puzzle-undo' || (action === 'puzzle-confirm' && confirm)) {
        const steps = action === 'puzzle-undo' ? path.slice(0,-2) : '';
        if (steps) p.paths[p.index] = steps;
        else delete p.paths[p.index];
        p.selected = null;
        return;
      }
      if (action === 'puzzle-reset' && path) {
        restart = true;
        return;
      }
      if (action === 'puzzle-hint') {
        const route = solve(board,level.capacity);
        if (!route) {
          p.selected = null;
          return {toast:'Из этого положения не видно решения. Нажмите «Назад» и попробуйте другой ход.'};
        }
        p.selected = Number(route[0]);
        hint = Number(route[1]);
        return;
      }
      if (action !== 'puzzle-stack' || !indexIn(board,i) || complete(board[i],level.capacity)) return;
      if (p.selected === i) {
        p.selected = null;
        return;
      }
      if (p.selected === null) {
        if (!board[i]) return {toast:'Сначала выберите полку с цветами.'};
        if (!board.some((_,b)=>possible(board,level.capacity,i,b))) {
          return {toast:'Этот горшок пока некуда поставить. Попробуйте взять цветы с другой полки.'};
        }
        p.selected = i;
        return;
      }
      if (!possible(board,level.capacity,p.selected,i)) {
        return {toast:'Выберите полку со стрелкой. Чтобы вернуть горшок, нажмите на него ещё раз.'};
      }
      const next = move(board,p.selected,i);
      p.paths[p.index] = path+p.selected+i;
      p.selected = null;
      drop = i;
      if (won(next,level.capacity)) {
        if (p.index === p.done) {
          p.done++;
          for (const [key,n] of Object.entries(level.prize)) state[key] += n;
        }
        return { sound:level.prize.gems?'level':'reward' };
      }
      const sound = complete(next[i],level.capacity)?'butterfly':'plant';
      if (!next.some((_,a)=>next.some((_,b)=>possible(next,level.capacity,a,b)))) {
        return {sound,toast:'Свободных ходов нет. Нажмите «Назад», чтобы отменить последний ход.'};
      }
      return {sound};
    }
    function load(state) {
      list = restart = false;
      hint = drop = null;
      normalize(state);
    }
    return { normalize:load, progress, view, act };
  }

  if (typeof window !== 'undefined') window.makePuzzle = makePuzzle;
  if (typeof module !== 'undefined') module.exports = { makePuzzle, levels, possible, replay, solve, won };
})();
