'use strict';

window.makePost = function makePost({G, img, plantImg}) {
  let turn;

  function payment(prize) {
    const items = [['coin', 'Монеты', prize.coins], ['gem', 'Кристаллы', prize.gems], ['star', 'Опыт', prize.xp]];
    return `<span class="reward">${items.filter(([, , n])=>n>0).map(([id,label,n])=>
      `<span class="amount">${img(id,label)}+${n}</span>`).join('')}</span>`;
  }

  function card(post, id, index) {
    const found = post.found.includes(index);
    const visible = found || post.open.includes(index);
    const change = turn?.flip===index ? ' reveal' : turn?.pair===index ? ' pair' : '';
    const face = found ? ' matched' : visible ? ' face' : '';
    const label = visible ? G.flowers[id].name + (found ? ', пара найдена' : '') : 'закрыта';
    const locked = found || (visible && post.open.length===1);
    return `<button class="post-card${face}${change}" data-action="post-flip" data-id="${index}"
      aria-label="Открытка ${index+1}, ${label}" ${locked?'disabled':''}>
      ${visible ? `<img src="${plantImg(id)}" alt="">` : img('guests')}
      ${found ? '<b aria-hidden="true">✓</b>' : ''}
    </button>`;
  }

  function board(post, round, prize) {
    const pairs = post.deck.length/2;
    const columns = pairs===3 ? 3 : 4;
    const rows = Math.ceil(post.deck.length/columns);
    const instruction = post.open.length===2 ? 'Разные цветы. Откройте следующую.' :
      post.open.length===1 ? 'Найдите такую же открытку.' :
      post.found.length ? 'Пара найдена! Ищите следующую.' : 'Открывайте одинаковые цветы парами.';
    const seeds = prize.flower ? G.flowers[prize.flower].name : '';
    return {
      mini:{
        type:'post', ratio:columns/rows,
        title:`Раунд ${round}`, count:`<span>Пары</span> ${post.found.length/2} / ${pairs}`,
        tip:`<span>${instruction}</span>${seeds?`<b class="amount">${img('seeds','Семена')}${seeds}</b>`:payment(prize)}`,
        help:`<p>Откройте две открытки. Одинаковые цветы останутся на столе. Если они разные, просто откройте следующую открытку.</p>
          <p>Найдите все пары. Время и число попыток не ограничены.</p>
          <div class="row">За раунд ${payment(prize)}</div>
          ${seeds?`<p>Роза пришлёт семена «${seeds}».</p>`:''}
          <p>За каждый третий раунд вы получите ещё и каплю солнечной росы.</p>`
      },
      html:`<div class="post-deck" style="--columns:${columns};--rows:${rows}" role="group"
        aria-label="Открытки, найдено пар ${post.found.length/2} из ${pairs}">
        ${post.deck.map((id,i)=>card(post,id,i)).join('')}
      </div>`
    };
  }

  function complete(post, round, prize) {
    const next = G.postReward(round+1);
    const bouquet = [...new Set(post.deck)].filter(id=>id!==prize.flower).slice(0,prize.flower ? 2 : 3);
    if (prize.flower) bouquet.splice(1,0,prize.flower);
    return `<section class="post-sent">
      <div class="post-bouquet" aria-hidden="true">${bouquet.map(id=>`<img src="${plantImg(id)}" alt="">`).join('')}</div>
      <div role="status">
        <h2>Почта разобрана!</h2>
        <p>Раунд ${round} · Пар ${post.deck.length/2} · Попыток ${post.moves}</p>
      </div>
      <div class="post-prize tile">
        <div class="row"><b>Получено</b>${payment(prize)}</div>
        ${round%3===0?'<p>И капля солнечной росы</p>':''}
        ${prize.flower ? `<p class="post-seed">Роза прислала семена «${G.flowers[prize.flower].name}». Их уже можно посадить в саду.</p>` : ''}
      </div>
      <button class="action big" data-action="post-next"><span>Следующий раунд</span></button>
      ${next.flower ? `<p class="hint">В награду за него вы получите семена «${G.flowers[next.flower].name}».</p>` : ''}
      <div class="post-links">
        ${prize.flower ? `<button data-action="plantBonus" data-id="${prize.flower}">${img('seeds')} Посадить</button>` : ''}
        <button data-open="welcome">${img('home')} К новоселью</button>
      </div>
    </section>`;
  }

  function view(state) {
    const post = state.post;
    const round = post.rounds + (post.done ? 0 : 1);
    const prize = G.postReward(round);
    const view = post.done ? {html:complete(post,round,prize)} : board(post,round,prize);
    turn = null;
    return {name:'Цветочная почта', icon:'mailbox', ...view};
  }

  function act(button, state) {
    const index = Number(button.dataset.id);
    const {open,found} = state.post;
    const first = open[0], count = found.length;
    if (button.dataset.action==='post-flip') {
      if (!G.flip(state,index)) return;
      turn = {flip:index, pair:state.post.found.length>count ? first : null};
    } else if (button.dataset.action!=='post-next' || !G.nextPost(state)) return;

    // После полной перерисовки панели сохраняем место игрока в порядке обхода.
    if (button.matches(':focus-visible')) {
      queueMicrotask(()=>{
        const cards = [...document.querySelectorAll('#dialog[open] [data-action=post-flip]:enabled')];
        const target = cards.find(node=>Number(node.dataset.id)>index) || cards[0] ||
          document.querySelector('#dialog[open] [data-action=post-next]');
        target?.focus();
      });
    }
    if (state.post.done) return 'reward';
    if (state.post.found.length>count) return 'butterfly';
  }

  return {view, act};
};
