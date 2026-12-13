import { registerArtcraftWorker } from './artcraft-worker-core.js';

registerArtcraftWorker({
  engineId: 'quant-sound',
  crateName: 'soundcraft-core',
  role: 'AUDIO_DSP',
});
