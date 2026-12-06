// Warung Senja — screenshot staging: each shot plays the real rules forward
// from a fresh world for a fixed number of steps, so the frame is what a short
// game really looks like and the same seed always gives the same frame.
// ?shot=cover|brew|serve|end (with &seed=N) stages that scene instead of
// running the loop, paints it twice and sets window.__shotReady.
import { ITEMS, LINES } from './story.js';
import { STEP } from './config.js';

/**
 * Set `world` to the named scene and return nothing; the caller paints it.
 * The world must already be in SCREEN_PLAY (startGame was called) for the
 * play scenes, except `end`, which stages the end screen.
 */
export function stageShot(name, world) {
  const { state } = world;
  if (name === 'cover') {
    // Customer 1 at the counter, his order on screen, two objects in inventory.
    world.startGame();
    state.dialogue = { speaker: state.customer.name, text: state.customer.greet, shown: state.customer.greet.length };
    return;
  }
  if (name === 'brew') {
    // Moka at the machine, coffee mid-brew, steam rising.
    world.startGame();
    state.moka.x = 370;
    state.moka.targetX = 370;
    state.selected = ITEMS.beans;
    state.brewing = 0.7;
    world.say('Moka', LINES.machineBrewing);
    state.dialogue.shown = state.dialogue.text.length;
    for (let i = 0; i < 30; i += 1) world.step(STEP);
    state.brewing = 0.7;
    return;
  }
  if (name === 'serve') {
    // Customer 2 happy, coin on the counter, her thanks on screen.
    world.startGame();
    world.spawnCustomer(1);
    state.served = 1;
    state.coin = 1;
    state.customerMood = 'happy';
    state.dialogue = { speaker: state.customer.name, text: state.customer.served, shown: state.customer.served.length };
    return;
  }
  if (name === 'end') {
    // The closing screen: 3 of 3 served.
    world.startGame();
    state.served = 3;
    world.endGame();
    return;
  }
  // Any other name is the cover.
  world.startGame();
  state.dialogue = { speaker: state.customer.name, text: state.customer.greet, shown: state.customer.greet.length };
}
