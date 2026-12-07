import { createApp } from 'vue';
import App from './App.vue';

const target = document.getElementById('app');
if (!target) {
  throw new Error('Application mount target is missing');
}

createApp(App).mount(target);
