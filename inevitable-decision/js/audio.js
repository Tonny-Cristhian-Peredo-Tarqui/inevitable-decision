/**
 * ============================================================================
 * FELINE AUDIO (real files first, synthesized sound as backup)
 * ============================================================================
 * If you add assets/audio/meow.mp3 and/or assets/audio/purr.mp3, they are used.
 * Any file that is missing is replaced by a soft synthesized meow / purr
 * (Web Audio API), so the game always makes a pleasant sound.
 * Browsers only allow sound after a click or tap - choosing the cat is that click.
 */
(function () {
  "use strict";

  class FelineAudio {
    constructor() {
      this.ctx = null;
      this.localPurr = document.getElementById("localPurrAudio");
      this.localMeow = document.getElementById("localMeowAudio");
      this.stopTimer = null;
    }

    ensureContext() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
      return this.ctx;
    }

    async tryLocal(el, volume) {
      if (!el) return false;
      try {
        el.currentTime = 0;
        el.volume = volume;
        await el.play();
        return true;
      } catch (_) {
        return false; // file missing or blocked -> use synthesized sound
      }
    }

    async play() {
      this.stop();
      this.ensureContext();

      const meowOk = await this.tryLocal(this.localMeow, 0.9);
      if (!meowOk) this.synthMeow(0);

      const purrOk = await this.tryLocal(this.localPurr, 0.7);
      if (purrOk) {
        // Stop a long purr file softly after 8 seconds
        this.stopTimer = setTimeout(() => this.fadeOutLocalPurr(), 8000);
      } else {
        this.synthPurr(meowOk ? 0.1 : 0.6, 4.2);
      }
    }

    fadeOutLocalPurr() {
      const el = this.localPurr;
      if (!el || el.paused) return;
      const fade = setInterval(() => {
        if (el.volume > 0.06) {
          el.volume = Math.max(0, el.volume - 0.06);
        } else {
          clearInterval(fade);
          el.pause();
        }
      }, 120);
    }

    stop() {
      clearTimeout(this.stopTimer);
      [this.localMeow, this.localPurr].forEach((el) => {
        if (el) {
          try { el.pause(); el.currentTime = 0; } catch (_) {}
        }
      });
    }

    // Soft "mew": a gliding voice-like tone shaped by two vowel-like filters.
    synthMeow(offset) {
      const ctx = this.ctx;
      if (!ctx) return;
      const t = ctx.currentTime + offset;
      const dur = 0.85;

      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(420, t);
      osc.frequency.exponentialRampToValueAtTime(760, t + 0.22);
      osc.frequency.exponentialRampToValueAtTime(480, t + dur);

      const vib = ctx.createOscillator();
      const vibGain = ctx.createGain();
      vib.frequency.value = 6;
      vibGain.gain.value = 9;
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);

      const f1 = ctx.createBiquadFilter();
      f1.type = "bandpass";
      f1.Q.value = 4;
      f1.frequency.setValueAtTime(700, t);
      f1.frequency.linearRampToValueAtTime(1000, t + 0.25);
      f1.frequency.linearRampToValueAtTime(650, t + dur);

      const f2 = ctx.createBiquadFilter();
      f2.type = "bandpass";
      f2.Q.value = 5;
      f2.frequency.setValueAtTime(1900, t);
      f2.frequency.linearRampToValueAtTime(2500, t + 0.25);
      f2.frequency.linearRampToValueAtTime(1800, t + dur);
      const f2Gain = ctx.createGain();
      f2Gain.gain.value = 0.55;

      const soften = ctx.createBiquadFilter();
      soften.type = "lowpass";
      soften.frequency.value = 3200;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.2, t + 0.09);
      env.gain.setValueAtTime(0.2, t + 0.3);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(f1);
      osc.connect(f2);
      f1.connect(soften);
      f2.connect(f2Gain);
      f2Gain.connect(soften);
      soften.connect(env);
      env.connect(ctx.destination);

      osc.start(t); vib.start(t);
      osc.stop(t + dur + 0.05); vib.stop(t + dur + 0.05);
    }

    // Purr: low rumbling noise whose volume pulses ~25 times per second.
    synthPurr(offset, duration) {
      const ctx = this.ctx;
      if (!ctx) return;
      const t = ctx.currentTime + offset;

      // Brown-ish noise buffer
      const len = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.5;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const low = ctx.createBiquadFilter();
      low.type = "lowpass";
      low.frequency.value = 260;

      const hum = ctx.createOscillator();
      hum.type = "triangle";
      hum.frequency.value = 48;
      const humGain = ctx.createGain();
      humGain.gain.value = 0.35;

      // Amplitude modulation (the "rrr-rrr" pulse)
      const pulse = ctx.createGain();
      pulse.gain.value = 0.5;
      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(22, t);
      lfo.frequency.linearRampToValueAtTime(26, t + duration);
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.5;
      lfo.connect(lfoGain);
      lfoGain.connect(pulse.gain);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.4, t + 0.6);
      env.gain.setValueAtTime(0.4, t + duration - 1.2);
      env.gain.exponentialRampToValueAtTime(0.0001, t + duration);

      noise.connect(low);
      low.connect(pulse);
      hum.connect(humGain);
      humGain.connect(pulse);
      pulse.connect(env);
      env.connect(ctx.destination);

      noise.start(t); hum.start(t); lfo.start(t);
      hum.stop(t + duration + 0.05);
      lfo.stop(t + duration + 0.05);
    }
  }

  window.felineAudio = new FelineAudio();
})();
