import { registerArtcraftWorker } from './artcraft-worker-core.js';

registerArtcraftWorker({
  engineId: 'quant-loop',
  crateName: 'loopcraft-core',
  role: 'AUDIO_DSP',
});
