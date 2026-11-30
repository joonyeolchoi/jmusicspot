/**
 * JMusicSpot Audio Engine (Web Audio API)
 * 日本の伝統的な平調子（ひらぢょうし）音階に基づく琴（Koto）と風鈴のアンビエントサウンド
 */

class WaAmbientEngine {
  constructor() {
    this.audioCtx = null;
    this.isPlaying = false;
    this.timer = null;

    // 平調子（Hirajoshi）五音音階 (A3, B3, C4, E4, F4, A4, B4, C5, E5, F5)
    this.phrases = [
      [261.63, 329.63, 440.00],          // C4 - E4 - A4
      [246.94, 349.23, 493.88, 523.25],  // B3 - F4 - B4 - C5
      [220.00, 329.63, 440.00, 659.25],  // A3 - E4 - A4 - E5
      [349.23, 440.00, 523.25],          // F4 - A4 - C5
      [329.63, 493.88, 659.25, 698.46]   // E4 - B4 - E5 - F5
    ];
    this.phraseIndex = 0;
  }

  initContext() {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioContextClass();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  playKotoPluck(freq, delaySeconds = 0) {
    if (!this.audioCtx) return;
    const now = this.audioCtx.currentTime + delaySeconds;

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    const overtone = this.audioCtx.createOscillator();
    const overtoneGain = this.audioCtx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2.01, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.0);

    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.linearRampToValueAtTime(0.018, now + 0.01);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

    const filter = this.audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(500, now + 2.2);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    gain.connect(filter);
    overtoneGain.connect(filter);
    filter.connect(this.audioCtx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 3.2);
    overtone.stop(now + 2.0);
  }

  playWindBell() {
    if (!this.audioCtx || !this.isPlaying) return;
    const now = this.audioCtx.currentTime;
    const highFreqs = [1046.5, 1318.5, 1567.98, 1760.0, 2093.0];
    const pickFreq = highFreqs[Math.floor(Math.random() * highFreqs.length)];

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(pickFreq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.012, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.00001, now + 2.6);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);

    osc.start(now);
    osc.stop(now + 2.8);
  }

  playNextPhrase() {
    if (!this.isPlaying || !this.audioCtx) return;
    const notes = this.phrases[this.phraseIndex];
    this.phraseIndex = (this.phraseIndex + 1) % this.phrases.length;

    notes.forEach((freq, idx) => {
      const delay = idx * 0.45;
      this.playKotoPluck(freq, delay);
    });

    if (Math.random() > 0.45) {
      setTimeout(() => this.playWindBell(), 1500 + Math.random() * 800);
    }
  }

  toggle() {
    this.initContext();

    if (!this.isPlaying) {
      this.isPlaying = true;
      this.playNextPhrase();
      this.timer = setInterval(() => this.playNextPhrase(), 4800);
      return true;
    } else {
      this.isPlaying = false;
      if (this.timer) clearInterval(this.timer);
      this.timer = null;
      return false;
    }
  }
}

window.waAudio = new WaAmbientEngine();
