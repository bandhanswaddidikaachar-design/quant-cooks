import { registerArtcraftWorker } from './artcraft-worker-core.js';

registerArtcraftWorker({
  engineId: 'quant-word',
  crateName: 'wordcraft-core',
  role: 'DOCUMENT_ENGINE',
});
