// Warung Senja — input: mouse position in view coordinates, hover, clicks,
// and the keyboard. The renderer asks it what the cursor is over; main.js asks
// it what was clicked.
import { HOTSPOTS, UI, VIEW } from './config.js';

export const ACTION_CONFIRM = 1;

export function createInput(canvas) {
  let mouse = { x: -1, y: -1, inside: false };
  let clicked = null;
  let actions = 0;

  function toView(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toView(event);
    mouse = { x: p.x, y: p.y, inside: true };
  });
  canvas.addEventListener('mouseleave', () => {
    mouse = { x: -1, y: -1, inside: false };
  });
  canvas.addEventListener('click', (event) => {
    clicked = toView(event);
  });
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    }
  });

  function hoveredHotspot() {
    if (!mouse.inside) return null;
    for (const id of Object.keys(HOTSPOTS)) {
      const h = HOTSPOTS[id];
      if (mouse.x >= h.x && mouse.x <= h.x + h.w && mouse.y >= h.y && mouse.y <= h.y + h.h) return id;
    }
    return null;
  }

  function hoveredSlot(inventory) {
    if (!mouse.inside) return -1;
    const inv = UI.inventory;
    const y = inv.y + (inv.h - UI.slotSize) / 2;
    for (let i = 0; i < inventory.length; i += 1) {
      const x = inv.x + 14 + i * (UI.slotSize + UI.slotGap);
      if (mouse.x >= x && mouse.x <= x + UI.slotSize && mouse.y >= y && mouse.y <= y + UI.slotSize) return i;
    }
    return -1;
  }

  function takeClick() {
    const c = clicked;
    clicked = null;
    return c;
  }

  function takeActions() {
    const a = actions;
    actions = 0;
    return a;
  }

  return { mouse, hoveredHotspot, hoveredSlot, takeClick, takeActions };
}
