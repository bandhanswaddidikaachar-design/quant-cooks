import { registerArtcraftWorker } from './artcraft-worker-core.js';

registerArtcraftWorker({
  engineId: 'quant-sheets',
  crateName: 'gridcraft-core',
  role: 'DOCUMENT_ENGINE',
});
