import { createApp } from 'vue';
import App from './App.vue';

const target = document.getElementById('app');
if (!target) {
  throw new Error('Application mount target is missing');
}

// vue-tsc resolves the SFC import; the ESLint TypeScript parser alone cannot.
// eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- actual SFC type is checked by vue-tsc.
createApp(App).mount(target);
