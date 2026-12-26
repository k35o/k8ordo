import { greeting } from './lib/greeting';

addEventListener('message', (event) => {
  event.ports[0]?.postMessage(greeting(String(event.data)));
});
