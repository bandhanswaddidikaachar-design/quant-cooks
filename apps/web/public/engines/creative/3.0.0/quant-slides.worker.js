import { registerArtcraftWorker } from './artcraft-worker-core.js';

registerArtcraftWorker({
  engineId: 'quant-slides',
  crateName: 'deckcraft-core',
  role: 'DOCUMENT_ENGINE',
});
