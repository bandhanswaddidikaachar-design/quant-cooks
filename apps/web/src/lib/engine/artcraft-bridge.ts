/**
 * QuantCooks — 10 ArtCraft Rust/WASM Engine Attachment Bridge
 *
 * Defines the contract, memory arenas, and worker channels by which all 10
 * permissive Rust/WASM creative crates attach to the OpenCut timeline engine:
 *
 *  1. Quant Photo (`photocraft`)    -> Raster overlays, HDR image processing, healing brushes
 *  2. Quant Light (`lightcraft`)    -> RAW color science, ACES/Rec.709 3D LUTs, grading wheels
 *  3. Quant Vector (`vectorcraft`)  -> Resolution-independent SVG/Bezier overlays & titles
 *  4. Quant Film (`filmcraft`)      -> Frame-accurate multi-track video compositor & proxy engine
 *  5. Quant Motion (`effectcraft`)  -> Keyframe graph, planar tracking, blur/glow/distortion VFX
 *  6. Quant Sound (`soundcraft`)    -> Multi-channel DAW, parametric EQ, LUFS loudness, stem mixer
 *  7. Quant Design (`figcraft`)     -> Collaborative layout cards, UI mockups, design tokens
 *  8. Quant Publish (`designcraft`) -> Kinetic typography, lower thirds, multi-page editorial cards
 *  9. Quant CAD (`cadcraft`)        -> Parametric 3D solid viewer & STEP/STL timeline overlays
 * 10. Quant Animate (`anicraft`)    -> 2D skeletal rigging, onion-skin animation, Lottie overlays
 */

export interface ArtcraftWorkerMessage {
  engineId: string;
  command: string;
  payload: Record<string, unknown>;
  sharedBuffer?: SharedArrayBuffer;
}

export interface ArtcraftWorkerResponse {
  engineId: string;
  status: 'OK' | 'ERROR' | 'UNAVAILABLE';
  data?: unknown;
  error?: string;
  renderTimeMs: number;
}

export interface EngineAttachmentSpec {
  readonly engineId: string;
  readonly crateName: string;
  readonly role: 'VIDEO_EFFECT' | 'AUDIO_DSP' | 'GRAPHIC_OVERLAY' | 'COLOR_PIPELINE' | 'TIMELINE_CORE';
  readonly memoryLimitMb: number;
  readonly requiresSharedArrayBuffer: boolean;
  readonly webGpuPreferred: boolean;
}

export const ARTCRAFT_ATTACHMENT_SPECS: Readonly<Record<string, EngineAttachmentSpec>> = Object.freeze({
  'quant-photo': {
    engineId: 'quant-photo',
    crateName: 'photocraft-core',
    role: 'GRAPHIC_OVERLAY',
    memoryLimitMb: 1024,
    requiresSharedArrayBuffer: true,
    webGpuPreferred: true,
  },
  'quant-light': {
    engineId: 'quant-light',
    crateName: 'lightcraft-core',
    role: 'COLOR_PIPELINE',
    memoryLimitMb: 1024,
    requiresSharedArrayBuffer: true,
    webGpuPreferred: true,
  },
  'quant-vector': {
    engineId: 'quant-vector',
    crateName: 'vectorcraft-core',
    role: 'GRAPHIC_OVERLAY',
    memoryLimitMb: 512,
    requiresSharedArrayBuffer: false,
    webGpuPreferred: true,
  },
  'quant-film': {
    engineId: 'quant-film',
    crateName: 'filmcraft-core',
    role: 'TIMELINE_CORE',
    memoryLimitMb: 2048,
    requiresSharedArrayBuffer: true,
    webGpuPreferred: true,
  },
  'quant-motion': {
    engineId: 'quant-motion',
    crateName: 'effectcraft-core',
    role: 'VIDEO_EFFECT',
    memoryLimitMb: 2048,
    requiresSharedArrayBuffer: true,
    webGpuPreferred: true,
  },
  'quant-sound': {
    engineId: 'quant-sound',
    crateName: 'soundcraft-core',
    role: 'AUDIO_DSP',
    memoryLimitMb: 1024,
    requiresSharedArrayBuffer: true,
    webGpuPreferred: false,
  },
  'quant-design': {
    engineId: 'quant-design',
    crateName: 'figcraft-core',
    role: 'GRAPHIC_OVERLAY',
    memoryLimitMb: 1024,
    requiresSharedArrayBuffer: false,
    webGpuPreferred: true,
  },
  'quant-publish': {
    engineId: 'quant-publish',
    crateName: 'designcraft-core',
    role: 'GRAPHIC_OVERLAY',
    memoryLimitMb: 768,
    requiresSharedArrayBuffer: false,
    webGpuPreferred: false,
  },
  'quant-cad': {
    engineId: 'quant-cad',
    crateName: 'cadcraft-core',
    role: 'GRAPHIC_OVERLAY',
    memoryLimitMb: 2048,
    requiresSharedArrayBuffer: true,
    webGpuPreferred: true,
  },
  'quant-animate': {
    engineId: 'quant-animate',
    crateName: 'anicraft-core',
    role: 'VIDEO_EFFECT',
    memoryLimitMb: 1024,
    requiresSharedArrayBuffer: true,
    webGpuPreferred: true,
  },
});

export class ArtcraftBridge {
  private readonly workers = new Map<string, Worker>();
  private readonly initialized = new Set<string>();

  public async attachEngine(engineId: string): Promise<boolean> {
    const spec = ARTCRAFT_ATTACHMENT_SPECS[engineId];
    if (!spec) {
      throw new Error(`Unknown creative engine: ${engineId}`);
    }

    if (this.workers.has(engineId)) {
      return true;
    }

    // On-device Rust/WASM workers only exist where the browser Worker API does.
    // Without it (SSR, headless tests) the engine is unavailable, not "attached".
    if (typeof Worker === 'undefined') {
      console.warn(
        `[ArtcraftBridge] Engine ${engineId} unavailable: Web Worker API is not present in this runtime.`,
      );
      return false;
    }

    // In browser runtime, spawns on-device Web Worker running Rust/WASM crate
    try {
      const workerUrl = `/engines/creative/3.0.0/${engineId}.worker.js`;
      const worker = new Worker(workerUrl, { type: 'module' });
      this.workers.set(engineId, worker);
      this.initialized.add(engineId);
      return true;
    } catch (err) {
      console.warn(`[ArtcraftBridge] Failed to instantiate worker for ${engineId}:`, err);
      return false;
    }
  }

  public async attachAllEngines(): Promise<boolean[]> {
    return Promise.all(
      Object.keys(ARTCRAFT_ATTACHMENT_SPECS).map((engineId) => this.attachEngine(engineId)),
    );
  }

  public isEngineAttached(engineId: string): boolean {
    return this.initialized.has(engineId);
  }

  public getAttachedEngines(): readonly string[] {
    return Array.from(this.initialized);
  }

  public getWorker(engineId: string): Worker | undefined {
    return this.workers.get(engineId);
  }

  public async sendCommand(
    engineId: string,
    command: string,
    payload: Record<string, unknown> = {},
    sharedBuffer?: SharedArrayBuffer,
  ): Promise<ArtcraftWorkerResponse> {
    if (!this.isEngineAttached(engineId)) {
      await this.attachEngine(engineId);
    }

    const worker = this.workers.get(engineId);
    if (!worker) {
      return {
        engineId,
        status: 'UNAVAILABLE',
        error: `Engine ${engineId} is unavailable: WASM worker not found at /engines/creative/3.0.0/${engineId}.worker.js`,
        renderTimeMs: 0,
      };
    }

    const startTime = performance.now();
    return new Promise((resolve) => {
      const handler = (event: MessageEvent<ArtcraftWorkerResponse>) => {
        worker.removeEventListener('message', handler);
        resolve({
          ...event.data,
          renderTimeMs: performance.now() - startTime,
        });
      };

      worker.addEventListener('message', handler);
      const msg: ArtcraftWorkerMessage = { engineId, command, payload, sharedBuffer };
      worker.postMessage(msg);
    });
  }

  public terminateEngine(engineId: string): void {
    const worker = this.workers.get(engineId);
    if (worker) {
      worker.terminate();
      this.workers.delete(engineId);
    }
    this.initialized.delete(engineId);
  }

  public terminateAll(): void {
    for (const [id, worker] of this.workers.entries()) {
      worker.terminate();
    }
    this.workers.clear();
    this.initialized.clear();
  }
}

export const artcraftBridge = new ArtcraftBridge();
