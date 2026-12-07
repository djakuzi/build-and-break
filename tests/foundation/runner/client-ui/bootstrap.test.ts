import { createApp, defineComponent, h, onUnmounted, ref, nextTick } from 'vue';
import { expect, it } from 'vitest';
import App from '@/App.vue';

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

it('isolates two actual root mounts and releases each independently', () => {
  const a = document.createElement('div');
  const b = document.createElement('div');
  document.body.append(a, b);
  const first = createApp(App);
  const second = createApp(App);
  let firstMounted = false;
  let secondMounted = false;
  try {
    first.mount(a);
    firstMounted = true;
    second.mount(b);
    secondMounted = true;
    expect(a.querySelector('h1')?.textContent).toBe('Rivet Paradox');
    expect(b.querySelector('h1')?.textContent).toBe('Rivet Paradox');
    first.unmount();
    firstMounted = false;
    expect(a.childElementCount).toBe(0);
    expect(b.querySelector('h1')?.textContent).toBe('Rivet Paradox');
  } finally {
    if (firstMounted) first.unmount();
    if (secondMounted) second.unmount();
    a.remove();
    b.remove();
  }
});

it('qualifies real Vue props, events, reactive updates and disposal on a synthetic component', async () => {
  const intents: number[] = [];
  let disposed = 0;
  const Probe = defineComponent({
    props: { initial: { type: Number, required: true } },
    emits: { intent: (value: number) => Number.isInteger(value) },
    setup(props, { emit }) {
      const count = ref(props.initial);
      onUnmounted(() => {
        disposed += 1;
      });
      return () =>
        h(
          'button',
          {
            type: 'button',
            onClick: () => {
              count.value += 1;
              emit('intent', count.value);
            },
          },
          String(count.value),
        );
    },
  });
  const target = document.createElement('div');
  document.body.append(target);
  const app = createApp(Probe, { initial: 4, onIntent: (n: number) => intents.push(n) });
  let mounted = false;
  try {
    app.mount(target);
    mounted = true;
    const button = target.querySelector('button');
    if (!button) throw new Error('Missing fixture button');
    expect(button.textContent).toBe('4');
    button.click();
    await nextTick();
    expect(button.textContent).toBe('5');
    expect(intents).toEqual([5]);
  } finally {
    if (mounted) app.unmount();
    target.remove();
  }
  expect(disposed).toBe(1);
  expect(target.childElementCount).toBe(0);
});
