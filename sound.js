(function () {
  'use strict';

  let ctx, effects, music, noise, timer, nextBar = 0, bar = 0;
  let soundOn = true, musicOn = false;
  const last = new Map();
  const hz = note => 440 * 2 ** ((note - 69) / 12);

  function envelope(bus, t, length, volume, attack) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(volume, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    gain.connect(bus);
    return gain;
  }

  function note(bus, t, pitch, length, volume, wave = 'sine', slide = 0, attack = 0.008) {
    const osc = ctx.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(hz(pitch), t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(hz(pitch + slide), t + length * 0.68);
    osc.connect(envelope(bus, t, length, volume, attack));
    osc.start(t);
    osc.stop(t + length);
    return osc;
  }

  function rustle(t, length, frequency, volume) {
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    src.buffer = noise;
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    src.connect(filter);
    filter.connect(envelope(effects, t, length, volume, 0.015));
    src.start(t, Math.random() * 0.3, length);
  }

  function play(id) {
    if (!ctx || !soundOn || document.hidden) return;
    const t = ctx.currentTime;
    if (t - (last.get(id) ?? -1) < 0.05) return;
    last.set(id, t);
    const bells = (pitches, step, delay = 0) => pitches.forEach((p, i) => {
      const start = t + delay + i * step;
      note(effects, start, p, 0.55, 0.057);
      note(effects, start, p + 12.06, 0.19, 0.012);
    });
    switch (id) {
      case 'tap': note(effects, t, 74, 0.1, 0.06, 'sine', -9); break;
      case 'plant':
        rustle(t, 0.25, 1150, 0.12);
        note(effects, t + 0.04, 52, 0.23, 0.11, 'triangle', -9);
        note(effects, t + 0.1, 67, 0.22, 0.05, 'sine', 5);
        break;
      case 'water':
        rustle(t, 0.58, 2400, 0.08);
        [69, 74, 67, 79, 74].forEach((p, i) => note(effects, t + 0.075 * i, p, 0.19, 0.047, 'sine', 10));
        break;
      case 'harvest': bells([72, 76, 79], 0.052); break;
      case 'coin': bells([88, 93], 0.068); break;
      case 'reward': bells([67, 72, 76, 79, 84], 0.095); break;
      case 'decor': bells([76, 83, 86, 91], 0.075); break;
      case 'butterfly': bells([86, 91, 88, 93], 0.052); break;
      case 'level': bells([60, 67, 72, 76, 79, 76, 84], 0.107); break;
      case 'build':
        [51, 55, 60].forEach((p, i) => {
          const start = t + i * 0.15;
          note(effects, start, p, 0.19, 0.13, 'triangle', -4);
          rustle(start, 0.09, 720, 0.16);
        });
        bells([72, 79, 84], 0.08, 0.41);
        break;
      case 'cat':
        [0, 12, 19].forEach((offset, i) => {
          const meow = note(effects, t, 67 + offset, 0.56, 0.06 / (i + 1), 'sine', 0, 0.12);
          meow.frequency.exponentialRampToValueAtTime(hz(75 + offset), t + 0.1);
          meow.frequency.exponentialRampToValueAtTime(hz(66 + offset), t + 0.36);
        });
        break;
    }
  }

  // В каждом такте 6/8 указаны три ноты аккорда, затем мелодия с паузами.
  const song = [
    [48, 55, 64, 67, 0, 69, 72, 0, 76], [43, 55, 62, 74, 0, 0, 71, 0, 0],
    [45, 52, 60, 69, 0, 72, 76, 0, 79], [41, 53, 60, 77, 0, 76, 72, 0, 0],
    [50, 57, 65, 74, 0, 0, 69, 0, 65], [43, 55, 62, 67, 0, 71, 74, 0, 0],
    [48, 55, 64, 72, 0, 76, 67, 0, 0], [48, 55, 62],
    [41, 53, 60, 69, 0, 72, 77, 0, 76], [48, 55, 64, 79, 0, 0, 76, 0, 72],
    [50, 57, 65, 74, 0, 69, 65, 0, 0], [43, 55, 62, 67, 0, 0, 0, 0, 67],
    [45, 52, 60, 72, 0, 76, 81, 0, 79], [41, 53, 60, 77, 0, 76, 72, 0, 69],
    [43, 55, 62, 71, 0, 74, 67, 0, 0], [48, 55, 64, 72]
  ];

  // Расписание привязано к часам аудиоконтекста, таймер только пополняет очередь.
  function schedule() {
    clearTimeout(timer);
    if (!music || document.hidden || ctx.state !== 'running') return;
    const beat = 0.31;
    if (nextBar < ctx.currentTime) nextBar = ctx.currentTime + 0.03;
    while (nextBar < ctx.currentTime + 0.45) {
      const [bass, fifth, third, ...tune] = song[bar % song.length];
      note(music, nextBar, bass, 2.4, 0.053, 'triangle', 0, 0.058);
      [fifth, third, fifth + 12, third].forEach((p, i) =>
        note(music, nextBar + (i + 1) * beat, p, 1.65, 0.018, 'sine', 0, 0.03));
      tune.forEach((p, i) => {
        if (!p) return;
        const start = nextBar + beat * i;
        note(music, start, p, 1.76, 0.032, 'sine', 0, 0.036);
        if (bar >= song.length) note(music, start, p - 12, 1.35, 0.016, 'triangle', 0, 0.04);
      });
      bar = (bar + 1) % (2 * song.length);
      nextBar += 6 * beat;
    }
    timer = setTimeout(schedule, (nextBar - ctx.currentTime - 0.4) * 1000);
  }

  function set(sound, melody) {
    soundOn = Boolean(sound);
    musicOn = Boolean(melody);
    if (!ctx) return;
    effects.gain.setTargetAtTime(soundOn ? 1 : 0, ctx.currentTime, 0.01);
    if (musicOn && !music) {
      music = ctx.createGain();
      music.connect(ctx.destination);
      nextBar = 0;
      schedule();
    } else if (!musicOn && music) {
      clearTimeout(timer);
      music.gain.setTargetAtTime(0, ctx.currentTime, 0.045);
      music = null;
    }
  }

  function unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || document.hidden) return;
    if (!ctx) {
      try { ctx = new Audio(); } catch { return; }
      effects = ctx.createGain();
      effects.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      ctx.onstatechange = schedule;
      set(soundOn, musicOn);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }

  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) {
      clearTimeout(timer);
      ctx.suspend().catch(() => {});
    } else {
      ctx.resume().then(schedule).catch(() => {});
    }
  });
  window.Sounds = { unlock, set, play };
})();
