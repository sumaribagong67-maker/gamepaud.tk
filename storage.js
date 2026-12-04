(function () {
  const STORAGE_KEY = 'koditk_progress_v1';

  const DEFAULT_STATE = {
    playerName: 'Jagoan Kecil',
    avatar: '🤖',
    soundEnabled: true,
    unlockAllMode: false,
    games: {
      sequencing: { unlockedLevel: 1, stars: {} },
      pattern: { unlockedLevel: 1, stars: {} },
      loop: { unlockedLevel: 1, stars: {} },
      conditional: { unlockedLevel: 1, stars: {} },
      decomposition: { unlockedLevel: 1, stars: {} }
    },
    lastPlayedAt: null
  };

  let memoryFallback = JSON.parse(JSON.stringify(DEFAULT_STATE));

  function cloneDefault() {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  function load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefault();
      const parsed = JSON.parse(raw);
      const base = cloneDefault();
      return {
        ...base,
        ...parsed,
        games: {
          ...base.games,
          ...(parsed.games || {})
        }
      };
    } catch (e) {
      return JSON.parse(JSON.stringify(memoryFallback));
    }
  }

  function save(state) {
    memoryFallback = JSON.parse(JSON.stringify(state));
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Abaikan jika browser membatasi localStorage (mode privat)
    }
  }

  function updateProfile(name, avatar) {
    const state = load();
    const trimmed = (name || '').trim();
    state.playerName = trimmed || 'Jagoan Kecil';
    if (avatar) state.avatar = avatar;
    save(state);
    return state;
  }

  function toggleSound() {
    const state = load();
    state.soundEnabled = !state.soundEnabled;
    save(state);
    return state.soundEnabled;
  }

  function toggleUnlockAll() {
    const state = load();
    state.unlockAllMode = !state.unlockAllMode;
    save(state);
    return state.unlockAllMode;
  }

  function recordLevelComplete(gameId, levelNum, starsEarned) {
    const state = load();
    if (!state.games[gameId]) {
      state.games[gameId] = { unlockedLevel: 1, stars: {} };
    }
    const g = state.games[gameId];
    const prevStars = g.stars[levelNum] || 0;
    g.stars[levelNum] = Math.max(prevStars, starsEarned);
    if (levelNum + 1 > g.unlockedLevel && levelNum < 5) {
      g.unlockedLevel = levelNum + 1;
    }
    state.lastPlayedAt = new Date().toISOString();
    save(state);
    return state;
  }

  function getGameStars(gameId) {
    const state = load();
    const starsObj = (state.games[gameId] && state.games[gameId].stars) || {};
    return Object.values(starsObj).reduce((sum, val) => sum + Number(val || 0), 0);
  }

  function getCompletedCount(gameId) {
    const state = load();
    const starsObj = (state.games[gameId] && state.games[gameId].stars) || {};
    return Object.keys(starsObj).length;
  }

  function getTotalStars() {
    const state = load();
    return Object.keys(state.games).reduce((total, id) => total + getGameStars(id), 0);
  }

  function getTotalCompleted() {
    const state = load();
    return Object.keys(state.games).reduce((total, id) => total + getCompletedCount(id), 0);
  }

  function reset() {
    const fresh = cloneDefault();
    save(fresh);
    return fresh;
  }

  window.KodiStorage = {
    load,
    save,
    updateProfile,
    toggleSound,
    toggleUnlockAll,
    recordLevelComplete,
    getGameStars,
    getCompletedCount,
    getTotalStars,
    getTotalCompleted,
    reset
  };
})();