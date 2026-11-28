const INITIAL_STATE = {
  p1: { name: 'Charizard', hp: 30, maxHp: 30 },
  p2: { name: 'Blastoise', hp: 30, maxHp: 30 }
};

class StateManager {
  constructor() {
    this.state = structuredClone(INITIAL_STATE);
    this.listeners = new Set();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }

  getPlayer(playerId) {
    return this.state[playerId];
  }

  updateHp(playerId, delta) {
    const player = this.state[playerId];
    if (!player) return;

    const nextHp = Math.min(player.maxHp, Math.max(0, player.hp + delta));
    if (nextHp !== player.hp) {
      player.hp = nextHp;
      this.notify();
    }
  }

  setHpLimits(playerId, newHp, newMaxHp) {
    const player = this.state[playerId];
    if (!player) return;

    const validMax = Math.max(1, Number(newMaxHp) || 30);
    const validHp = Math.min(validMax, Math.max(0, Number(newHp) || 0));

    player.maxHp = validMax;
    player.hp = validHp;
    this.notify();
  }
}

export const store = new StateManager();