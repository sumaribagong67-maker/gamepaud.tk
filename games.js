(function () {
  const DIR_META = {
    UP: { dr: -1, dc: 0, icon: '⬆️', label: 'Atas' },
    DOWN: { dr: 1, dc: 0, icon: '⬇️', label: 'Bawah' },
    LEFT: { dr: 0, dc: -1, icon: '⬅️', label: 'Kiri' },
    RIGHT: { dr: 0, dc: 1, icon: '➡️', label: 'Kanan' }
  };

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function renderGame(container, gameId, levelData, callbacks) {
    container.innerHTML = '';
    callbacks.clearFeedback();

    if (gameId === 'sequencing') {
      renderSequencingGame(container, levelData, callbacks);
    } else if (gameId === 'pattern') {
      renderPatternGame(container, levelData, callbacks);
    } else if (gameId === 'loop') {
      renderLoopGame(container, levelData, callbacks);
    } else if (gameId === 'conditional') {
      renderConditionalGame(container, levelData, callbacks);
    } else if (gameId === 'decomposition') {
      renderDecompositionGame(container, levelData, callbacks);
    }
  }

  // ==================== 1. JALAN SI ROBOT ====================
  function renderSequencingGame(container, level, callbacks) {
    const actorIcon = window.KodiStorage.load().avatar || '🤖';
    let commands = [];
    let isRunning = false;
    let actorPos = { r: level.start.r, c: level.start.c };
    let crashPos = null;
    let activeStepIdx = -1;

    function isObstacle(r, c) {
      return level.obstacles.some((o) => o.r === r && o.c === c);
    }

    function getObstacleIcon(r, c) {
      const found = level.obstacles.find((o) => o.r === r && o.c === c);
      return found ? found.icon : '';
    }

    function draw() {
      container.innerHTML = '';

      const board = document.createElement('div');
      board.className = 'board-grid';
      board.style.gridTemplateColumns = `repeat(${level.cols}, 1fr)`;

      for (let r = 0; r < level.rows; r++) {
        for (let c = 0; c < level.cols; c++) {
          const cell = document.createElement('div');
          cell.className = 'board-cell';

          const isActorHere = actorPos.r === r && actorPos.c === c;
          const isGoalHere = level.goal.r === r && level.goal.c === c;
          const obsHere = isObstacle(r, c);

          if (obsHere) cell.classList.add('obstacle');
          if (isGoalHere) cell.classList.add('goal');
          if (isActorHere) cell.classList.add('active-actor');
          if (crashPos && crashPos.r === r && crashPos.c === c) {
            cell.classList.add('crash-cell');
          }

          if (isActorHere) {
            cell.textContent = actorIcon;
          } else if (isGoalHere) {
            cell.textContent = level.goal.icon;
          } else if (obsHere) {
            cell.textContent = getObstacleIcon(r, c);
          }

          board.appendChild(cell);
        }
      }
      container.appendChild(board);

      const tray = document.createElement('div');
      tray.className = 'program-tray';
      if (commands.length === 0) {
        const ph = document.createElement('span');
        ph.className = 'tray-placeholder';
        ph.textContent = `Ketuk tombol panah di bawah (maksimal ${level.maxSteps} langkah)`;
        tray.appendChild(ph);
      } else {
        commands.forEach((dir, idx) => {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'cmd-chip' + (idx === activeStepIdx ? ' running' : '');
          chip.textContent = DIR_META[dir].icon;
          chip.title = 'Ketuk untuk menghapus langkah ini';
          chip.disabled = isRunning;
          chip.addEventListener('click', () => {
            if (isRunning) return;
            window.KodiAudio.playTap();
            commands.splice(idx, 1);
            callbacks.clearFeedback();
            draw();
          });
          tray.appendChild(chip);
        });
      }
      container.appendChild(tray);

      const pad = document.createElement('div');
      pad.className = 'control-pad';
      ['UP', 'DOWN', 'LEFT', 'RIGHT'].forEach((dir) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-dir';
        btn.textContent = DIR_META[dir].icon;
        btn.setAttribute('aria-label', DIR_META[dir].label);
        btn.disabled = isRunning || commands.length >= level.maxSteps;
        btn.addEventListener('click', () => {
          if (isRunning || commands.length >= level.maxSteps) return;
          window.KodiAudio.playTap();
          commands.push(dir);
          callbacks.clearFeedback();
          draw();
        });
        pad.appendChild(btn);
      });
      container.appendChild(pad);

      const actions = document.createElement('div');
      actions.className = 'action-bar';

      const btnClear = document.createElement('button');
      btnClear.type = 'button';
      btnClear.className = 'btn-action btn-secondary';
      btnClear.innerHTML = '<span>🧹</span> Hapus';
      btnClear.disabled = isRunning || commands.length === 0;
      btnClear.addEventListener('click', () => {
        if (isRunning) return;
        window.KodiAudio.playTap();
        commands = [];
        actorPos = { r: level.start.r, c: level.start.c };
        crashPos = null;
        activeStepIdx = -1;
        callbacks.clearFeedback();
        draw();
      });

      const btnRun = document.createElement('button');
      btnRun.type = 'button';
      btnRun.className = 'btn-action btn-primary';
      btnRun.innerHTML = '<span>▶️</span> Jalankan!';
      btnRun.disabled = isRunning || commands.length === 0;
      btnRun.addEventListener('click', runSequence);

      actions.appendChild(btnClear);
      actions.appendChild(btnRun);
      container.appendChild(actions);
    }

    async function runSequence() {
      if (isRunning || commands.length === 0) return;
      isRunning = true;
      callbacks.clearFeedback();
      actorPos = { r: level.start.r, c: level.start.c };
      crashPos = null;
      draw();

      for (let i = 0; i < commands.length; i++) {
        activeStepIdx = i;
        draw();
        await sleep(360);

        const move = DIR_META[commands[i]];
        const nextR = actorPos.r + move.dr;
        const nextC = actorPos.c + move.dc;

        if (nextR < 0 || nextR >= level.rows || nextC < 0 || nextC >= level.cols) {
          crashPos = { r: actorPos.r, c: actorPos.c };
          isRunning = false;
          activeStepIdx = -1;
          draw();
          window.KodiAudio.playGentleTryAgain();
          const msg = 'Ups, keluar jalur! Ayo ubah arah langkahnya 💪';
          callbacks.showFeedback(msg);
          window.KodiAudio.speak(msg);
          return;
        }

        if (isObstacle(nextR, nextC)) {
          crashPos = { r: nextR, c: nextC };
          isRunning = false;
          activeStepIdx = -1;
          draw();
          window.KodiAudio.playGentleTryAgain();
          const msg = 'Ups, ada rintangan di depan! Ayo perbaiki urutannya 💪';
          callbacks.showFeedback(msg);
          window.KodiAudio.speak(msg);
          return;
        }

        actorPos = { r: nextR, c: nextC };
        window.KodiAudio.playStep();
        draw();
      }

      await sleep(250);
      isRunning = false;
      activeStepIdx = -1;

      if (actorPos.r === level.goal.r && actorPos.c === level.goal.c) {
        const stars = commands.length <= level.optimalSteps ? 3 : 2;
        callbacks.onWin(stars, `Berhasil mengambil ${level.goal.icon} dengan ${commands.length} langkah!`);
      } else {
        draw();
        window.KodiAudio.playGentleTryAgain();
        const msg = `Hampir sampai! ${level.hint}`;
        callbacks.showFeedback(msg);
        window.KodiAudio.speak(msg);
      }
    }

    draw();
  }

  // ==================== 2. TEBAK POLA AJAIB ====================
  function renderPatternGame(container, level, callbacks) {
    let selectedAnswer = null;
    let mistakes = 0;

    function draw() {
      container.innerHTML = '';

      const seqRow = document.createElement('div');
      seqRow.className = 'pattern-row';

      level.sequence.forEach((item) => {
        const slot = document.createElement('div');
        slot.className = 'pattern-slot';
        if (item === '?') {
          slot.classList.add('mystery');
          slot.textContent = selectedAnswer || '?';
        } else {
          slot.textContent = item;
        }
        seqRow.appendChild(slot);
      });
      container.appendChild(seqRow);

      const promptLabel = document.createElement('p');
      promptLabel.style.fontWeight = '800';
      promptLabel.style.color = '#475569';
      promptLabel.textContent = 'Ketuk gambar yang tepat:';
      container.appendChild(promptLabel);

      const choicesRow = document.createElement('div');
      choicesRow.className = 'choices-row';

      level.options.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-big-btn';
        btn.textContent = opt;
        btn.addEventListener('click', () => {
          if (opt === level.answer) {
            selectedAnswer = opt;
            draw();
            const stars = mistakes === 0 ? 3 : 2;
            setTimeout(() => {
              callbacks.onWin(stars, 'Pola yang kamu pilih cocok sekali!');
            }, 350);
          } else {
            mistakes += 1;
            window.KodiAudio.playGentleTryAgain();
            const msg = `Belum pas, coba lihat lagi! ${level.hint}`;
            callbacks.showFeedback(msg);
            window.KodiAudio.speak(msg);
          }
        });
        choicesRow.appendChild(btn);
      });
      container.appendChild(choicesRow);
    }

    draw();
  }

  // ==================== 3. MESIN ULANG (LOOP) ====================
  function renderLoopGame(container, level, callbacks) {
    let selectedBlocks = [];
    let isRunning = false;
    let actorPos = { r: level.start.r, c: level.start.c };
    let collectedSet = new Set();
    let activeBlockIdx = -1;

    function itemAt(r, c) {
      return level.items.find((it) => it.r === r && it.c === c);
    }

    function draw() {
      container.innerHTML = '';

      const board = document.createElement('div');
      board.className = 'board-grid';
      board.style.gridTemplateColumns = `repeat(${level.cols}, 1fr)`;

      for (let r = 0; r < level.rows; r++) {
        for (let c = 0; c < level.cols; c++) {
          const cell = document.createElement('div');
          cell.className = 'board-cell';
          const key = `${r},${c}`;
          const isActorHere = actorPos.r === r && actorPos.c === c;
          const isGoalHere = level.goal.r === r && level.goal.c === c;
          const item = itemAt(r, c);

          if (isGoalHere) cell.classList.add('goal');
          if (isActorHere) cell.classList.add('active-actor');

          if (isActorHere) {
            cell.textContent = level.actor;
          } else if (item && !collectedSet.has(key)) {
            cell.textContent = item.icon;
          } else if (collectedSet.has(key)) {
            cell.textContent = '✨';
          }

          board.appendChild(cell);
        }
      }
      container.appendChild(board);

      const tray = document.createElement('div');
      tray.className = 'program-tray';
      if (selectedBlocks.length === 0) {
        const ph = document.createElement('span');
        ph.className = 'tray-placeholder';
        ph.textContent = `Pilih blok pengali di bawah (maksimal ${level.maxBlocks} blok)`;
        tray.appendChild(ph);
      } else {
        selectedBlocks.forEach((blk, idx) => {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'cmd-chip' + (idx === activeBlockIdx ? ' running' : '');
          chip.textContent = `${blk.count}x ${DIR_META[blk.dir].icon}`;
          chip.disabled = isRunning;
          chip.addEventListener('click', () => {
            if (isRunning) return;
            window.KodiAudio.playTap();
            selectedBlocks.splice(idx, 1);
            callbacks.clearFeedback();
            draw();
          });
          tray.appendChild(chip);
        });
      }
      container.appendChild(tray);

      const pad = document.createElement('div');
      pad.className = 'control-pad';
      level.blocks.forEach((blk) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-loop-block';
        btn.textContent = `${blk.count}x ${DIR_META[blk.dir].icon}`;
        btn.disabled = isRunning || selectedBlocks.length >= level.maxBlocks;
        btn.addEventListener('click', () => {
          if (isRunning || selectedBlocks.length >= level.maxBlocks) return;
          window.KodiAudio.playTap();
          selectedBlocks.push({ ...blk });
          callbacks.clearFeedback();
          draw();
        });
        pad.appendChild(btn);
      });
      container.appendChild(pad);

      const actions = document.createElement('div');
      actions.className = 'action-bar';

      const btnClear = document.createElement('button');
      btnClear.type = 'button';
      btnClear.className = 'btn-action btn-secondary';
      btnClear.innerHTML = '<span>🧹</span> Ulang';
      btnClear.disabled = isRunning || selectedBlocks.length === 0;
      btnClear.addEventListener('click', () => {
        if (isRunning) return;
        window.KodiAudio.playTap();
        selectedBlocks = [];
        actorPos = { r: level.start.r, c: level.start.c };
        collectedSet = new Set();
        callbacks.clearFeedback();
        draw();
      });

      const btnRun = document.createElement('button');
      btnRun.type = 'button';
      btnRun.className = 'btn-action btn-primary';
      btnRun.innerHTML = '<span>▶️</span> Jalankan Loop!';
      btnRun.disabled = isRunning || selectedBlocks.length === 0;
      btnRun.addEventListener('click', runLoop);

      actions.appendChild(btnClear);
      actions.appendChild(btnRun);
      container.appendChild(actions);
    }

    async function runLoop() {
      if (isRunning || selectedBlocks.length === 0) return;
      isRunning = true;
      callbacks.clearFeedback();
      actorPos = { r: level.start.r, c: level.start.c };
      collectedSet = new Set();
      draw();

      for (let b = 0; b < selectedBlocks.length; b++) {
        activeBlockIdx = b;
        const blk = selectedBlocks[b];
        const move = DIR_META[blk.dir];

        for (let step = 0; step < blk.count; step++) {
          draw();
          await sleep(340);

          const nextR = actorPos.r + move.dr;
          const nextC = actorPos.c + move.dc;

          if (nextR < 0 || nextR >= level.rows || nextC < 0 || nextC >= level.cols) {
            isRunning = false;
            activeBlockIdx = -1;
            draw();
            window.KodiAudio.playGentleTryAgain();
            const msg = `Langkahnya kelebihan jalur! ${level.hint}`;
            callbacks.showFeedback(msg);
            window.KodiAudio.speak(msg);
            return;
          }

          actorPos = { r: nextR, c: nextC };
          collectedSet.add(`${nextR},${nextC}`);
          window.KodiAudio.playStep();
          draw();
        }
      }

      await sleep(250);
      isRunning = false;
      activeBlockIdx = -1;

      const allItemsCollected = level.items.every((it) => collectedSet.has(`${it.r},${it.c}`));
      if (allItemsCollected && actorPos.r === level.goal.r && actorPos.c === level.goal.c) {
        const stars = selectedBlocks.length <= level.optimalBlocks ? 3 : 2;
        callbacks.onWin(stars, 'Keren! Kamu berhasil memakai perulangan dengan tepat!');
      } else {
        draw();
        window.KodiAudio.playGentleTryAgain();
        const msg = `Belum semua terkumpul! ${level.hint}`;
        callbacks.showFeedback(msg);
        window.KodiAudio.speak(msg);
      }
    }

    draw();
  }

  // ==================== 4. KOTAK PINTAR (JIKA-MAKA) ====================
  function renderConditionalGame(container, level, callbacks) {
    let currentIdx = 0;
    let mistakes = 0;

    function handleChoice(side) {
      const currentItem = level.items[currentIdx];
      if (!currentItem) return;

      if (currentItem.target === side) {
        window.KodiAudio.playStep();
        callbacks.clearFeedback();
        currentIdx += 1;

        if (currentIdx >= level.items.length) {
          const stars = mistakes === 0 ? 3 : 2;
          callbacks.onWin(stars, 'Semua benda masuk ke kotak yang benar!');
        } else {
          draw();
        }
      } else {
        mistakes += 1;
        window.KodiAudio.playGentleTryAgain();
        const boxName = currentItem.target === 'left' ? level.leftBox.label : level.rightBox.label;
        const msg = `Ingat aturannya! ${currentItem.name} cocok masuk ke ${boxName} 😊`;
        callbacks.showFeedback(msg);
        window.KodiAudio.speak(msg);
      }
    }

    function draw() {
      container.innerHTML = '';
      const currentItem = level.items[currentIdx];

      const dots = document.createElement('div');
      dots.className = 'sort-progress-dots';
      level.items.forEach((_, idx) => {
        const d = document.createElement('span');
        d.className = 'sort-dot' + (idx < currentIdx ? ' done' : '');
        dots.appendChild(d);
      });
      container.appendChild(dots);

      const stage = document.createElement('div');
      stage.className = 'active-sort-item';
      stage.textContent = currentItem.icon;
      stage.title = currentItem.name;
      container.appendChild(stage);

      const itemCaption = document.createElement('p');
      itemCaption.style.fontWeight = '800';
      itemCaption.style.fontSize = '1.1rem';
      itemCaption.textContent = `${currentItem.name} masuk kotak mana?`;
      container.appendChild(itemCaption);

      const boxesRow = document.createElement('div');
      boxesRow.className = 'rule-cards';

      const leftBtn = document.createElement('button');
      leftBtn.type = 'button';
      leftBtn.className = 'rule-box-btn left-box';
      leftBtn.innerHTML = `
        <span class="rule-badge">JIKA COCOK</span>
        <span class="rule-box-emoji">${level.leftBox.icon}</span>
        <span class="rule-box-title">${level.leftBox.label}</span>
      `;
      leftBtn.addEventListener('click', () => handleChoice('left'));

      const rightBtn = document.createElement('button');
      rightBtn.type = 'button';
      rightBtn.className = 'rule-box-btn right-box';
      rightBtn.innerHTML = `
        <span class="rule-badge">JIKA COCOK</span>
        <span class="rule-box-emoji">${level.rightBox.icon}</span>
        <span class="rule-box-title">${level.rightBox.label}</span>
      `;
      rightBtn.addEventListener('click', () => handleChoice('right'));

      boxesRow.appendChild(leftBtn);
      boxesRow.appendChild(rightBtn);
      container.appendChild(boxesRow);
    }

    draw();
  }

  // ==================== 5. URUTAN PINTAR (DECOMPOSITION) ====================
  function renderDecompositionGame(container, level, callbacks) {
    let placedIds = [];
    let mistakes = 0;

    const stepMap = {};
    level.steps.forEach((s) => {
      stepMap[s.id] = s;
    });

    function checkResult() {
      const isCorrect = level.steps.every((step, idx) => placedIds[idx] === step.id);
      if (isCorrect) {
        const stars = mistakes === 0 ? 3 : 2;
        setTimeout(() => {
          callbacks.onWin(stars, 'Urutan langkahmu sangat logis dan rapi!');
        }, 250);
      } else {
        mistakes += 1;
        window.KodiAudio.playGentleTryAgain();
        const msg = 'Urutannya masih tertukar! Ketuk kartu di kotak atas untuk menukar ya 💡';
        callbacks.showFeedback(msg);
        window.KodiAudio.speak(msg);
      }
    }

    function draw() {
      container.innerHTML = '';

      const slotsRow = document.createElement('div');
      slotsRow.className = 'order-slots-row';

      level.steps.forEach((_, idx) => {
        const slot = document.createElement('div');
        const filledId = placedIds[idx];
        slot.className = 'order-slot' + (filledId ? ' filled' : '');

        const numTag = document.createElement('span');
        numTag.className = 'step-number-pill';
        numTag.textContent = `Langkah ${idx + 1}`;
        slot.appendChild(numTag);

        if (filledId && stepMap[filledId]) {
          const st = stepMap[filledId];
          const em = document.createElement('span');
          em.className = 'card-big-emoji';
          em.textContent = st.icon;

          const lb = document.createElement('span');
          lb.className = 'card-short-label';
          lb.textContent = st.label;

          slot.appendChild(em);
          slot.appendChild(lb);

          slot.addEventListener('click', () => {
            window.KodiAudio.playTap();
            placedIds.splice(idx, 1);
            callbacks.clearFeedback();
            draw();
          });
        } else {
          const emptyIcon = document.createElement('span');
          emptyIcon.style.fontSize = '1.8rem';
          emptyIcon.style.color = '#94a3b8';
          emptyIcon.textContent = '➕';
          slot.appendChild(emptyIcon);
        }

        slotsRow.appendChild(slot);
      });
      container.appendChild(slotsRow);

      const poolLabel = document.createElement('p');
      poolLabel.style.fontWeight = '800';
      poolLabel.style.color = '#475569';
      poolLabel.textContent = 'Ketuk kartu di bawah sesuai urutan:';
      container.appendChild(poolLabel);

      const poolRow = document.createElement('div');
      poolRow.className = 'order-pool-row';

      level.shuffledOrder.forEach((stepId) => {
        const st = stepMap[stepId];
        const isUsed = placedIds.includes(stepId);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'order-card-btn';
        btn.disabled = isUsed;
        btn.innerHTML = `
          <span class="card-big-emoji">${st.icon}</span>
          <span class="card-short-label">${st.label}</span>
        `;
        btn.addEventListener('click', () => {
          if (isUsed || placedIds.length >= level.steps.length) return;
          window.KodiAudio.playTap();
          placedIds.push(stepId);
          callbacks.clearFeedback();
          draw();
          if (placedIds.length === level.steps.length) {
            checkResult();
          }
        });
        poolRow.appendChild(btn);
      });
      container.appendChild(poolRow);
    }

    draw();
  }

  window.KodiGames = {
    renderGame
  };
})();