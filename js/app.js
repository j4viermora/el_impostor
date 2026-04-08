(() => {
  const game = new Game();
  const ui = new UI();

  function init() {
    ui.renderCategoryOptions();
    checkSavedGame();
    bindEvents();
  }

  function checkSavedGame() {
    const saved = StorageManager.loadGame();
    if (saved && saved.players && saved.players.length > 0) {
      ui.showContinueButton(true);
    } else {
      ui.showContinueButton(false);
    }
  }

  function saveCurrentState() {
    StorageManager.saveGame(game.toJSON());
  }

  function bindEvents() {
    // Home
    document.getElementById('btn-new-game').addEventListener('click', () => {
      game.reset();
      ui.showScreen('screen-setup');
      ui.renderPlayerList(game.players, removePlayer);
      ui.updateStartButton(false);
    });

    document.getElementById('btn-continue').addEventListener('click', () => {
      const saved = StorageManager.loadGame();
      if (saved) {
        game.fromJSON(saved);
        restoreGameState();
      }
    });

    document.getElementById('btn-how-to-play').addEventListener('click', () => {
      ui.showScreen('screen-how-to-play');
    });

    // How to play
    document.getElementById('btn-back-home').addEventListener('click', () => {
      ui.showScreen('screen-home');
    });

    // Setup
    document.getElementById('btn-back-home-2').addEventListener('click', () => {
      ui.showScreen('screen-home');
    });

    document.getElementById('btn-add-player').addEventListener('click', addPlayer);
    document.getElementById('input-player-name').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addPlayer();
    });

    document.getElementById('btn-inc-impostors').addEventListener('click', () => {
      const max = Math.max(1, Math.floor(game.players.length / 2));
      if (game.impostorCount < max) {
        game.impostorCount++;
        ui.updateImpostorDisplay(game.impostorCount);
      }
    });

    document.getElementById('btn-dec-impostors').addEventListener('click', () => {
      if (game.impostorCount > 1) {
        game.impostorCount--;
        ui.updateImpostorDisplay(game.impostorCount);
      }
    });

    document.getElementById('btn-start-game').addEventListener('click', startGame);

    // Turns
    document.getElementById('turn-hidden').addEventListener('click', revealCurrentRole);
    document.getElementById('btn-next-turn').addEventListener('click', nextTurn);

    // Discussion
    document.getElementById('btn-timer-start').addEventListener('click', toggleTimer);
    document.getElementById('btn-timer-reset').addEventListener('click', () => ui.resetTimer(120));

    document.querySelectorAll('.timer-preset').forEach(btn => {
      btn.addEventListener('click', () => {
        const time = parseInt(btn.dataset.time);
        ui.resetTimer(time);
      });
    });

    document.getElementById('btn-reveal').addEventListener('click', showResults);
    document.getElementById('btn-new-round').addEventListener('click', newRound);

    // Result
    document.getElementById('btn-new-round-2').addEventListener('click', newRound);
    document.getElementById('btn-reset-game').addEventListener('click', showExitConfirmation);
    document.getElementById('btn-confirm-exit').addEventListener('click', confirmExit);
    document.getElementById('btn-cancel-exit').addEventListener('click', hideExitConfirmation);
  }

  function addPlayer() {
    const input = document.getElementById('input-player-name');
    const name = input.value.trim();
    if (!name) return;
    if (game.players.includes(name)) {
      input.classList.add('input-error');
      setTimeout(() => input.classList.remove('input-error'), 500);
      return;
    }
    game.players.push(name);
    input.value = '';
    input.focus();
    ui.renderPlayerList(game.players, removePlayer);
    validateSetup();
  }

  function removePlayer(index) {
    game.players.splice(index, 1);
    // Ajustar impostores si es necesario
    const max = Math.max(1, Math.floor(game.players.length / 2));
    if (game.impostorCount > max) {
      game.impostorCount = max;
      ui.updateImpostorDisplay(game.impostorCount);
    }
    ui.renderPlayerList(game.players, removePlayer);
    validateSetup();
  }

  function validateSetup() {
    const valid = game.players.length >= 3;
    ui.updateStartButton(valid);
  }

  function startGame() {
    game.category = document.getElementById('select-category').value;
    game.customWord = document.getElementById('input-custom-word').value.trim();
    game.startRound();
    saveCurrentState();
    showCurrentTurn();
  }

  function showCurrentTurn() {
    const player = game.getCurrentPlayer();
    if (!player) {
      game.phase = 'discussion';
      saveCurrentState();
      ui.showScreen('screen-discussion');
      ui.resetTimer(120);
      return;
    }
    ui.showScreen('screen-turn');
    ui.showTurn(player.name, game.currentTurn + 1, game.players.length);
  }

  function revealCurrentRole() {
    const player = game.getCurrentPlayer();
    if (!player) return;
    const role = game.getPlayerRole(player.index);
    ui.revealRole(role.isImpostor, role.word, game.secretHint);
  }

  function nextTurn() {
    game.nextTurn();
    saveCurrentState();
    showCurrentTurn();
  }

  function toggleTimer() {
    if (ui.timerRunning) {
      ui.pauseTimer();
    } else {
      ui.startTimer(() => {
        // Timer terminó - vibrar si es posible
        if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      });
    }
  }

  function showResults() {
    const results = game.getResults();
    saveCurrentState();
    ui.showResult(results.impostors, results.word);
    ui.showScreen('screen-result');
    ui.stopTimer();
  }

  function newRound() {
    const players = [...game.players];
    const impostorCount = game.impostorCount;
    const category = game.category;
    game.newRound();
    game.players = players;
    game.impostorCount = impostorCount;
    game.category = category;

    // Ir a setup para permitir cambiar palabra/categoria
    ui.showScreen('screen-setup');
    ui.renderPlayerList(game.players, removePlayer);
    ui.updateImpostorDisplay(game.impostorCount);
    ui.updateStartButton(game.players.length >= 3);
    document.getElementById('select-category').value = game.category;
    document.getElementById('input-custom-word').value = '';
    saveCurrentState();
  }

  function showExitConfirmation() {
    document.getElementById('modal-confirm-exit').style.display = 'flex';
  }

  function hideExitConfirmation() {
    document.getElementById('modal-confirm-exit').style.display = 'none';
  }

  function confirmExit() {
    hideExitConfirmation();
    game.reset();
    StorageManager.clearGame();
    ui.showScreen('screen-home');
    ui.showContinueButton(false);
    ui.stopTimer();
  }

  function restoreGameState() {
    switch (game.phase) {
      case 'setup':
        ui.showScreen('screen-setup');
        ui.renderPlayerList(game.players, removePlayer);
        ui.updateImpostorDisplay(game.impostorCount);
        ui.updateStartButton(game.players.length >= 3);
        if (game.category) {
          document.getElementById('select-category').value = game.category;
        }
        break;
      case 'turns':
        showCurrentTurn();
        break;
      case 'discussion':
        ui.showScreen('screen-discussion');
        ui.resetTimer(120);
        break;
      case 'result':
        const results = game.getResults();
        ui.showResult(results.impostors, results.word);
        ui.showScreen('screen-result');
        break;
      default:
        ui.showScreen('screen-setup');
        ui.renderPlayerList(game.players, removePlayer);
        ui.updateStartButton(game.players.length >= 3);
    }
  }

  // Iniciar app
  document.addEventListener('DOMContentLoaded', init);
})();
