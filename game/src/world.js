// Warung Senja — the world: state, walking, brewing, serving, dialogue.
// No drawing and no browser in here: the rules only, so shots.js can stage any
// scene by driving the same functions a player drives.
import { BREW_SECONDS, CUSTOMER_SPOT, HOTSPOTS, MOKA, STEP, WALK_SPEED } from './config.js';
import { CUSTOMERS, ITEMS, LINES } from './story.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_END = 2;

export function createWorld(random) {
  const state = {
    screen: SCREEN_TITLE,
    elapsed: 0,
    moka: { x: MOKA.startX, targetX: MOKA.startX, walking: false },
    inventory: [ITEMS.beans, ITEMS.milk],
    selected: null,
    customerIndex: -1,
    customer: null,
    customerMood: 'waiting',
    served: 0,
    radioOn: false,
    brewing: 0,
    brewDone: false,
    coin: 0,
    dialogue: { speaker: '', text: '', shown: 0 },
    pendingAction: null,
    particles: [],
    rain: [],
    note: 0,
  };

  for (let i = 0; i < 70; i += 1) {
    state.rain.push({ x: random() * 356, y: random() * 268, speed: 260 + random() * 160, len: 10 + random() * 14 });
  }

  function say(speaker, text) {
    state.dialogue = { speaker, text, shown: 0 };
  }

  function advanceDialogue() {
    const d = state.dialogue;
    if (d.shown < d.text.length) {
      d.shown = d.text.length;
      return true;
    }
    return false;
  }

  /** Finish the current line at once without consuming the click behind it. */
  function finishDialogue() {
    state.dialogue.shown = state.dialogue.text.length;
  }

  function hasCup(id) {
    return state.inventory.some((item) => item.id === id);
  }

  function takeCup(id) {
    state.inventory = state.inventory.filter((item) => item.id !== id);
  }

  function giveCup(id) {
    state.inventory = [...state.inventory, ITEMS[id]];
  }

  function spawnCustomer(index) {
    state.customerIndex = index;
    state.customer = CUSTOMERS[index];
    state.customerMood = 'waiting';
    say(state.customer.name, state.customer.greet);
  }

  function startGame() {
    state.screen = SCREEN_PLAY;
    state.served = 0;
    state.radioOn = false;
    state.brewing = 0;
    state.brewDone = false;
    state.coin = 0;
    state.inventory = [ITEMS.beans, ITEMS.milk];
    state.selected = null;
    state.pendingAction = null;
    state.moka.x = MOKA.startX;
    state.moka.targetX = MOKA.startX;
    spawnCustomer(0);
  }

  function endGame() {
    state.screen = SCREEN_END;
    state.dialogue = { speaker: '', text: '', shown: 0 };
  }

  /** Queue an action for Moka to walk to, then do. Walking answers at once. */
  function walkToThen(stationX, action) {
    state.moka.targetX = Math.max(MOKA.minX, Math.min(MOKA.maxX, stationX));
    state.pendingAction = action;
  }

  function doBrew() {
    if (state.brewing > 0) return;
    if (hasCup('cup-black') || hasCup('cup-sweet')) {
      say('Moka', LINES.machineNoCup);
      return;
    }
    state.brewing = BREW_SECONDS;
    say('Moka', LINES.machineBrewing);
  }

  function doMilkOnCup() {
    if (!hasCup('cup-black')) {
      say('Moka', LINES.milkNoCup);
      return;
    }
    takeCup('cup-black');
    giveCup('cupSweet');
    state.selected = ITEMS.cupSweet;
    say('Moka', LINES.milkDone);
  }

  function doServe() {
    const customer = state.customer;
    if (!customer) return;
    const cup = state.inventory.find((item) => item.id === 'cup-black' || item.id === 'cup-sweet');
    if (!cup) {
      say('Moka', LINES.selectCup);
      return;
    }
    if (cup.id !== customer.want) {
      state.customerMood = 'unhappy';
      say(customer.name, customer.wrong);
      return;
    }
    if (customer.radioNeeded && !state.radioOn) {
      state.customerMood = 'unhappy';
      say(customer.name, customer.radioRefuse);
      return;
    }
    takeCup(cup.id);
    state.selected = null;
    state.customerMood = 'happy';
    state.coin += 1;
    state.served += 1;
    say(customer.name, customer.served);
    state.pendingAction = null;
    state.serveTimer = 2.2;
  }

  function doRadio() {
    state.radioOn = !state.radioOn;
    say('Moka', state.radioOn ? LINES.radioOn : LINES.radioOff);
  }

  function doSugar() {
    say('Moka', LINES.sugarEmpty);
  }

  function doWindow() {
    say('Moka', LINES.windowRain);
  }

  /** Click an inventory slot: select it, or use the selected item on it. */
  function clickInventory(item) {
    if (state.selected && state.selected.id === 'milk' && item.id === 'cup-black') {
      walkToThen(MOKA.startX, doMilkOnCup);
      return;
    }
    state.selected = item;
    if (item.id === 'beans') say('Moka', LINES.selectBeans);
    else if (item.id === 'milk') say('Moka', LINES.selectMilk);
    else if (item.id === 'cup-black' || item.id === 'cup-sweet') say('Moka', LINES.selectCup);
  }

  /** Click a hotspot in the scene. */
  function clickHotspot(id) {
    const spot = HOTSPOTS[id];
    if (!spot) return;
    if (id === 'machine') {
      if (state.selected && state.selected.id === 'milk') {
        say('Moka', LINES.milkNoCup);
        return;
      }
      if (!state.selected || state.selected.id === 'beans') {
        walkToThen(spot.stationX, doBrew);
        return;
      }
      say('Moka', LINES.machineNoBeans);
      return;
    }
    if (id === 'radio') {
      walkToThen(spot.stationX, doRadio);
      return;
    }
    if (id === 'sugar') {
      walkToThen(spot.stationX, doSugar);
      return;
    }
    if (id === 'window') {
      walkToThen(spot.stationX, doWindow);
      return;
    }
    if (id === 'customer') {
      const cup = state.inventory.find((i) => i.id === 'cup-black' || i.id === 'cup-sweet');
      if (state.selected && (state.selected.id === 'cup-black' || state.selected.id === 'cup-sweet')) {
        walkToThen(spot.stationX, doServe);
      } else if (cup) {
        say('Moka', LINES.selectCup);
      } else {
        walkToThen(spot.stationX, () => say(state.customer.name, state.customer.hint));
      }
    }
  }

  /** Click empty floor: just walk there. */
  function clickFloor(x) {
    state.moka.targetX = Math.max(MOKA.minX, Math.min(MOKA.maxX, x));
    state.pendingAction = null;
    state.selected = null;
  }

  function spawnSteam(x, y, n) {
    for (let i = 0; i < n; i += 1) {
      state.particles.push({
        kind: 'steam', x: x + (random() - 0.5) * 26, y, life: 0, max: 1.1 + random() * 0.7,
        vx: (random() - 0.5) * 8, vy: -26 - random() * 18, r: 5 + random() * 7,
      });
    }
  }

  function spawnNotes() {
    state.particles.push({
      kind: 'note', x: 1131 + (random() - 0.5) * 40, y: 390, life: 0, max: 1.6,
      vx: 6 + random() * 10, vy: -30 - random() * 14, r: 9,
      glyph: ['♪', '♫'][Math.floor(random() * 2)],
    });
  }

  function step(dt) {
    state.elapsed += dt;
    if (state.screen !== SCREEN_PLAY) {
      for (const drop of state.rain) {
        drop.y += drop.speed * dt;
        if (drop.y > 268) { drop.y = -12; drop.x = random() * 356; }
      }
      return;
    }
    // Rain outside the window.
    for (const drop of state.rain) {
      drop.y += drop.speed * dt;
      if (drop.y > 268) { drop.y = -12; drop.x = random() * 356; }
    }
    // Typewriter.
    const d = state.dialogue;
    if (d.shown < d.text.length) d.shown = Math.min(d.text.length, d.shown + dt * 80);
    // Walking, then the queued action.
    const moka = state.moka;
    if (Math.abs(moka.targetX - moka.x) > 2) {
      const dir = Math.sign(moka.targetX - moka.x);
      moka.x += dir * WALK_SPEED * dt;
      if (Math.sign(moka.targetX - moka.x) !== dir) moka.x = moka.targetX;
      moka.walking = true;
    } else {
      moka.walking = false;
      if (state.pendingAction) {
        const action = state.pendingAction;
        state.pendingAction = null;
        action();
      }
    }
    // Brewing.
    if (state.brewing > 0) {
      state.brewing -= dt;
      if (random() < dt * 14) spawnSteam(220, 372, 1);
      if (state.brewing <= 0) {
        state.brewing = 0;
        giveCup('cupBlack');
        state.selected = ITEMS.cupBlack;
        say('Moka', LINES.machineDone);
      }
    }
    // Steam over a hot cup in the inventory is drawn by the renderer; here the
    // machine steams while brewing and the radio sings while it is on.
    if (state.radioOn && random() < dt * 1.1) spawnNotes();
    // Particles.
    for (const p of state.particles) {
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    state.particles = state.particles.filter((p) => p.life < p.max);
    // After a served line has been read, the next customer arrives.
    if (state.serveTimer !== undefined && state.serveTimer > 0) {
      state.serveTimer -= dt;
      if (state.serveTimer <= 0) {
        state.serveTimer = 0;
        if (state.served >= CUSTOMERS.length) endGame();
        else spawnCustomer(state.served);
      }
    }
  }

  return {
    state, step, say, advanceDialogue, finishDialogue, startGame, clickHotspot, clickInventory,
    clickFloor, spawnCustomer, endGame, SCREEN_TITLE, SCREEN_PLAY, SCREEN_END,
  };
}
