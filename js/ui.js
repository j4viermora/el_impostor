class UI {
  constructor() {
    this.screens = document.querySelectorAll('.screen');
    this.timerInterval = null;
    this.timerSeconds = 120;
    this.timerRunning = false;
  }

  showScreen(screenId) {
    this.screens.forEach(s => s.classList.remove('active'));
    const screen = document.getElementById(screenId);
    if (screen) {
      screen.classList.add('active');
      screen.scrollTop = 0;
    }
  }

  // --- Setup Screen ---

  renderPlayerList(players, onRemove) {
    const list = document.getElementById('player-list');
    list.innerHTML = '';
    players.forEach((name, i) => {
      const li = document.createElement('li');
      li.className = 'player-item';
      li.innerHTML = `
        <span class="player-name">${this._escapeHtml(name)}</span>
        <button class="btn-remove" data-index="${i}">&times;</button>
      `;
      li.querySelector('.btn-remove').addEventListener('click', () => onRemove(i));
      list.appendChild(li);
    });
    document.getElementById('player-count').textContent =
      `${players.length} jugador${players.length !== 1 ? 'es' : ''} ${players.length < 3 ? '(mínimo 3)' : ''}`;
  }

  updateImpostorDisplay(count) {
    document.getElementById('impostor-count').textContent = count;
  }

  renderCategoryOptions() {
    const select = document.getElementById('select-category');
    select.innerHTML = '<option value="random">Aleatorio</option>';
    getCategories().forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = CATEGORY_NAMES[cat];
      select.appendChild(opt);
    });
  }

  updateStartButton(enabled) {
    document.getElementById('btn-start-game').disabled = !enabled;
  }

  // --- Turn Screen ---

  showTurn(playerName, turnNumber, totalPlayers) {
    document.getElementById('turn-player-name').textContent = `Turno de ${playerName}`;
    document.getElementById('turn-hidden').style.display = 'flex';
    document.getElementById('turn-revealed').style.display = 'none';
    document.getElementById('btn-next-turn').style.display = 'none';
    document.getElementById('turn-progress').textContent = `${turnNumber} de ${totalPlayers}`;
  }

  revealRole(isImpostor, word, hint) {
    document.getElementById('turn-hidden').style.display = 'none';
    const revealed = document.getElementById('turn-revealed');
    revealed.style.display = 'flex';

    const roleEl = document.getElementById('turn-role');
    const wordEl = document.getElementById('turn-word');

    // Remove old hint if exists
    const oldHint = revealed.querySelector('.impostor-category-hint');
    if (oldHint) oldHint.remove();

    if (isImpostor) {
      roleEl.textContent = '🕵️ ¡Eres el Impostor!';
      roleEl.className = 'role-text impostor';
      wordEl.textContent = 'No tienes palabra. ¡Finge que la conoces!';
      wordEl.className = 'word-text impostor-hint';
      revealed.className = 'turn-card revealed impostor-card';

      // Show hint for the impostor
      if (hint) {
        const hintEl = document.createElement('p');
        hintEl.className = 'impostor-category-hint';
        hintEl.textContent = `💡 Pista: ${hint}`;
        revealed.appendChild(hintEl);
      }
    } else {
      roleEl.textContent = 'Tu palabra es:';
      roleEl.className = 'role-text';
      wordEl.textContent = word;
      wordEl.className = 'word-text';
      revealed.className = 'turn-card revealed citizen-card';
    }

    document.getElementById('btn-next-turn').style.display = 'block';
  }

  // --- Discussion Screen ---

  setTimer(seconds) {
    this.timerSeconds = seconds;
    this._updateTimerDisplay();
  }

  startTimer(onFinish) {
    if (this.timerRunning) return;
    this.timerRunning = true;
    document.getElementById('btn-timer-start').textContent = 'Pausar';
    this.timerInterval = setInterval(() => {
      this.timerSeconds--;
      this._updateTimerDisplay();
      if (this.timerSeconds <= 0) {
        this.stopTimer();
        if (onFinish) onFinish();
      }
    }, 1000);
  }

  pauseTimer() {
    this.timerRunning = false;
    clearInterval(this.timerInterval);
    document.getElementById('btn-timer-start').textContent = 'Continuar';
  }

  stopTimer() {
    this.timerRunning = false;
    clearInterval(this.timerInterval);
    document.getElementById('btn-timer-start').textContent = 'Iniciar Timer';
  }

  resetTimer(seconds) {
    this.stopTimer();
    this.timerSeconds = seconds || 120;
    this._updateTimerDisplay();
  }

  _updateTimerDisplay() {
    const min = Math.floor(this.timerSeconds / 60).toString().padStart(2, '0');
    const sec = (this.timerSeconds % 60).toString().padStart(2, '0');
    document.getElementById('timer-display').textContent = `${min}:${sec}`;
    const display = document.getElementById('timer-display');
    if (this.timerSeconds <= 10 && this.timerSeconds > 0) {
      display.classList.add('timer-warning');
    } else {
      display.classList.remove('timer-warning');
    }
  }

  // --- Result Screen ---

  showResult(impostors, word) {
    const container = document.getElementById('result-impostors');
    container.innerHTML = impostors.map(name =>
      `<div class="impostor-reveal">
        <span class="impostor-icon">🕵️</span>
        <span class="impostor-name">${this._escapeHtml(name)}</span>
      </div>`
    ).join('');
    document.getElementById('result-word').textContent = word;
  }

  // --- Continue Button ---

  showContinueButton(show) {
    document.getElementById('btn-continue').style.display = show ? 'block' : 'none';
  }

  // --- Helpers ---

  _escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}
