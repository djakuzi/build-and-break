import { createApp } from 'vue';
import { expect, it } from 'vitest';
import App from '../../../../apps/client/src/App.vue';

it('mounts the actual root component in an isolated jsdom document', () => {
  expect(typeof window).toBe('object');
  expect(typeof document.createElement).toBe('function');
  expect('expect' in globalThis).toBe(false);
  const target = document.createElement('div');
  document.body.append(target);
  const app = createApp(App);
  try {
    app.mount(target);
    expect(target.querySelector('h1')?.textContent).toBe('Rivet Paradox');
    expect(target.querySelector('p')?.textContent).toBe('Project Foundation');
  } finally {
    app.unmount();
    expect(target.childElementCount).toBe(0);
    target.remove();
  }
});
