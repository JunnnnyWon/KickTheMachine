import { APP_VERSION } from '../data/constants.ts';
import { UI_STRINGS } from '../data/strings.ts';

export function showFatalError(
  element: HTMLElement,
  message: string,
  version: string = APP_VERSION,
): void {
  element.hidden = false;
  element.className = 'ktm-error-panel';
  element.replaceChildren();
  const title = document.createElement('h2');
  title.textContent = 'Something broke';
  const body = document.createElement('p');
  body.textContent = message;
  const ver = document.createElement('p');
  ver.textContent = `v${version}`;
  const reload = document.createElement('button');
  reload.type = 'button';
  reload.textContent = UI_STRINGS.reload;
  reload.addEventListener('click', () => {
    window.location.reload();
  });
  element.append(title, body, ver, reload);
}

export function attachFatalErrorHandlers(element: HTMLElement): void {
  window.addEventListener('error', (event) => {
    showFatalError(element, event.message || 'Unexpected error');
  });
  window.addEventListener('unhandledrejection', () => {
    showFatalError(element, 'Unhandled promise rejection');
  });
}
