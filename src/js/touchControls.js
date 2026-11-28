export function bindTouchControls(rootElement, onStep) {
  const buttons = rootElement.querySelectorAll('.btn-hp');

  buttons.forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const playerZone = btn.closest('[data-player]');
      const playerId = playerZone?.dataset.player;
      const action = btn.dataset.action;
      const delta = action === 'increment' ? 1 : -1;

      if (playerId) {
        onStep(playerId, delta);
      }
    });
  });
}