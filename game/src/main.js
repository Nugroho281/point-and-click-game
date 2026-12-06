// Warung Senja — boot and the one loop: input is read every frame, the world
// advances in fixed 1/60 s steps, and the renderer paints what is there.
// The game moves between three screens: title, play and end.
//
// ?seed=N fixes the rain and steam. ?shot=cover|brew|serve|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { STEP, UI } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { ACTION_CONFIRM, createInput } from './input.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();
// Test handle: the playtest reads the world through this, never the DOM.
window.__warung = world;

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, null, -1);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let lastRadio = false;
  let lastBrewing = false;
  let last = performance.now();
  let accumulator = 0;

  function handleClick() {
    const click = input.takeClick();
    if (!click) return;
    const { state } = world;
    audio.ensure();
    if (state.screen === 0) {
      audio.click();
      world.startGame();
      announce('Warung Senja. Pak Darto menunggu kopinya.');
      return;
    }
    if (state.screen === 2) {
      audio.click();
      world.startGame();
      announce('Warung Senja. Pak Darto menunggu kopinya.');
      return;
    }
    // A click on the dialogue box itself finishes the line; a click anywhere
    // else finishes it instantly and still does its own job — the game never
    // eats a click while Moka has work to do.
    const dlg = UI.dialogue;
    const inDialogue = click.x >= dlg.x && click.x <= dlg.x + dlg.w && click.y >= dlg.y && click.y <= dlg.y + dlg.h;
    if (inDialogue && world.advanceDialogue()) {
      audio.click();
      return;
    }
    world.finishDialogue();
    // Inventory first: the strip is the player's hand.
    const slot = input.hoveredSlot(state.inventory);
    if (slot >= 0) {
      audio.click();
      world.clickInventory(state.inventory[slot]);
      return;
    }
    const hotspot = input.hoveredHotspot();
    if (hotspot) {
      audio.click();
      world.clickHotspot(hotspot);
      return;
    }
    audio.click();
    world.clickFloor(click.x);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const { state } = world;
    if (input.takeActions() & ACTION_CONFIRM) {
      if (state.screen === 0 || state.screen === 2) {
        world.startGame();
        announce('Warung Senja. Pak Darto menunggu kopinya.');
      } else if (!world.advanceDialogue()) {
        // Space with no line to finish does nothing; the mouse does the work.
      }
    }
    handleClick();
    while (accumulator >= STEP) {
      world.step(STEP);
      accumulator -= STEP;
    }
    // Sound follows state changes, once each.
    if (state.radioOn !== lastRadio) {
      lastRadio = state.radioOn;
      if (state.radioOn) audio.radioStart();
      else audio.radioStop();
    }
    if (state.brewing > 0 && !lastBrewing) audio.pour();
    lastBrewing = state.brewing > 0;
    if (state.customerMood === 'happy' && state.served > 0 && !frame.chimed) {
      frame.chimed = true;
      audio.chime();
    }
    if (state.customerMood !== 'happy') frame.chimed = false;
    // Cursor that says what answers back.
    const hovered = input.hoveredHotspot();
    const slot = input.hoveredSlot(state.inventory);
    canvas.style.cursor = hovered !== null || slot >= 0 ? 'pointer' : 'default';
    renderer.draw(state, hovered, slot);
  }

  announce('Warung Senja. Klik di mana saja untuk mulai.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
