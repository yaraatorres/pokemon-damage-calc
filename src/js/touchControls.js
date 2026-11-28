export function bindTouchControls(rootElement, onStep) {
  const buttons = rootElement.querySelectorAll('.btn-hp');

  buttons.forEach((btn) => {
    let holdDelayTimer = null;
    let repeatTimer = null;
    let isHolding = false;

    const getStepData = () => {
      const playerZone = btn.closest('[data-player]');
      const playerId = playerZone?.dataset.player;
      const delta = btn.dataset.action === 'increment' ? 1 : -1;
      return { playerId, delta };
    };

    const stopPress = () => {
      isHolding = false;
      btn.classList.remove('is-pressing');
      if (holdDelayTimer) {
        clearTimeout(holdDelayTimer);
        holdDelayTimer = null;
      }
      if (repeatTimer) {
        clearTimeout(repeatTimer);
        repeatTimer = null;
      }
    };

    const startProgressiveAcceleration = (playerId, delta) => {
      let currentInterval = 240;
      const minInterval = 25;

      const tick = () => {
        if (!isHolding) return;
        onStep(playerId, delta);

        currentInterval = Math.max(minInterval, Math.floor(currentInterval * 0.82));
        repeatTimer = setTimeout(tick, currentInterval);
      };

      tick();
    };

    btn.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      stopPress();

      const { playerId, delta } = getStepData();
      if (!playerId) return;

      isHolding = true;
      btn.classList.add('is-pressing');

      onStep(playerId, delta);
      if (navigator.vibrate) navigator.vibrate(12);

      holdDelayTimer = setTimeout(() => {
        if (isHolding) {
          startProgressiveAcceleration(playerId, delta);
        }
      }, 450);
    });

    btn.addEventListener('pointerup', stopPress);
    btn.addEventListener('pointerleave', stopPress);
    btn.addEventListener('pointercancel', stopPress);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  });
}