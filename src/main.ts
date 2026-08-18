import './styles/main.css';
import { GameSession } from './app/GameSession.ts';
import { createGame } from './app/createGame.ts';
import { APP_VERSION } from './app/buildInfo.ts';
import { assertStartupInvariants } from './core/invariant.ts';
import { MemoryStore, SaveSystem, type KeyValueStore } from './systems/SaveSystem.ts';
import { attachFatalErrorHandlers, showFatalError } from './ui/ErrorOverlay.ts';
import { RotateOverlay } from './ui/RotateOverlay.ts';

assertStartupInvariants();

function browserStore(): KeyValueStore {
  try {
    const storage = window.localStorage;
    storage.getItem('ktm.save.probe');
    return storage;
  } catch {
    return new MemoryStore();
  }
}

const root = document.querySelector('#game-root');
const rotateEl = document.querySelector('#rotate-overlay');
const errorEl = document.querySelector('#error-overlay');

if (
  !(root instanceof HTMLElement) ||
  !(rotateEl instanceof HTMLElement) ||
  !(errorEl instanceof HTMLElement)
) {
  throw new Error('Missing required DOM roots');
}

root.replaceChildren();
attachFatalErrorHandlers(errorEl);

try {
  const saves = new SaveSystem(browserStore());
  const session = new GameSession(saves, window.location.search);
  const game = createGame(root, session);
  const rotate = new RotateOverlay(rotateEl, (portrait) => {
    if (portrait) {
      game.loop.sleep();
    } else {
      game.loop.wake();
    }
  });
  rotate.attach();
  game.events.on('contextlost', () => {
    showFatalError(errorEl, 'Graphics context lost');
  });
} catch (error) {
  const message = error instanceof Error ? error.message : 'Failed to start';
  showFatalError(errorEl, message, APP_VERSION);
}
