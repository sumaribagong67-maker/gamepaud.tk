(function () {
  let currentGameId = 'sequencing';
  let currentLevelNum = 1;
  let holdTimer = null;

  const screens = {
    home: document.getElementById('screen-home'),
    menu: document.getElementById('screen-menu'),
    levels: document.getElementById('screen-levels'),
    play: document.getElementById('screen-play'),
    parent: document.getElementById('screen-parent')
  };

  function showScreen(name) {
    Object.values(screens).forEach((el) => el.classList.remove('active'));
    if (screens[name]) {
      screens[name].classList.add('active');
    }
    syncSoundButtons();
  }

  function syncSoundButtons() {
    const enabled = window.KodiStorage.load().soundEnabled;
    const icon = enabled ? '🔊' : '🔇';
    ['btn-sound-home', 'btn-sound-menu', 'btn-sound-play'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.textContent = icon;
    });
  }

  function initHome() {
    const state = window.KodiStorage.load();
    const preview = document.getElementById('home-avatar-preview');
    const nameInput = document.getElementById('input-player-name');
    const avatarBtns = document.querySelectorAll('.avatar-option');

    preview.textContent = state.avatar;
    if (state.playerName && state.playerName !== 'Jagoan Kecil') {
      nameInput.value = state.playerName;
    }

    avatarBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.avatar === state.avatar);
      btn.addEventListener('click', () => {
        window.KodiAudio.playTap();
        avatarBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const chosen = btn.dataset.avatar;
        preview.textContent = chosen;
        window.KodiStorage.updateProfile(nameInput.value, chosen);
      });
    });

    nameInput.addEventListener('input', () => {
      const activeBtn = document.querySelector('.avatar-option.active');
      const avatar = activeBtn ? activeBtn.dataset.avatar : '🤖';
      window.KodiStorage.updateProfile(nameInput.value, avatar);
    });

    document.getElementById('btn-start-play').addEventListener('click', () => {
      const activeBtn = document.querySelector('.avatar-option.active');
      const avatar = activeBtn ? activeBtn.dataset.avatar : '🤖';
      window.KodiStorage.updateProfile(nameInput.value, avatar);
      window.KodiAudio.playSuccess();
      openMenu();
      window.KodiAudio.speak('Ayo pilih permainan yang kamu suka!');
    });

    setupParentHoldLock();
  }

  function setupParentHoldLock() {
    const lockBtn = document.getElementById('btn-parent-lock');
    const bar = document.getElementById('parent-hold-bar');
    let progress = 0;

    function startHold(e) {
      e.preventDefault();
      progress = 0;
      clearInterval(holdTimer);
      holdTimer = setInterval(() => {
        progress += 5;
        bar.style.width = `${progress}%`;
        if (progress >= 100) {
          clearInterval(holdTimer);
          bar.style.width = '0%';
          window.KodiAudio.playTap();
          openParentDashboard();
        }
      }, 90);
    }

    function cancelHold() {
      clearInterval(holdTimer);
      bar.style.width = '0%';
    }

    lockBtn.addEventListener('mousedown', startHold);
    lockBtn.addEventListener('touchstart', startHold, { passive: false });
    lockBtn.addEventListener('mouseup', cancelHold);
    lockBtn.addEventListener('mouseleave', cancelHold);
    lockBtn.addEventListener('touchend', cancelHold);
  }

  function openMenu() {
    const state = window.KodiStorage.load();
    document.getElementById('menu-player-avatar').textContent = state.avatar;
    document.getElementById('menu-player-name').textContent = state.playerName;
    document.getElementById('menu-total-stars').textContent = window.KodiStorage.getTotalStars();

    const grid = document.getElementById('game-cards-container');
    grid.innerHTML = '';

    window.KodiLevels.GAME_CATALOG.forEach((game) => {
      const stars = window.KodiStorage.getGameStars(game.id);
      const completed = window.KodiStorage.getCompletedCount(game.id);

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'game-card';
      card.style.borderColor = game.accentBg;
      card.innerHTML = `
        <div class="game-card-top">
          <div class="game-card-icon" style="background:${game.accentBg};">${game.icon}</div>
          <span class="game-card-stars">⭐ ${stars} / 15</span>
        </div>
        <h3>${game.title}</h3>
        <p>${game.shortDesc}</p>
        <div class="game-card-footer" style="color:${game.accentColor};">
          <span>${game.concept}</span>
          <span>${completed}/5 Level</span>
        </div>
      `;

      card.addEventListener('click', () => {
        window.KodiAudio.playTap();
        openLevels(game.id);
      });

      grid.appendChild(card);
    });

    showScreen('menu');
  }

  function openLevels(gameId) {
    currentGameId = gameId;
    const state = window.KodiStorage.load();
    const meta = window.KodiLevels.GAME_CATALOG.find((g) => g.id === gameId);
    const gameProgress = state.games[gameId] || { unlockedLevel: 1, stars: {} };
    const totalGameStars = window.KodiStorage.getGameStars(gameId);

    document.getElementById('levels-game-icon').textContent = meta.icon;
    document.getElementById('levels-game-title').textContent = meta.title;
    document.getElementById('levels-game-stars').textContent = `${totalGameStars}/15`;
    document.getElementById('levels-concept-tag').textContent = `Konsep: ${meta.concept}`;

    const container = document.getElementById('level-buttons-container');
    container.innerHTML = '';

    for (let lvl = 1; lvl <= 5; lvl++) {
      const unlocked = state.unlockAllMode || lvl <= gameProgress.unlockedLevel;
      const earnedStars = gameProgress.stars[lvl] || 0;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-btn' + (earnedStars > 0 ? ' completed' : '') + (!unlocked ? ' locked' : '');
      btn.disabled = !unlocked;

      const starText = unlocked
        ? earnedStars > 0
          ? '⭐'.repeat(earnedStars)
          : '☆☆☆'
        : '🔒';

      btn.innerHTML = `
        <span class="level-num">${lvl}</span>
        <span class="level-stars">${starText}</span>
      `;

      if (unlocked) {
        btn.addEventListener('click', () => {
          window.KodiAudio.playTap();
          startLevel(gameId, lvl);
        });
      }

      container.appendChild(btn);
    }

    showScreen('levels');
  }

  function startLevel(gameId, levelNum) {
    currentGameId = gameId;
    currentLevelNum = levelNum;

    const meta = window.KodiLevels.GAME_CATALOG.find((g) => g.id === gameId);
    const levelsArr = window.KodiLevels.GAME_LEVELS[gameId] || [];
    const levelData = levelsArr.find((l) => l.level === levelNum) || levelsArr[0];

    document.getElementById('play-game-badge').textContent = `${meta.icon} ${meta.title}`;
    document.getElementById('play-level-badge').textContent = `Level ${levelData.level}`;
    document.getElementById('play-instruction-icon').textContent = meta.icon;
    document.getElementById('play-instruction-text').textContent = levelData.instruction;

    const feedbackEl = document.getElementById('play-feedback');
    const arenaEl = document.getElementById('game-arena');

    showScreen('play');
    window.KodiAudio.speak(levelData.instruction);

    window.KodiGames.renderGame(arenaEl, gameId, levelData, {
      showFeedback(msg) {
        feedbackEl.textContent = msg;
        feedbackEl.classList.remove('hidden');
      },
      clearFeedback() {
        feedbackEl.textContent = '';
        feedbackEl.classList.add('hidden');
      },
      onWin(starsEarned, message) {
        window.KodiStorage.recordLevelComplete(gameId, levelData.level, starsEarned);
        window.KodiAudio.playSuccess();
        showVictoryModal(starsEarned, message);
      }
    });
  }

  function showVictoryModal(starsEarned, message) {
    const modal = document.getElementById('modal-victory');
    const starsEl = document.getElementById('victory-stars');
    const msgEl = document.getElementById('victory-message');
    const nextBtn = document.getElementById('btn-victory-next');
    const confettiBox = document.getElementById('confetti-container');

    starsEl.textContent = '⭐'.repeat(starsEarned);
    msgEl.textContent = message;
    nextBtn.style.display = currentLevelNum < 5 ? 'inline-flex' : 'none';

    confettiBox.innerHTML = '';
    const colors = ['#facc15', '#3b82f6', '#22c55e', '#ec4899', '#f97316'];
    for (let i = 0; i < 36; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = `${Math.random() * 0.6}s`;
      confettiBox.appendChild(piece);
    }

    modal.classList.remove('hidden');
    window.KodiAudio.speak(`Hebat sekali! ${message}`);
  }

  function hideVictoryModal() {
    document.getElementById('modal-victory').classList.add('hidden');
  }

  function openParentDashboard() {
    const state = window.KodiStorage.load();
    document.getElementById('parent-total-stars').textContent = `${window.KodiStorage.getTotalStars()} / 75`;
    document.getElementById('parent-total-levels').textContent = `${window.KodiStorage.getTotalCompleted()} / 25`;
    document.getElementById('parent-avatar').textContent = state.avatar;
    document.getElementById('parent-name').textContent = state.playerName;
    document.getElementById('toggle-unlock-all').checked = Boolean(state.unlockAllMode);

    const list = document.getElementById('parent-skills-list');
    list.innerHTML = '';

    window.KodiLevels.GAME_CATALOG.forEach((game) => {
      const completed = window.KodiStorage.getCompletedCount(game.id);
      const stars = window.KodiStorage.getGameStars(game.id);
      const pct = Math.round((completed / 5) * 100);

      const item = document.createElement('div');
      item.className = 'skill-progress-item';
      item.innerHTML = `
        <div class="skill-progress-head">
          <span>${game.icon} ${game.title} (${game.concept})</span>
          <span>${completed}/5 Level • ⭐ ${stars}</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
      `;
      list.appendChild(item);
    });

    showScreen('parent');
  }

  function bindGlobalEvents() {
    ['btn-sound-home', 'btn-sound-menu', 'btn-sound-play'].forEach((id) => {
      document.getElementById(id).addEventListener('click', () => {
        const enabled = window.KodiStorage.toggleSound();
        syncSoundButtons();
        if (enabled) window.KodiAudio.playTap();
      });
    });

    document.getElementById('btn-menu-home').addEventListener('click', () => {
      window.KodiAudio.playTap();
      showScreen('home');
    });

    document.getElementById('btn-levels-menu').addEventListener('click', () => {
      window.KodiAudio.playTap();
      openMenu();
    });

    document.getElementById('btn-play-levels').addEventListener('click', () => {
      window.KodiAudio.playTap();
      openLevels(currentGameId);
    });

    document.getElementById('btn-speak-instruction').addEventListener('click', () => {
      const text = document.getElementById('play-instruction-text').textContent;
      window.KodiAudio.speak(text);
    });

    document.getElementById('btn-victory-retry').addEventListener('click', () => {
      window.KodiAudio.playTap();
      hideVictoryModal();
      startLevel(currentGameId, currentLevelNum);
    });

    document.getElementById('btn-victory-next').addEventListener('click', () => {
      window.KodiAudio.playTap();
      hideVictoryModal();
      if (currentLevelNum < 5) {
        startLevel(currentGameId, currentLevelNum + 1);
      } else {
        openLevels(currentGameId);
      }
    });

    document.getElementById('btn-victory-menu').addEventListener('click', () => {
      window.KodiAudio.playTap();
      hideVictoryModal();
      openLevels(currentGameId);
    });

    document.getElementById('btn-parent-back').addEventListener('click', () => {
      window.KodiAudio.playTap();
      showScreen('home');
    });

    document.getElementById('toggle-unlock-all').addEventListener('change', () => {
      window.KodiStorage.toggleUnlockAll();
      window.KodiAudio.playTap();
    });

    document.getElementById('btn-reset-progress').addEventListener('click', () => {
      const ok = window.confirm('Yakin ingin menghapus semua bintang dan mengulang dari Level 1?');
      if (ok) {
        window.KodiStorage.reset();
        openParentDashboard();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    syncSoundButtons();
    initHome();
    bindGlobalEvents();
  });
})();