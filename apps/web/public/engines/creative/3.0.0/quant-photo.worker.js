import { registerArtcraftWorker } from './artcraft-worker-core.js';

registerArtcraftWorker({
  engineId: 'quant-photo',
  crateName: 'photocraft-core',
  role: 'GRAPHIC_OVERLAY',
});
