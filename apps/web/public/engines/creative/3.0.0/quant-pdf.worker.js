import { registerArtcraftWorker } from './artcraft-worker-core.js';

registerArtcraftWorker({
  engineId: 'quant-pdf',
  crateName: 'pdfcraft-core',
  role: 'DOCUMENT_ENGINE',
});
