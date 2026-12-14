(() => {
  'use strict';
  let ctx, output, suspendTimer;
  let enabled = false;

  function oscillate(param, rate, depth) {
    const lfo = ctx.createOscillator();
    const amount = ctx.createGain();
    lfo.frequency.value = rate;
    amount.gain.value = depth;
    lfo.connect(amount).connect(param);
    lfo.start();
  }

  function swell(source, level, rate) {
    const gain = ctx.createGain();
    gain.gain.value = level;
    oscillate(gain.gain, rate, level * 0.68);
    source.connect(gain).connect(output);
  }

  function init() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    output = ctx.createGain();
    output.gain.value = 0;
    output.connect(ctx.destination);

    // 两声道独立白噪声。滤波器和起伏包络持续运行，不随短噪声循环重置。
    const noise = ctx.createBuffer(2, 24000 * 7, 24000);
    for (let i = 0; i < 2; i++) {
      const samples = noise.getChannelData(i);
      for (let j = 0; j < samples.length; j++) samples[j] = Math.random() * 2 - 1;
    }
    const sea = ctx.createBufferSource();
    sea.buffer = noise;
    sea.loop = true;
    const surf = ctx.createBiquadFilter();
    surf.type = 'lowpass';
    surf.frequency.value = 520;
    surf.Q.value = -4;
    oscillate(surf.frequency, 0.083, 290);
    sea.connect(surf);
    swell(surf, 0.33, 0.107);
    sea.start();

    for (const [hz, level, rate] of [[146.83, 0.021, 0.047], [220, 0.013, 0.071]]) {
      const tone = ctx.createOscillator();
      tone.frequency.value = hz;
      oscillate(tone.detune, 0.13, 3);
      swell(tone, level, rate);
      tone.start();
    }
  }

  async function setEnabled(on) {
    clearTimeout(suspendTimer);
    enabled = Boolean(on);
    try {
      if (enabled && !ctx) init();
      if (!ctx) return false;
      const gain = output.gain;
      const now = ctx.currentTime;
      const volume = gain.value;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(volume, now);
      if (!enabled || document.hidden) {
        gain.linearRampToValueAtTime(0, now + 0.12);
        if (document.hidden) {
          await ctx.suspend();
        } else {
          suspendTimer = setTimeout(() => { if (!enabled) ctx.suspend(); }, 160);
        }
      } else {
        gain.linearRampToValueAtTime(0.2, now + 0.8);
        await ctx.resume();
      }
    } catch {
      enabled = false;
    }
    return enabled;
  }

  function chime(index = 0) {
    if (!enabled || document.hidden || ctx.state !== 'running') return;
    const notes = [440, 493.88, 587.33, 659.25, 739.99, 880];
    const hz = notes[Math.abs(Math.trunc(index) || 0) % notes.length] || notes[0];
    const now = ctx.currentTime;
    const drop = ctx.createOscillator();
    const envelope = ctx.createGain();
    drop.frequency.setValueAtTime(hz * 0.78, now);
    drop.frequency.exponentialRampToValueAtTime(hz, now + 0.045);
    envelope.gain.setValueAtTime(0, now);
    envelope.gain.linearRampToValueAtTime(0.09, now + 0.013);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);
    drop.connect(envelope).connect(output);
    drop.start();
    drop.stop(now + 1.32);
  }

  document.addEventListener('visibilitychange', () => {
    if (ctx) setEnabled(enabled);
  });
  window.TideAudio = { setEnabled, chime };
})();
