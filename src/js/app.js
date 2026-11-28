import { store } from './stateManager.js';
import { renderHpBar } from './hpBar.js';
import { bindTouchControls } from './touchControls.js';

function init() {
  const p1Container = document.getElementById('hp-bar-p1');
  const p2Container = document.getElementById('hp-bar-p2');

  const syncUI = (state) => {
    renderHpBar(p1Container, state.p1);
    renderHpBar(p2Container, state.p2);
  };

  store.subscribe(syncUI);
  syncUI(store.state);

  bindTouchControls(document, (playerId, delta) => {
    store.updateHp(playerId, delta);
  });

  console.info('[Pokemon Calc Damage] Módulos ES6 inicializados com sucesso.');
}

document.addEventListener('DOMContentLoaded', init);