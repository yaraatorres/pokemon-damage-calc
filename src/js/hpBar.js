import { store } from './stateManager.js';

const editingPlayers = new Set();

function getPointOnArc(t) {
  const p0 = { x: 26, y: 20 };
  const p1 = { x: 160, y: 70 };
  const p2 = { x: 294, y: 20 };

  const x = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x;
  const y = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y;
  return { x: x.toFixed(1), y: y.toFixed(1) };
}

function getHpTheme(ratio) {
  if (ratio <= 0.2) {
    return {
      status: 'critical',
      stops: ['#fca5a5', '#f87171', '#ef4444', '#dc2626', '#991b1b'],
      bubbleFill: 'rgba(254, 202, 202, 0.24)',
      bubbleStroke: 'rgba(254, 226, 226, 0.92)',
      dotFill: 'rgba(254, 226, 226, 0.9)',
      textOutline: '#450a0a'
    };
  }

  if (ratio <= 0.5) {
    return {
      status: 'warning',
      stops: ['#fef08a', '#fde047', '#facc15', '#eab308', '#ca8a04'],
      bubbleFill: 'rgba(254, 249, 195, 0.24)',
      bubbleStroke: 'rgba(254, 252, 232, 0.92)',
      dotFill: 'rgba(254, 252, 232, 0.9)',
      textOutline: '#422006'
    };
  }

  return {
    status: 'healthy',
    stops: ['#a3e635', '#bef264', '#22c55e', '#16a34a', '#15803d'],
    bubbleFill: 'rgba(220, 252, 231, 0.2)',
    bubbleStroke: 'rgba(236, 253, 245, 0.88)',
    dotFill: 'rgba(236, 253, 245, 0.85)',
    textOutline: '#052e16'
  };
}

export function renderHpBar(container, playerState, playerId) {
  if (!container || !playerState) return;

  const isEditing = editingPlayers.has(playerId);
  const ratio = Math.max(0, Math.min(1, playerState.hp / playerState.maxHp));
  const theme = getHpTheme(ratio);

  const arcPath = 'M 26 20 Q 160 70 294 20';
  const glassHighlightPath = 'M 34 12 Q 160 59 286 12';

  const gradId = `hp-neon-grad-${playerId}`;
  const bezelGradId = `hp-bezel-grad-${playerId}`;

  const bubbleSpecs = [
    { t: 0.12, r: 3.8, dy: -3, hollow: true },
    { t: 0.22, r: 2.3, dy: 4, hollow: false },
    { t: 0.31, r: 5.2, dy: -2, hollow: true },
    { t: 0.69, r: 4.8, dy: 2, hollow: true },
    { t: 0.78, r: 2.4, dy: -3, hollow: false },
    { t: 0.86, r: 1.9, dy: 2, hollow: false },
    { t: 0.93, r: 1.5, dy: 0, hollow: false }
  ];

  const bubblesSvg = bubbleSpecs
    .filter((b) => b.t <= ratio && ratio > 0.03)
    .map((b) => {
      const pt = getPointOnArc(b.t);
      const cy = (parseFloat(pt.y) + b.dy).toFixed(1);

      if (b.hollow) {
        return `
          <g class="hp-bubble">
            <circle
              cx="${pt.x}"
              cy="${cy}"
              r="${b.r}"
              fill="${theme.bubbleFill}"
              stroke="${theme.bubbleStroke}"
              stroke-width="1.5"
            />
            <circle
              cx="${(parseFloat(pt.x) - b.r * 0.35).toFixed(1)}"
              cy="${(parseFloat(cy) - b.r * 0.35).toFixed(1)}"
              r="${Math.max(0.9, b.r * 0.25).toFixed(1)}"
              fill="#ffffff"
            />
          </g>`;
      }

      return `
        <circle
          class="hp-bubble"
          cx="${pt.x}"
          cy="${cy}"
          r="${b.r}"
          fill="${theme.dotFill}"
        />`;
    })
    .join('');

  const dynamicOutline = `
    -1.5px -1.5px 0 ${theme.textOutline},
     1.5px -1.5px 0 ${theme.textOutline},
    -1.5px  1.5px 0 ${theme.textOutline},
     1.5px  1.5px 0 ${theme.textOutline},
     0     -1.5px 0 ${theme.textOutline},
     0      1.5px 0 ${theme.textOutline},
    -1.5px  0     0 ${theme.textOutline},
     1.5px  0     0 ${theme.textOutline},
     0      2px   4px rgba(0, 0, 0, 0.95)
  `;

  container.innerHTML = `
    <div class="hp-crescent-wrapper hp-state-${theme.status}" data-hp-widget="${playerId}" title="Toque no HP para editar">
      ${isEditing ? `<button type="button" class="btn-confirm-hp" data-confirm-hp="${playerId}">✓ Concluir</button>` : ''}

      <svg class="hp-crescent-svg" viewBox="0 0 320 76" aria-label="Barra de HP ${playerState.hp} de ${playerState.maxHp}">
        <defs>
          <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="${theme.stops[0]}" />
            <stop offset="22%" stop-color="${theme.stops[1]}" />
            <stop offset="55%" stop-color="${theme.stops[2]}" />
            <stop offset="85%" stop-color="${theme.stops[3]}" />
            <stop offset="100%" stop-color="${theme.stops[4]}" />
          </linearGradient>

          <linearGradient id="${bezelGradId}" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#f8fafc" />
            <stop offset="50%" stop-color="#94a3b8" />
            <stop offset="100%" stop-color="#475569" />
          </linearGradient>
        </defs>

        <path d="${arcPath}" fill="none" stroke="#090d16" stroke-width="39" stroke-linecap="round" />
        <path d="${arcPath}" fill="none" stroke="url(#${bezelGradId})" stroke-width="34" stroke-linecap="round" />
        <path d="${arcPath}" fill="none" stroke="#0f172a" stroke-width="29" stroke-linecap="round" />
        <path d="${arcPath}" fill="none" stroke="#070d19" stroke-width="26" stroke-linecap="round" />

        <path
          class="hp-arc-liquid ${theme.status === 'critical' && ratio > 0 ? 'hp-critical-pulse' : ''}"
          d="${arcPath}"
          fill="none"
          stroke="url(#${gradId})"
          stroke-width="26"
          stroke-linecap="round"
          pathLength="100"
          stroke-dasharray="100"
          stroke-dashoffset="${100 - ratio * 100}"
        />

        <path d="${glassHighlightPath}" fill="none" stroke="rgba(255, 255, 255, 0.42)" stroke-width="2.5" stroke-linecap="round" />

        <g>${bubblesSvg}</g>
      </svg>

      ${
        isEditing
          ? `
            <div class="hp-edit-form hp-inside-bar" data-edit-box="${playerId}">
              <span class="hp-edit-prefix">HP</span>
              <input type="number" inputmode="numeric" class="hp-input-num" data-input-cur="${playerId}" value="${playerState.hp}" min="0" />
              <span class="hp-edit-slash">/</span>
              <input type="number" inputmode="numeric" class="hp-input-num" data-input-max="${playerId}" value="${playerState.maxHp}" min="1" />
            </div>
          `
          : `
            <div class="hp-readout hp-inside-bar" data-hp-trigger="${playerId}" style="text-shadow: ${dynamicOutline};">
              <span>HP ${playerState.hp}/${playerState.maxHp}</span>
            </div>
          `
      }
    </div>
  `;

  bindHpWidgetEvents(container, playerId, isEditing);
}

function bindHpWidgetEvents(container, playerId, isEditing) {
  if (isEditing) {
    const confirmBtn = container.querySelector(`[data-confirm-hp="${playerId}"]`);
    const curInput = container.querySelector(`[data-input-cur="${playerId}"]`);
    const maxInput = container.querySelector(`[data-input-max="${playerId}"]`);

    const current = store.getPlayer(playerId);

    const readInt = (inp) => {
      const n = parseInt(inp?.value, 10);
      return Number.isNaN(n) ? null : n;
    };

    // HP atual nunca passa do máximo e nunca fica negativo (0 é permitido)
    const clampCurrentToMax = () => {
      const max = readInt(maxInput);
      const cur = readInt(curInput);
      if (cur === null) return;
      if (cur < 0) curInput.value = 0;
      else if (max !== null && max >= 1 && cur > max) curInput.value = max;
    };

    curInput?.addEventListener('input', clampCurrentToMax);
    // No máximo só ajusta ao terminar de digitar, para não atrapalhar (ex.: digitar "25")
    maxInput?.addEventListener('change', clampCurrentToMax);

    const commitChanges = () => {
      const nextMax = Math.max(1, readInt(maxInput) ?? current.maxHp);
      const rawCur = readInt(curInput);
      const nextCur = Math.min(nextMax, Math.max(0, rawCur ?? current.hp));

      editingPlayers.delete(playerId);
      store.setHpLimits(playerId, nextCur, nextMax);
    };

    confirmBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      commitChanges();
    });

    [curInput, maxInput].forEach((inp) => {
      inp?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          commitChanges();
        }
      });
    });

    setTimeout(() => maxInput?.select(), 20);
    return;
  }

  const widget = container.querySelector(`[data-hp-widget="${playerId}"]`);
  let pressTimer = null;

  const openEditMode = () => {
    editingPlayers.add(playerId);
    if (navigator.vibrate) navigator.vibrate(20);
    renderHpBar(container, store.getPlayer(playerId), playerId);
  };

  const cancelPress = () => {
    if (pressTimer) {
      clearTimeout(pressTimer);
      pressTimer = null;
    }
  };

  widget?.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    cancelPress();
    pressTimer = setTimeout(openEditMode, 1000);
  });

  widget?.addEventListener('pointerup', cancelPress);
  widget?.addEventListener('pointerleave', cancelPress);
  widget?.addEventListener('pointercancel', cancelPress);
  widget?.addEventListener('dblclick', openEditMode);
  // Toque simples também abre a edição (long-press é pouco confiável no celular)
  widget?.addEventListener('click', openEditMode);
  widget?.addEventListener('contextmenu', (e) => e.preventDefault());
}