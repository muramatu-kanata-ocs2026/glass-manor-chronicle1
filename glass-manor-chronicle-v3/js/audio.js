/* =========================================================
   Web Audio API 動的サウンドエンジン
   （雨音アンビエント＋シーン別ピアノBGM＋鐘の音＋効果音）
   ========================================================= */
window.GameAudio = (() => {
  "use strict";

  let ctx = null;
  let enabled = true;
  let initialized = false;
  let rainGain = null;
  let bgmTimer = null;
  let currentTrack = null;
  let stepIdx = 0;

  const TRACKS = {
    mystery: {
      tempoMs: 680,
      notes: [220, 261.63, 329.63, 392, 329.63, 293.66, 261.63, 246.94],
      wave: "triangle",
      vol: 0.032
    },
    explore: {
      tempoMs: 560,
      notes: [196, 246.94, 293.66, 369.99, 329.63, 293.66, 246.94, 220],
      wave: "sine",
      vol: 0.03
    },
    showdown: {
      tempoMs: 260,
      notes: [146.83, 146.83, 220, 174.61, 164.81, 220, 196, 174.61],
      wave: "sawtooth",
      vol: 0.024
    },
    dawn: {
      tempoMs: 740,
      notes: [261.63, 329.63, 392, 523.25, 493.88, 392, 329.63, 293.66],
      wave: "sine",
      vol: 0.036
    }
  };

  function init() {
    if (initialized) {
      if (ctx && ctx.state === "suspended") ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    initialized = true;
    startRain();
  }

  function startRain() {
    if (!ctx) return;
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      data[i] = (last + 0.038 * w) / 1.038;
      last = data[i];
      data[i] *= 2.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 900;
    filter.Q.value = 0.65;

    rainGain = ctx.createGain();
    rainGain.gain.value = enabled ? 0.038 : 0;

    src.connect(filter);
    filter.connect(rainGain);
    rainGain.connect(ctx.destination);
    src.start();
  }

  function setRainLevel(level) {
    if (!rainGain || !ctx) return;
    const target = enabled ? 0.045 * level : 0;
    rainGain.gain.setTargetAtTime(target, ctx.currentTime, 0.25);
  }

  function playTone(freq, dur = 0.3, type = "sine", vol = 0.06, delay = 0) {
    if (!enabled || !ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = type === "sawtooth" ? 1100 : 2800;

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.04);
  }

  function playBGM(trackName) {
    if (currentTrack === trackName) return;
    currentTrack = trackName;
    clearInterval(bgmTimer);
    stepIdx = 0;

    const tr = TRACKS[trackName];
    if (!tr) return;

    bgmTimer = setInterval(() => {
      if (!enabled || !ctx || ctx.state !== "running") return;
      const note = tr.notes[stepIdx % tr.notes.length];
      playTone(note, tr.tempoMs / 900, tr.wave, tr.vol, 0);
      if (stepIdx % 4 === 0) {
        playTone(note / 2, (tr.tempoMs * 2.2) / 1000, "sine", tr.vol * 0.9, 0);
      }
      stepIdx++;
    }, tr.tempoMs);
  }

  function toggle() {
    enabled = !enabled;
    if (rainGain && ctx) {
      rainGain.gain.setTargetAtTime(enabled ? 0.035 : 0, ctx.currentTime, 0.15);
    }
    return enabled;
  }

  function playClick() { playTone(560, 0.07, "triangle", 0.045); }
  function playClue() {
    playTone(587.33, 0.32, "triangle", 0.075, 0);
    playTone(880, 0.42, "sine", 0.08, 0.09);
    playTone(1174.66, 0.58, "sine", 0.075, 0.18);
  }
  function playImpact() {
    playTone(130.81, 0.65, "sawtooth", 0.085, 0);
    playTone(220, 0.55, "triangle", 0.085, 0.03);
    playTone(440, 0.48, "sine", 0.065, 0.07);
  }
  function playBell() {
    playTone(196, 2.2, "sine", 0.11, 0);
    playTone(392, 1.8, "triangle", 0.06, 0.02);
    playTone(587.33, 1.5, "sine", 0.04, 0.04);
  }
  function playWrong() {
    playTone(180, 0.25, "sawtooth", 0.075, 0);
    playTone(146, 0.42, "sawtooth", 0.075, 0.14);
  }
  function playVictory() {
    [392, 493.88, 587.33, 783.99, 987.77].forEach((n, i) =>
      playTone(n, 0.85, "triangle", 0.075, i * 0.12)
    );
  }

  return {
    init,
    toggle,
    setRainLevel,
    playBGM,
    playClick,
    playClue,
    playImpact,
    playBell,
    playWrong,
    playVictory
  };
})();
