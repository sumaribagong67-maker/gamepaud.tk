(function () {
  let audioCtx = null;

  function isEnabled() {
    return window.KodiStorage.load().soundEnabled;
  }

  function getContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        audioCtx = new Ctx();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freqStart, freqEnd, duration, type = 'sine', volume = 0.16, delay = 0) {
    if (!isEnabled()) return;
    const ctx = getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playTap() {
    playTone(520, 720, 0.08, 'triangle', 0.15);
  }

  function playStep() {
    playTone(360, 440, 0.07, 'sine', 0.12);
  }

  function playSuccess() {
    playTone(523.25, 523.25, 0.14, 'triangle', 0.18, 0.0);
    playTone(659.25, 659.25, 0.14, 'triangle', 0.18, 0.12);
    playTone(783.99, 783.99, 0.14, 'triangle', 0.18, 0.24);
    playTone(1046.5, 1046.5, 0.32, 'triangle', 0.2, 0.36);
  }

  function playGentleTryAgain() {
    playTone(330, 260, 0.22, 'sine', 0.14, 0);
  }

  function stripEmojis(text) {
    return String(text || '')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function speak(text) {
    if (!isEnabled()) return;
    if (!('speechSynthesis' in window)) return;

    const clean = stripEmojis(text);
    if (!clean) return;

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(clean);
      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find((v) => v.lang && v.lang.toLowerCase().includes('id'));
      if (idVoice) {
        utterance.voice = idVoice;
      }
      utterance.lang = 'id-ID';
      utterance.rate = 0.95;
      utterance.pitch = 1.12;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      // Abaikan jika browser tidak mendukung speech synthesis
    }
  }

  window.KodiAudio = {
    playTap,
    playStep,
    playSuccess,
    playGentleTryAgain,
    speak
  };
})();