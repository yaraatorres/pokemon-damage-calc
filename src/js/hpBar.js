export function renderHpBar(container, playerState) {
  if (!container || !playerState) return;
  const percentage = Math.round((playerState.hp / playerState.maxHp) * 100);

  container.innerHTML = `
    <div class="hp-tank" data-percentage="${percentage}">
      <div class="hp-liquid" style="width: ${percentage}%;"></div>
      <span class="hp-text">HP ${playerState.hp}/${playerState.maxHp}</span>
    </div>
  `;
}