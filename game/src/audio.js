// Warung Senja — sound, synthesized with WebAudio: no audio files, nothing
// to load over the network. A click, a pour, a coin, and the radio's keroncong.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let radioTimer = null;
  const MELODY = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 440];

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, seconds, type, gainValue, when = 0) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(gainValue, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.05);
  }

  function click() {
    tone(660, 0.07, 'triangle', 0.12);
  }

  function pour() {
    const ac = ensure();
    if (!ac || muted) return;
    const duration = 1.1;
    const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * duration), ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) * 0.25;
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400;
    filter.Q.value = 0.8;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.5, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start();
  }

  function chime() {
    tone(1046.5, 0.5, 'sine', 0.14);
    tone(1318.5, 0.6, 'sine', 0.12, 0.09);
    tone(1568, 0.7, 'sine', 0.1, 0.18);
  }

  function radioStart() {
    const ac = ensure();
    if (!ac || muted) return;
    let step = 0;
    radioTimer = window.setInterval(() => {
      if (muted || !ctx) return;
      tone(MELODY[step % MELODY.length], 0.42, 'triangle', 0.05);
      step += 1;
    }, 460);
  }

  function radioStop() {
    if (radioTimer !== null) {
      window.clearInterval(radioTimer);
      radioTimer = null;
    }
  }

  function toggleMute() {
    muted = !muted;
    if (muted) radioStop();
    return muted;
  }

  return { click, pour, chime, radioStart, radioStop, toggleMute, ensure };
}
