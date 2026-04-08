class Game {
  constructor() {
    this.players = [];
    this.impostorCount = 1;
    this.category = 'random';
    this.customWord = '';
    this.secretWord = '';
    this.secretHint = '';
    this.resolvedCategory = null;
    this.impostorIndices = [];
    this.currentTurn = 0;
    this.phase = 'setup'; // setup | turns | discussion | result
  }

  setup(players, impostorCount, category, customWord) {
    this.players = [...players];
    this.impostorCount = Math.min(impostorCount, Math.floor(players.length / 2));
    this.category = category;
    this.customWord = customWord;
  }

  startRound() {
    if (this.customWord) {
      this.secretWord = this.customWord;
      this.secretHint = '';
      this.resolvedCategory = null;
    } else {
      const result = getRandomWord(this.category);
      this.secretWord = result.word;
      this.secretHint = result.hint;
      this.resolvedCategory = result.resolvedCategory;
    }
    this.impostorIndices = this._selectRandomIndices(this.impostorCount);
    this.currentTurn = 0;
    this.phase = 'turns';
    this._shuffleTurnOrder();
  }

  _selectRandomIndices(count) {
    const indices = [];
    const available = this.players.map((_, i) => i);
    for (let i = 0; i < count; i++) {
      const randIdx = Math.floor(Math.random() * available.length);
      indices.push(available[randIdx]);
      available.splice(randIdx, 1);
    }
    return indices;
  }

  _shuffleTurnOrder() {
    // Crear orden aleatorio para los turnos
    this.turnOrder = this.players.map((_, i) => i);
    for (let i = this.turnOrder.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.turnOrder[i], this.turnOrder[j]] = [this.turnOrder[j], this.turnOrder[i]];
    }
  }

  getCurrentPlayer() {
    if (this.currentTurn >= this.players.length) return null;
    const playerIndex = this.turnOrder[this.currentTurn];
    return {
      name: this.players[playerIndex],
      index: playerIndex
    };
  }

  getPlayerRole(playerIndex) {
    const isImpostor = this.impostorIndices.includes(playerIndex);
    return {
      isImpostor,
      word: isImpostor ? null : this.secretWord
    };
  }

  nextTurn() {
    this.currentTurn++;
    if (this.currentTurn >= this.players.length) {
      this.phase = 'discussion';
      return false; // no más turnos
    }
    return true;
  }

  getResults() {
    this.phase = 'result';
    return {
      impostors: this.impostorIndices.map(i => this.players[i]),
      word: this.secretWord
    };
  }

  newRound() {
    this.secretWord = '';
    this.secretHint = '';
    this.resolvedCategory = null;
    this.impostorIndices = [];
    this.currentTurn = 0;
    this.customWord = '';
    this.phase = 'setup';
  }

  reset() {
    this.players = [];
    this.impostorCount = 1;
    this.category = 'random';
    this.customWord = '';
    this.secretWord = '';
    this.secretHint = '';
    this.resolvedCategory = null;
    this.impostorIndices = [];
    this.currentTurn = 0;
    this.turnOrder = [];
    this.phase = 'setup';
  }

  toJSON() {
    return {
      players: this.players,
      impostorCount: this.impostorCount,
      category: this.category,
      customWord: this.customWord,
      secretWord: this.secretWord,
      secretHint: this.secretHint,
      resolvedCategory: this.resolvedCategory,
      impostorIndices: this.impostorIndices,
      currentTurn: this.currentTurn,
      turnOrder: this.turnOrder,
      phase: this.phase
    };
  }

  fromJSON(data) {
    Object.assign(this, data);
    return this;
  }
}
