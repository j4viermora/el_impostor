const StorageManager = {
  GAME_KEY: 'el_impostor_game',

  saveGame(state) {
    try {
      localStorage.setItem(this.GAME_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Error guardando partida:', e);
    }
  },

  loadGame() {
    try {
      const data = localStorage.getItem(this.GAME_KEY);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.warn('Error cargando partida:', e);
      return null;
    }
  },

  hasGame() {
    return localStorage.getItem(this.GAME_KEY) !== null;
  },

  clearGame() {
    localStorage.removeItem(this.GAME_KEY);
  }
};
