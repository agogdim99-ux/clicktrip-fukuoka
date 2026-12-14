/**
 * 저작권 없는 합성 사운드 — 외부 오디오 파일 없이 Web Audio 로 만든다.
 * - startAmbient(): 기내 웅웅거림 + 옅은 패드 (4초 페이드인)
 * - whoosh(): 이륙 노이즈 스윕
 * - stopAmbient(): 1.2초 페이드아웃
 */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let sources: AudioScheduledSourceNode[] = [];
let playing = false;
let bgmSource: AudioBufferSourceNode | null = null;
let bgmGain: GainNode | null = null;
let bgmPlaying = false;

function ensure(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function startAmbient() {
  const ac = ensure();
  if (!ac || !master || playing) return;
  playing = true;

  const t = ac.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setValueAtTime(master.gain.value, t);
  master.gain.linearRampToValueAtTime(0.14, t + 4);

  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 820;
  filter.Q.value = 0.5;
  filter.connect(master);

  // A2 · E3 · A3 · E4 — 낮게 겹치는 패드
  [110, 164.81, 220, 329.63].forEach((freq, i) => {
    const osc = ac.createOscillator();
    osc.type = i % 2 === 0 ? "sine" : "triangle";
    osc.frequency.value = freq;
    osc.detune.value = (i - 1.5) * 5;
    const gain = ac.createGain();
    gain.gain.value = 0.2 / (i + 1);
    osc.connect(gain).connect(filter);
    osc.start();
    sources.push(osc);
  });

  // 느린 숨쉬기
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.055;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 260;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();
  sources.push(lfo);

  // 기내 저역 웅웅거림
  const buffer = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.4;
  const noise = ac.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  const band = ac.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = 400;
  band.Q.value = 0.6;
  const noiseGain = ac.createGain();
  noiseGain.gain.value = 0.06;
  noise.connect(band).connect(noiseGain).connect(master);
  noise.start();
  sources.push(noise);
}

export function whoosh() {
  const ac = ensure();
  if (!ac || !master) return;
  const t = ac.currentTime;

  const buffer = ac.createBuffer(1, ac.sampleRate * 1.6, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  const src = ac.createBufferSource();
  src.buffer = buffer;

  const band = ac.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 0.9;
  band.frequency.setValueAtTime(240, t);
  band.frequency.exponentialRampToValueAtTime(1500, t + 1.1);

  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.16, t + 0.25);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);

  src.connect(band).connect(gain).connect(master);
  src.start(t);
  src.stop(t + 1.6);
}

export function stopAmbient() {
  if (!ctx || !master || !playing) return;
  playing = false;
  const t = ctx.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setValueAtTime(master.gain.value, t);
  master.gain.linearRampToValueAtTime(0.0001, t + 1.2);
  const dying = sources;
  sources = [];
  window.setTimeout(() => {
    dying.forEach((s) => {
      try {
        s.stop();
      } catch {
        /* already stopped */
      }
    });
  }, 1400);
}

export async function startBgm() {
  const ac = ensure();
  if (!ac || bgmPlaying) return;

  try {
    const res = await fetch("/bgm.mp3");
    if (!res.ok) return;
    const buf = await ac.decodeAudioData(await res.arrayBuffer());

    bgmGain = ac.createGain();
    bgmGain.gain.setValueAtTime(0, ac.currentTime);
    bgmGain.gain.linearRampToValueAtTime(0.04, ac.currentTime + 3);
    bgmGain.connect(ac.destination);

    bgmSource = ac.createBufferSource();
    bgmSource.buffer = buf;
    bgmSource.loop = true;
    bgmSource.connect(bgmGain);
    bgmSource.start();
    bgmPlaying = true;
  } catch {
    // bgm.mp3 없으면 조용히 넘어감
  }
}

export function stopBgm() {
  if (!ctx || !bgmGain || !bgmPlaying) return;
  bgmPlaying = false;
  const t = ctx.currentTime;
  bgmGain.gain.cancelScheduledValues(t);
  bgmGain.gain.setValueAtTime(bgmGain.gain.value, t);
  bgmGain.gain.linearRampToValueAtTime(0, t + 1.5);
  const src = bgmSource;
  bgmSource = null;
  window.setTimeout(() => {
    try { src?.stop(); } catch { /* already stopped */ }
  }, 1700);
}
