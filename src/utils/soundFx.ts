import { ElementType } from '../types/rpg';

export type MusicMode = 'shrine' | 'boss';

class SoundManager {
  private ctx: AudioContext | null = null;
  private sfxMaster: GainNode | null = null;
  private musicMaster: GainNode | null = null;
  private musicReverbIn: GainNode | null = null;
  private bonfireMaster: GainNode | null = null;

  public enabled = true;
  public musicEnabled = true;
  public musicVolume = 0.45;
  public musicMode: MusicMode = 'shrine';
  public bonfireEnabled = true;
  public bonfireVolume = 0.55;

  private musicTimerId: number | null = null;
  private stepIndex = 0;
  private bonfireLoopSrc: AudioBufferSourceNode | null = null;
  private bonfireLfos: OscillatorNode[] = [];
  private bonfireCrackleTimerId: number | null = null;
  private lastSemanticFxAt = 0;
  private userHasInteracted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.sfxMaster = this.ctx.createGain();
      this.sfxMaster.gain.value = 0.85;
      this.sfxMaster.connect(this.ctx.destination);

      this.musicMaster = this.ctx.createGain();
      this.musicMaster.gain.value = this.musicEnabled ? this.musicVolume : 0;
      this.musicMaster.connect(this.ctx.destination);

      this.bonfireMaster = this.ctx.createGain();
      this.bonfireMaster.gain.value = this.bonfireEnabled ? this.bonfireVolume : 0;
      this.bonfireMaster.connect(this.ctx.destination);

      // Warm cathedral echo bus for dark-fantasy atmosphere
      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.34;
      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.36;
      const dampFilter = this.ctx.createBiquadFilter();
      dampFilter.type = 'lowpass';
      dampFilter.frequency.value = 1400;

      this.musicReverbIn = this.ctx.createGain();
      this.musicReverbIn.gain.value = 0.55;

      this.musicReverbIn.connect(delay);
      delay.connect(dampFilter);
      dampFilter.connect(feedback);
      feedback.connect(delay);
      dampFilter.connect(this.musicMaster);
    }
    if (this.ctx.state === 'suspended' && this.userHasInteracted) {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private markSemanticFx() {
    this.lastSemanticFxAt = performance.now();
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainVal = 0.09,
    delay = 0,
    endFreq?: number,
    filterHz?: number
  ) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxMaster) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    if (filterHz) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = filterHz;
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(this.sfxMaster);

    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  private playNoiseBurst(duration: number, filterHz: number, filterType: BiquadFilterType, gainVal = 0.06, delay = 0) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxMaster) return;

    const sampleRate = ctx.sampleRate;
    const frameCount = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = filterHz;

    const gain = ctx.createGain();
    const now = ctx.currentTime + delay;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxMaster);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  // =========================================================================
  // UI SOUND EFFECTS
  // =========================================================================
  unlockFromGesture() {
    this.userHasInteracted = true;
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (this.musicEnabled && this.musicTimerId === null) {
      this.startMusic();
    }
    if (this.bonfireEnabled && this.bonfireLoopSrc === null) {
      this.startBonfireAmbience();
    }
  }

  playUiClick(force = false) {
    if (!this.enabled) return;
    if (!force && performance.now() - this.lastSemanticFxAt < 75) return;
    this.playTone(320, 0.055, 'triangle', 0.045, 0, 180, 1400);
    this.playNoiseBurst(0.025, 2400, 'highpass', 0.02, 0);
  }

  playTabSwitch() {
    this.markSemanticFx();
    this.playNoiseBurst(0.08, 900, 'bandpass', 0.035, 0);
    this.playTone(220, 0.09, 'triangle', 0.045, 0, 293.66, 1200);
  }

  playToggle(on: boolean) {
    this.markSemanticFx();
    if (on) {
      this.playTone(392, 0.09, 'triangle', 0.06, 0);
      this.playTone(587.33, 0.14, 'sine', 0.06, 0.05);
    } else {
      this.playTone(440, 0.08, 'triangle', 0.055, 0);
      this.playTone(261.63, 0.12, 'triangle', 0.05, 0.05);
    }
  }

  playLocked() {
    this.markSemanticFx();
    this.playTone(130, 0.14, 'sawtooth', 0.065, 0, 95, 550);
    this.playTone(110, 0.18, 'triangle', 0.07, 0.08, 82, 420);
  }

  playEquip() {
    this.markSemanticFx();
    // Metallic armor plate clink
    this.playNoiseBurst(0.05, 3200, 'bandpass', 0.055, 0);
    this.playTone(520, 0.12, 'triangle', 0.075, 0, 680);
    this.playTone(880, 0.16, 'sine', 0.05, 0.04, 720);
  }

  playUnequip() {
    this.markSemanticFx();
    this.playNoiseBurst(0.06, 1200, 'lowpass', 0.04, 0);
    this.playTone(340, 0.11, 'triangle', 0.055, 0, 210);
  }

  playStatUp() {
    this.markSemanticFx();
    this.playTone(220, 0.25, 'triangle', 0.08, 0);
    this.playTone(329.63, 0.28, 'sine', 0.075, 0.06);
    this.playTone(440, 0.36, 'sine', 0.07, 0.13);
  }

  playTimerTick(urgent = false) {
    this.markSemanticFx();
    this.playTone(urgent ? 784 : 520, 0.06, 'sine', urgent ? 0.07 : 0.035, 0);
  }

  // =========================================================================
  // COMBAT & PROGRESSION SOUND EFFECTS
  // =========================================================================
  playSlash() {
    this.markSemanticFx();
    this.playNoiseBurst(0.11, 2200, 'bandpass', 0.08, 0);
    this.playTone(240, 0.12, 'sawtooth', 0.08, 0, 105, 1600);
    this.playTone(145, 0.16, 'triangle', 0.07, 0.03, 85);
  }

  playCrit() {
    this.markSemanticFx();
    this.playNoiseBurst(0.16, 3600, 'bandpass', 0.1, 0);
    this.playTone(440, 0.14, 'sawtooth', 0.11, 0, 220);
    this.playTone(659.25, 0.25, 'triangle', 0.11, 0.05);
    this.playTone(880, 0.32, 'sine', 0.09, 0.1);
  }

  playElementalAttack(element: ElementType, isCrit = false) {
    this.markSemanticFx();
    if (isCrit) {
      this.playCrit();
    } else {
      this.playSlash();
    }

    if (element === 'fire') {
      this.playNoiseBurst(0.28, 700, 'lowpass', 0.09, 0.03);
      this.playTone(150, 0.24, 'sawtooth', 0.06, 0.04, 80, 700);
    } else if (element === 'frost') {
      this.playTone(1174.66, 0.2, 'sine', 0.065, 0.03);
      this.playTone(1567.98, 0.26, 'sine', 0.055, 0.08);
    } else if (element === 'poison') {
      this.playNoiseBurst(0.22, 2800, 'highpass', 0.055, 0.03);
      this.playTone(185, 0.25, 'sawtooth', 0.05, 0.04, 140, 900);
    } else if (element === 'lightning') {
      this.playNoiseBurst(0.09, 4800, 'highpass', 0.09, 0.01);
      this.playTone(920, 0.16, 'square', 0.055, 0.02, 290, 2400);
    } else if (element === 'shadow') {
      this.playTone(110, 0.34, 'sawtooth', 0.08, 0.02, 58, 420);
      this.playTone(164.81, 0.3, 'triangle', 0.06, 0.06, 110);
    }
  }

  playGuard() {
    this.markSemanticFx();
    this.playNoiseBurst(0.08, 1800, 'bandpass', 0.075, 0);
    this.playTone(190, 0.22, 'triangle', 0.1, 0, 140);
    this.playTone(380, 0.18, 'sine', 0.065, 0.02, 290);
  }

  playHeal() {
    this.markSemanticFx();
    this.playTone(392, 0.25, 'sine', 0.08, 0);
    this.playTone(523.25, 0.32, 'sine', 0.08, 0.08);
    this.playTone(659.25, 0.42, 'sine', 0.07, 0.16);
  }

  playBonfire() {
    this.markSemanticFx();
    // Dark Souls "BONFIRE LIT" ignition whoosh + shimmering harmonic chime
    const ctx = this.ensureContext();
    if (this.enabled && ctx && this.sfxMaster) {
      const dur = 0.85;
      const frames = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, frames, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < frames; i++) {
        ch[i] = Math.random() * 2 - 1;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.1;
      const now = ctx.currentTime;
      filter.frequency.setValueAtTime(170, now);
      filter.frequency.exponentialRampToValueAtTime(1050, now + 0.16);
      filter.frequency.exponentialRampToValueAtTime(300, now + dur);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.16, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxMaster);
      src.start(now);
      src.stop(now + dur + 0.03);
    }

    this.playTone(293.66, 0.7, 'sine', 0.085, 0.04);
    this.playTone(440.0, 0.75, 'triangle', 0.07, 0.1);
    this.playTone(587.33, 0.9, 'sine', 0.075, 0.18);
    this.playTone(739.99, 1.0, 'sine', 0.05, 0.28);
  }

  playLoot() {
    this.markSemanticFx();
    this.playTone(523.25, 0.16, 'triangle', 0.085, 0);
    this.playTone(659.25, 0.24, 'triangle', 0.09, 0.08);
    this.playTone(783.99, 0.3, 'sine', 0.07, 0.16);
  }

  playLevelUp() {
    this.markSemanticFx();
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxMaster) return;

    const now = ctx.currentTime;

    // 1. Sub-bass abyssal shockwave + flame ember surge
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(36.71, now + 0.55); // Drops to deep D1
    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.exponentialRampToValueAtTime(0.26, now + 0.03);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
    sub.connect(subGain);
    subGain.connect(this.sfxMaster);
    sub.start(now);
    sub.stop(now + 1.85);

    // Flame whoosh burst
    const dur = 1.25;
    const frames = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, frames, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < frames; i++) {
      ch[i] = Math.random() * 2 - 1;
    }
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = buf;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.Q.value = 0.9;
    noiseFilter.frequency.setValueAtTime(140, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(980, now + 0.28);
    noiseFilter.frequency.exponentialRampToValueAtTime(240, now + dur);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.14, now + 0.14);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    noiseSrc.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.sfxMaster);
    noiseSrc.start(now);
    noiseSrc.stop(now + dur + 0.05);

    // 2. Dark liturgical brass & choir swell (D minor / Phrygian power voicing)
    const darkChord = [
      { freq: 73.42, delay: 0.02, dur: 2.2, type: 'sawtooth' as OscillatorType, gain: 0.08, lp: 420 },
      { freq: 110.0, delay: 0.06, dur: 2.1, type: 'sawtooth' as OscillatorType, gain: 0.065, lp: 580 },
      { freq: 146.83, delay: 0.12, dur: 2.3, type: 'sawtooth' as OscillatorType, gain: 0.07, lp: 740 },
      { freq: 174.61, delay: 0.22, dur: 2.2, type: 'triangle' as OscillatorType, gain: 0.065, lp: 920 },
      { freq: 220.0, delay: 0.34, dur: 2.4, type: 'sawtooth' as OscillatorType, gain: 0.055, lp: 1050 },
      { freq: 293.66, delay: 0.48, dur: 2.5, type: 'triangle' as OscillatorType, gain: 0.06, lp: 1200 },
    ];
    darkChord.forEach((v) => {
      this.playTone(v.freq, v.dur, v.type, v.gain, v.delay, undefined, v.lp);
    });

    // 3. Tolling cathedral iron bell & dark gold shimmer
    this.playTone(220.0, 2.4, 'sine', 0.09, 0.08);
    this.playTone(329.63, 2.1, 'sine', 0.055, 0.12);
    this.playTone(587.33, 2.4, 'sine', 0.05, 0.42);
  }

  playAchievement() {
    this.markSemanticFx();
    // Cathedral bell + gold harmonic chord
    this.playTone(440, 0.85, 'sine', 0.09, 0);
    this.playTone(880, 0.65, 'sine', 0.045, 0.02);
    this.playTone(554.37, 0.75, 'triangle', 0.08, 0.14);
    this.playTone(659.25, 0.95, 'sine', 0.09, 0.28);
  }

  playVictory() {
    this.markSemanticFx();
    this.playTone(293.66, 0.32, 'triangle', 0.1, 0);
    this.playTone(369.99, 0.32, 'triangle', 0.1, 0.12);
    this.playTone(440, 0.4, 'triangle', 0.1, 0.24);
    this.playTone(587.33, 0.85, 'sine', 0.11, 0.36);
  }

  playDefeat() {
    this.markSemanticFx();
    // Deep somber low-brass descent ("YOU DIED")
    this.playTone(146.83, 0.65, 'sawtooth', 0.085, 0, 130.81, 460);
    this.playTone(110, 0.95, 'sawtooth', 0.09, 0.28, 73.42, 380);
  }

  playReminderChime() {
    this.markSemanticFx();
    this.playTone(587.33, 0.24, 'sine', 0.1, 0);
    this.playTone(783.99, 0.42, 'sine', 0.1, 0.16);
  }

  // =========================================================================
  // DARK SOULS-STYLE PROCEDURAL AMBIENT & BOSS MUSIC ENGINE
  // =========================================================================
  setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    const ctx = this.ensureContext();
    if (ctx && this.musicMaster) {
      this.musicMaster.gain.setTargetAtTime(
        enabled ? this.musicVolume : 0,
        ctx.currentTime,
        0.18
      );
    }
    if (enabled && this.userHasInteracted) {
      this.startMusic();
    } else if (!enabled) {
      this.stopMusic();
    }
  }

  setMusicVolume(vol: number) {
    this.musicVolume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.musicMaster && this.musicEnabled) {
      this.musicMaster.gain.setTargetAtTime(
        this.musicVolume,
        this.ctx.currentTime,
        0.08
      );
    }
  }

  setMusicMode(mode: MusicMode) {
    if (this.musicMode === mode) return;
    this.musicMode = mode;
    this.stepIndex = 0;
    if (this.musicEnabled && this.musicTimerId !== null) {
      this.stopMusic();
      this.startMusic();
    }
  }

  private playMusicVoice(
    freq: number,
    duration: number,
    type: OscillatorType,
    gainVal: number,
    filterHz: number,
    sendReverb = true
  ) {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicMaster || !this.musicReverbIn) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterHz, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + Math.min(0.28, duration * 0.22));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicMaster);
    if (sendReverb) {
      gain.connect(this.musicReverbIn);
    }

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  private playWarDrum() {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicMaster) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.24);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.24, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    osc.connect(gain);
    gain.connect(this.musicMaster);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  private tickMusic() {
    if (!this.musicEnabled || !this.userHasInteracted) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state === 'suspended') return;

    const step = this.stepIndex;
    this.stepIndex = (this.stepIndex + 1) % 32;

    if (this.musicMode === 'shrine') {
      // Melancholic Firelink-inspired D-minor / Phrygian progression
      // Chord bass roots per 8 steps: D2 -> Bb1 -> G1 -> A1
      const chordIndex = Math.floor(step / 8);
      const bassRoots = [73.42, 58.27, 49.0, 55.0];
      const choirNotes = [
        [146.83, 220.0, 261.63], // Dm7 feel
        [116.54, 174.61, 220.0], // Bbmaj7
        [98.0, 146.83, 174.61],  // Gm7
        [110.0, 164.81, 207.65], // A / C# eerie resolve
      ];
      // Plucked lute / harp arpeggio
      const harpPattern = [
        293.66, 349.23, 440.0, 523.25, 440.0, 349.23, 329.63, 293.66,
        233.08, 293.66, 349.23, 440.0, 349.23, 293.66, 261.63, 233.08,
        196.0, 293.66, 349.23, 392.0, 349.23, 293.66, 261.63, 220.0,
        220.0, 277.18, 329.63, 440.0, 349.23, 329.63, 277.18, 220.0,
      ];

      // Sustain deep string pad every 8 steps
      if (step % 8 === 0) {
        const root = bassRoots[chordIndex];
        this.playMusicVoice(root, 4.4, 'sawtooth', 0.075, 240, false);
        choirNotes[chordIndex].forEach((n) => {
          this.playMusicVoice(n, 4.2, 'triangle', 0.032, 620, true);
        });
      }

      // Gentle plucked harp motif
      if (step % 2 === 0 || step % 8 === 5) {
        this.playMusicVoice(harpPattern[step], 1.15, 'triangle', 0.048, 1250, true);
      }

      // Distant solemn cathedral chime on step 0 and 16
      if (step === 0 || step === 16) {
        this.playMusicVoice(step === 0 ? 587.33 : 440, 2.8, 'sine', 0.032, 1600, true);
      }
    } else {
      // Dramatic Boss Arena motif (104 BPM): war drums + dark liturgical choir + tense ostinato
      const chordIndex = Math.floor(step / 8);
      const bossBass = [73.42, 77.78, 65.41, 55.0]; // D2 -> Eb2 (Phrygian!) -> C2 -> A1
      const choirTriads = [
        [146.83, 174.61, 220.0],
        [155.56, 196.0, 233.08],
        [130.81, 155.56, 196.0],
        [110.0, 138.59, 164.81],
      ];
      const ostinato = [
        146.83, 146.83, 220.0, 174.61, 146.83, 233.08, 220.0, 174.61,
        155.56, 155.56, 233.08, 196.0, 155.56, 220.0, 196.0, 155.56,
        130.81, 130.81, 196.0, 155.56, 130.81, 196.0, 174.61, 155.56,
        110.0, 138.59, 164.81, 220.0, 164.81, 138.59, 146.83, 110.0,
      ];

      if (step % 4 === 0 || step % 8 === 6) {
        this.playWarDrum();
      }

      if (step % 8 === 0) {
        this.playMusicVoice(bossBass[chordIndex], 2.5, 'sawtooth', 0.09, 320, false);
        choirTriads[chordIndex].forEach((n) => {
          this.playMusicVoice(n, 2.4, 'sawtooth', 0.028, 760, true);
        });
      }

      // Driving boss strings ostinato
      this.playMusicVoice(ostinato[step], 0.32, 'sawtooth', 0.042, 1100, true);
    }
  }

  startMusic() {
    if (!this.musicEnabled || this.musicTimerId !== null || typeof window === 'undefined') return;
    const intervalMs = this.musicMode === 'shrine' ? 520 : 285;
    this.tickMusic();
    this.musicTimerId = window.setInterval(() => this.tickMusic(), intervalMs);
  }

  stopMusic() {
    if (this.musicTimerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimerId);
      this.musicTimerId = null;
    }
  }

  // =========================================================================
  // CONTINUOUS DARK SOULS BONFIRE FIRE & WOOD CRACKLE ENGINE
  // =========================================================================
  setBonfireEnabled(enabled: boolean) {
    this.bonfireEnabled = enabled;
    const ctx = this.ensureContext();
    if (ctx && this.bonfireMaster) {
      this.bonfireMaster.gain.setTargetAtTime(
        enabled ? this.bonfireVolume : 0,
        ctx.currentTime,
        0.16
      );
    }
    if (enabled && this.userHasInteracted) {
      this.startBonfireAmbience();
    } else if (!enabled) {
      this.stopBonfireAmbience();
    }
  }

  setBonfireVolume(vol: number) {
    this.bonfireVolume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.bonfireMaster && this.bonfireEnabled) {
      this.bonfireMaster.gain.setTargetAtTime(
        this.bonfireVolume,
        this.ctx.currentTime,
        0.08
      );
    }
  }

  private playSingleCrackle() {
    if (!this.bonfireEnabled || !this.userHasInteracted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.bonfireMaster || ctx.state === 'suspended') return;

    const now = ctx.currentTime;
    const popDur = 0.01 + Math.random() * 0.018;
    const frames = Math.max(1, Math.floor(ctx.sampleRate * popDur));
    const buf = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < frames; i++) {
      // Sharp initial transient decaying like snapping dry wood
      const env = Math.pow(1 - i / frames, 2.2);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1750 + Math.random() * 3200;
    filter.Q.value = 2.4 + Math.random() * 2.5;

    const gain = ctx.createGain();
    const peak = 0.055 + Math.random() * 0.09;
    gain.gain.setValueAtTime(peak, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + popDur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.bonfireMaster);
    src.start(now);
    src.stop(now + popDur + 0.01);

    // Occasional warm low ember pop
    if (Math.random() < 0.28) {
      const thump = ctx.createOscillator();
      const tGain = ctx.createGain();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(110 + Math.random() * 55, now);
      thump.frequency.exponentialRampToValueAtTime(48, now + 0.045);

      tGain.gain.setValueAtTime(0.055, now);
      tGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

      thump.connect(tGain);
      tGain.connect(this.bonfireMaster);
      thump.start(now);
      thump.stop(now + 0.05);
    }
  }

  private scheduleNextCrackle() {
    if (!this.bonfireEnabled || typeof window === 'undefined') return;
    const delayMs = 110 + Math.random() * 420;
    this.bonfireCrackleTimerId = window.setTimeout(() => {
      this.playSingleCrackle();
      // Sometimes double-crackle like dry timber splitting
      if (Math.random() < 0.35) {
        window.setTimeout(() => this.playSingleCrackle(), 35 + Math.random() * 55);
      }
      this.scheduleNextCrackle();
    }, delayMs);
  }

  startBonfireAmbience() {
    if (!this.bonfireEnabled || this.bonfireLoopSrc !== null || typeof window === 'undefined') {
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.bonfireMaster) return;

    // 3-second seamless brown-noise buffer for warm burning fire bed
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.028 * white) / 1.028;
      data[i] = lastOut * 3.2;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    // Layer 1: Deep ember rumble
    const roarFilter = ctx.createBiquadFilter();
    roarFilter.type = 'lowpass';
    roarFilter.frequency.value = 230;
    const roarGain = ctx.createGain();
    roarGain.gain.value = 0.22;

    const lfo1 = ctx.createOscillator();
    lfo1.frequency.value = 0.24;
    const lfo1Gain = ctx.createGain();
    lfo1Gain.gain.value = 60;
    lfo1.connect(lfo1Gain);
    lfo1Gain.connect(roarFilter.frequency);

    // Layer 2: Dancing flame hiss/flicker
    const flameFilter = ctx.createBiquadFilter();
    flameFilter.type = 'bandpass';
    flameFilter.frequency.value = 640;
    flameFilter.Q.value = 1.2;
    const flameGain = ctx.createGain();
    flameGain.gain.value = 0.08;

    const lfo2 = ctx.createOscillator();
    lfo2.frequency.value = 0.72;
    const lfo2Gain = ctx.createGain();
    lfo2Gain.gain.value = 190;
    lfo2.connect(lfo2Gain);
    lfo2Gain.connect(flameFilter.frequency);

    src.connect(roarFilter);
    roarFilter.connect(roarGain);
    roarGain.connect(this.bonfireMaster);

    src.connect(flameFilter);
    flameFilter.connect(flameGain);
    flameGain.connect(this.bonfireMaster);

    src.start();
    lfo1.start();
    lfo2.start();

    this.bonfireLoopSrc = src;
    this.bonfireLfos = [lfo1, lfo2];
    this.scheduleNextCrackle();
  }

  stopBonfireAmbience() {
    if (this.bonfireCrackleTimerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.bonfireCrackleTimerId);
      this.bonfireCrackleTimerId = null;
    }
    if (this.bonfireLoopSrc) {
      try {
        this.bonfireLoopSrc.stop();
        this.bonfireLoopSrc.disconnect();
      } catch {
        // Ignore already stopped source
      }
      this.bonfireLoopSrc = null;
    }
    this.bonfireLfos.forEach((lfo) => {
      try {
        lfo.stop();
        lfo.disconnect();
      } catch {
        // Ignore already stopped LFO
      }
    });
    this.bonfireLfos = [];
  }
}

export const soundFx = new SoundManager();
