(() => {
  'use strict';
  const cfg = () => window.GameCfg || { vol: 8, vo: 1, sfx: 1, mus: 1 };
  let ctx, master, sfxBus, voiceBus, musicBus, unlocked = false;
  const voices = new Map();
  const samples = new Map();
  let currentLevel = 0, requestedLevel = 0, ambienceNodes = [], ambienceTimers = [];
  let ambienceAudio = null, ambienceGain = null, menuNodes = [], menuTimer = null, requestedMenu = false;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const volume = () => clamp((Number(cfg().vol) || 0) / 10, 0, 1);
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = volume(); master.connect(ctx.destination);
      sfxBus = ctx.createGain(); sfxBus.connect(master);
      voiceBus = ctx.createGain(); voiceBus.connect(master);
      musicBus = ctx.createGain(); musicBus.connect(master);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    unlocked = true;
    return true;
  }
  function sync() {
    if (!ctx) return;
    master.gain.setTargetAtTime(volume(), ctx.currentTime, .025);
    sfxBus.gain.setTargetAtTime(cfg().sfx ? 1 : 0, ctx.currentTime, .025);
    voiceBus.gain.setTargetAtTime(cfg().vo ? 1 : 0, ctx.currentTime, .025);
    musicBus.gain.setTargetAtTime(cfg().mus ? 1 : 0, ctx.currentTime, .08);
  }
  // Resume on the first user gesture; browsers require a gesture before audio playback.
  ['pointerdown', 'keydown', 'touchstart'].forEach(type => window.addEventListener(type, () => { ensure(); sync(); if (requestedMenu && cfg().mus) startMenuMusic(); }, { once: true, capture: true }));
  function tone(freq, duration, type, gain, bus, endFreq) {
    if (!ensure()) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (endFreq) o.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + duration);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, gain), t + .012);
    g.gain.exponentialRampToValueAtTime(.0001, t + duration);
    o.connect(g); g.connect(bus || sfxBus); o.start(t); o.stop(t + duration + .03);
  }
  function noise(duration, gain, filterType, freq, bus, fadeIn = .015) {
    if (!ensure()) return null;
    const frames = Math.ceil(ctx.sampleRate * duration), buffer = ctx.createBuffer(1, frames, ctx.sampleRate), data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buffer; f.type = filterType || 'lowpass'; f.frequency.value = freq || 1000; f.Q.value = .6;
    const t = ctx.currentTime; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(gain, t + fadeIn); g.gain.setValueAtTime(gain, Math.max(t + fadeIn, t + duration - .12)); g.gain.linearRampToValueAtTime(.0001, t + duration);
    src.connect(f); f.connect(g); g.connect(bus || sfxBus); src.start(t); src.stop(t + duration + .02); return { src, f, g };
  }
  function stopAmbience() {
    ambienceTimers.forEach(clearInterval); ambienceTimers = [];
    const t = ctx ? ctx.currentTime : 0;
    if (ambienceGain && ctx) ambienceGain.gain.setTargetAtTime(.0001, t, .08);
    if (ambienceAudio) { const a = ambienceAudio; setTimeout(() => { a.pause(); a.currentTime = 0; }, 350); }
    ambienceAudio = null; ambienceGain = null;
    ambienceNodes.forEach(n => {
      try {
        if (n.gain) n.gain.gain.setTargetAtTime(.0001, t, .04);
        setTimeout(() => { try { n.stop && n.stop(); n.disconnect && n.disconnect(); } catch (_) {} }, 250);
      } catch (_) {}
    });
    ambienceNodes = []; currentLevel = 0;
  }
  function addLoopOsc(freq, type, gain, detune = 0) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = freq; o.detune.value = detune; g.gain.value = gain;
    o.connect(g); g.connect(musicBus); o.start(); ambienceNodes.push(o, g); return { o, g };
  }
  function stopMenuMusic(){if(menuTimer){clearInterval(menuTimer);menuTimer=null}const t=ctx?ctx.currentTime:0;menuNodes.forEach(n=>{try{if(n.gain)n.gain.gain.setTargetAtTime(.0001,t,.08);setTimeout(()=>{try{n.stop&&n.stop();n.disconnect&&n.disconnect()}catch(_){ }},250)}catch(_){}});menuNodes=[]}
  function startMenuMusic(){if(!ensure()||!cfg().mus)return;stopAmbience();if(menuNodes.length)return;const base=ctx.currentTime;[[110,.028,'sine'],[164.81,.018,'triangle'],[220,.012,'sine']].forEach(([f,v,type])=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,base);g.gain.linearRampToValueAtTime(v,base+1.2);o.connect(g);g.connect(musicBus);o.start(base);menuNodes.push(o,g)});const notes=[329.63,392,493.88,392,293.66,349.23,440,349.23];let i=0;const pulse=()=>{if(!requestedMenu||currentLevel||!cfg().mus)return;const f=notes[i++%notes.length];tone(f,.72,'sine',.016,musicBus,f*.995)};pulse();menuTimer=setInterval(pulse,760)}
  function addLoopNoise(gain, filter, freq, rate = 1) {
    const frames = ctx.sampleRate * 3, b = ctx.createBuffer(1, frames, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < frames; i++) d[i] = Math.random() * 2 - 1;
    const fade = Math.floor(ctx.sampleRate * .08);
    for (let i = 0; i < fade; i++) { const x = i / fade, a = d[i], z = d[frames - fade + i]; d[i] = z * (1 - x) + a * x; }
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; s.loop = true; s.playbackRate.value = rate;
    f.type = filter; f.frequency.value = freq; f.Q.value = .5; g.gain.value = gain;
    s.connect(f); f.connect(g); g.connect(musicBus); s.start(); ambienceNodes.push(s, f, g); return g;
  }
  function startAmbience(level) {
    requestedLevel = level;
    if (!ensure() || !cfg().mus || level === currentLevel) return;
    stopAmbience(); currentLevel = level;
    const loops = { 1: 'level_1_hum_loop', 2: 'level_2_pool_loop', 3: 'level_3_meadow_loop' };
    try {
      const a = new Audio(`assets/audio/sfx/${loops[level]}.ogg`); a.loop = true; a.preload = 'auto';
      const src = ctx.createMediaElementSource(a), g = ctx.createGain(); g.gain.value = .42;
      src.connect(g); g.connect(musicBus); ambienceAudio = a; ambienceGain = g;
      a.play().catch(() => { if (ambienceAudio === a) ambienceAudio = null; });
      return;
    } catch (_) { /* Fall back to synthesized ambient if file playback is unavailable. */ }
    if (level === 1) {
      // Fluorescent fixture: steady electrical hum and faint, filtered ballast buzz.
      addLoopOsc(59.8, 'sine', .075); addLoopOsc(119.6, 'triangle', .018);
      const buzz = addLoopNoise(.018, 'bandpass', 1200, .7); buzz.gain.value = .018;
    } else if (level === 2) {
      // Indoor pool: soft water wash, low pool-room rumble and distant drips.
      addLoopNoise(.105, 'lowpass', 560, .82); addLoopNoise(.025, 'bandpass', 1700, .58);
      addLoopOsc(82, 'sine', .022); addLoopOsc(110, 'sine', .012);
      ambienceTimers.push(setInterval(() => { if (currentLevel === 2 && cfg().mus) { const f = 450 + Math.random() * 700; tone(f, .18 + Math.random() * .12, 'sine', .018, musicBus, f * .55); } }, 1400));
    } else if (level === 3) {
      // Open meadow: airy wind bed and sparse, original synthesized bird calls.
      addLoopNoise(.075, 'lowpass', 900, .64); addLoopNoise(.018, 'highpass', 2400, .41);
      ambienceTimers.push(setInterval(() => {
        if (currentLevel !== 3 || !cfg().mus) return;
        const base = 1700 + Math.random() * 1400;
        tone(base, .10, 'sine', .012, musicBus, base * 1.45);
        setTimeout(() => tone(base * 1.22, .09, 'sine', .010, musicBus, base * .9), 115);
        if (Math.random() > .55) setTimeout(() => tone(base * .82, .12, 'sine', .009, musicBus, base * 1.2), 260);
      }, 2100));
    }
  }
  function effect(id, arg) {
    switch (id) {
      case 'ui_click': tone(540, .055, 'sine', .055); tone(760, .045, 'sine', .024); break;
      case 'ui_hover': tone(640, .035, 'sine', .018); break;
      case 'opt_sens': tone(440, .035, 'triangle', .018); break;
      case 'opt_vol': sync(); tone(610, .045, 'sine', .024); break;
      case 'step': {
        const phase = Number(arg) || 1;
        if (phase === 1) { noise(.12, .07, 'lowpass', 720); tone(105, .09, 'triangle', .022); }
        else if (phase === 2) { noise(.15, .055, 'bandpass', 1250); tone(180, .075, 'sine', .016); }
        else { noise(.11, .035, 'highpass', 1900); tone(240, .045, 'triangle', .012); }
        break;
      }
      case 'orb': tone(660, .17, 'sine', .075, sfxBus, 990); setTimeout(() => tone(990, .20, 'sine', .055, sfxBus, 1320), 65); break;
      case 'door_open': noise(.72, .06, 'lowpass', 460); tone(100, .7, 'triangle', .022, sfxBus, 62); break;
      case 'fall': tone(260, .45, 'sawtooth', .05, sfxBus, 58); noise(.35, .035, 'lowpass', 650); break;
      case 'wrong': { const a=ctx.currentTime;[0,1,2].forEach((i)=>{const o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();o.type=i===1?'triangle':'sawtooth';o.frequency.setValueAtTime(720-i*170,a);o.frequency.exponentialRampToValueAtTime(235-i*30,a+.82);f.type='bandpass';f.frequency.setValueAtTime(1000-i*240,a);f.frequency.exponentialRampToValueAtTime(650-i*110,a+.82);f.Q.value=1.4;g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(.026/(i+1),a+.12);g.gain.exponentialRampToValueAtTime(.0001,a+.9);o.connect(f);f.connect(g);g.connect(sfxBus);o.start(a);o.stop(a+.93)});noise(.82,.025,'bandpass',1200,sfxBus,.08);break; }
      case 'slide_enter': noise(.52, .065, 'bandpass', 780); tone(280, .5, 'sine', .024, sfxBus, 90); break;
      case 'level_clear': tone(523, .22, 'sine', .045); setTimeout(() => tone(659, .24, 'sine', .045), 150); setTimeout(() => tone(784, .32, 'sine', .05), 300); break;
      case 'ending': tone(392, 1.8, 'sine', .032, sfxBus, 587); setTimeout(() => tone(523, 1.5, 'sine', .026, sfxBus, 784), 240); break;
      case 'anomaly_eye': tone(220, .7, 'sine', .04, sfxBus, 72); break;
      case 'anomaly_red': noise(.55, .055, 'lowpass', 500); tone(145, .65, 'sawtooth', .025, sfxBus, 70); break;
      case 'anomaly_horse': tone(330, .23, 'triangle', .04, sfxBus, 180); setTimeout(() => tone(245, .31, 'triangle', .035, sfxBus, 130), 170); break;
      case 'anomaly_duck': tone(780, .13, 'square', .03, sfxBus, 540); setTimeout(() => tone(620, .16, 'square', .024, sfxBus, 450), 135); break;
    }
  }
  function playSample(name) {
    try {
      let a = samples.get(name);
      if (!a) {
        a = new Audio(`assets/audio/sfx/${name}.ogg`); a.preload = 'auto';
        const src = ctx.createMediaElementSource(a); src.connect(sfxBus);
        samples.set(name, a);
      }
      a.currentTime = 0; a.play().catch(() => {}); return true;
    } catch (_) { return false; }
  }
  function playVoice(id) {
    if (!cfg().vo || !id) return;
    let audio = voices.get(id);
    if (!audio) {
      audio = new Audio(`assets/audio/vo/${encodeURIComponent(id)}.mp3`);
      audio.preload = 'auto'; audio.addEventListener('error', () => voices.delete(id), { once: true });
      voices.set(id, audio);
    }
    try {
      if (!ensure()) return;
      sync(); audio.volume = 1;
      // The element uses the master volume through a media-element node where available.
      if (!audio._connected && ctx.createMediaElementSource) {
        try { const src = ctx.createMediaElementSource(audio); src.connect(voiceBus); audio._connected = true; } catch (_) { audio.volume = volume() * (cfg().vo ? 1 : 0); }
      }
      if (!audio._connected) audio.volume = volume();
      voices.forEach((other, key) => { if (key !== id) { other.pause(); other.currentTime = 0; } });
      audio.currentTime = 0; audio.play().catch(() => {});
    } catch (_) { /* Audio stays optional if the browser or file cannot play it. */ }
  }
  window.GameAudio = {
    play(id, arg) {
      if (typeof id !== 'string') return;
      if (id.startsWith('vo:')) { playVoice(id.slice(3)); return; }
      if (id === 'menu_music') { requestedMenu=true;requestedLevel=0;stopAmbience();if(ctx&&cfg().mus)startMenuMusic();return; }
      if (id.startsWith('level_')) { const n = Number(id.slice(6)); if (n >= 1 && n <= 3) { requestedMenu=false;stopMenuMusic();requestedLevel = n; if (cfg().mus) startAmbience(n); else stopAmbience(); } return; }
      if (!cfg().sfx && id !== 'opt_vol') return;
      if (id === 'opt_vol') sync();
      if (!ensure()) return;
      sync();
      const sampleMap = { ui_click:'ui_click', ui_hover:'ui_hover', opt_sens:'opt_sens', opt_vol:'opt_vol', orb:'orb', door_open:'door_open', fall:'fall', wrong:'wrong', slide_enter:'slide_enter', level_clear:'level_clear', ending:'ending', anomaly_eye:'anomaly_eye', anomaly_red:'anomaly_red', anomaly_horse:'anomaly_horse', anomaly_duck:'anomaly_duck' };
      const sample = id === 'step' ? null : sampleMap[id];
      if (sample && playSample(sample)) return;
      effect(id, arg);
    },
    unlock() { ensure(); sync(); },
    stop() { if (ctx) {stopAmbience();stopMenuMusic()} voices.forEach(a => a.pause()); }
  };
  // Live option changes update levels and can mute/resume ambience without restarting gameplay.
  setInterval(() => {
    if (!ctx) return;
    sync();
    if (!cfg().mus && currentLevel) stopAmbience();
    else if (!cfg().mus && menuNodes.length) stopMenuMusic();
    else if (cfg().mus && requestedMenu && !menuNodes.length && !currentLevel) startMenuMusic();
    else if (cfg().mus && requestedLevel && !currentLevel) startAmbience(requestedLevel);
  }, 250);
})();
