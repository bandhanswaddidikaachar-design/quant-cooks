/**
 * QuantCooks — 18 QuantCooks Rust/WASM Engine Attachment Bridge
 *
 * Defines the contract, memory arenas, and worker channels by which all 18
 * verified Apache-2.0 Rust/WASM QuantCooks apps attach to the QuantCooks timeline engine:
 *
 *  1. Quant Photo (`photocraft`)       -> Raster overlays, HDR image processing, healing brushes
 *  2. Quant Light (`lightcraft`)       -> RAW color science, ACES/Rec.709 3D LUTs, grading wheels
 *  3. Quant Vector (`vectorcraft`)     -> Resolution-independent SVG/Bezier overlays & titles
 *  4. Quant Film (`filmcraft`)         -> Frame-accurate multi-track video compositor & proxy engine
 *  5. Quant Motion (`effectcraft`)     -> Keyframe graph, planar tracking, blur/glow/distortion VFX
 *  6. Quant Sound (`soundcraft`)       -> Multi-channel DAW, parametric EQ, LUFS loudness, stem mixer
 *  7. Quant Design (`figcraft`)        -> Collaborative layout cards, UI mockups, design tokens
 *  8. Quant Publish (`designcraft`)    -> Kinetic typography, lower thirds, multi-page editorial cards
 *  9. Quant CAD (`cadcraft`)           -> Parametric 3D solid viewer & STEP/STL timeline overlays
 * 10. Quant Animate (`anicraft`)       -> 2D skeletal rigging, onion-skin animation, Lottie overlays
 * 11. Quant Texture (`texturecraft`)   -> 3D texture painting workflows & PBR map authoring
 * 12. Quant Material (`materialcraft`) -> Node-based 3D procedural material designer
 * 13. Quant Loop (`loopcraft`)         -> Beat maker, step sequencer & music production studio
 * 14. Quant Craft (`craft-anything`)   -> Universal software understanding & app crafter
 * 15. Quant PDF (`pdfcraft`)           -> High-speed PDF reader, annotator & document editor
 * 16. Quant Word (`wordcraft`)         -> Clean-room rich-text word processor
 * 17. Quant Sheets (`gridcraft`)       -> Clean-room formula spreadsheet engine
 * 18. Quant Slides (`deckcraft`)       -> Presentations, decks & slide show compositor
 */

export interface ArtcraftWorkerMessage {
  engineId: string;
  command: string;
  payload: Record<string, unknown>;
  sharedBuffer?: SharedArrayBuffer;
  requestId?: string;
}

export interface ArtcraftWorkerResponse {
  engineId: string;
  status: 'OK' | 'ERROR' | 'UNAVAILABLE';
  data?: unknown;
  error?: string;
  renderTimeMs: number;
  requestId?: string;
  command?: string;
}

export type ArtcraftEngineRole =
  | 'VIDEO_EFFECT'
  | 'AUDIO_DSP'
  | 'GRAPHIC_OVERLAY'
  | 'COLOR_PIPELINE'
  | 'TIMELINE_CORE'
  | 'MATERIAL_3D'
  | 'DOCUMENT_ENGINE'
  | 'APP_CRAFTER';

export interface EngineAttachmentSpec {
  readonly engineId: string;
  readonly crateName: string;
  readonly role: ArtcraftEngineRole;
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
  'quant-texture': {
    engineId: 'quant-texture',
    crateName: 'texturecraft-core',
    role: 'MATERIAL_3D',
    memoryLimitMb: 2048,
    requiresSharedArrayBuffer: true,
    webGpuPreferred: true,
  },
  'quant-material': {
    engineId: 'quant-material',
    crateName: 'materialcraft-core',
    role: 'MATERIAL_3D',
    memoryLimitMb: 1024,
    requiresSharedArrayBuffer: true,
    webGpuPreferred: true,
  },
  'quant-loop': {
    engineId: 'quant-loop',
    crateName: 'loopcraft-core',
    role: 'AUDIO_DSP',
    memoryLimitMb: 1024,
    requiresSharedArrayBuffer: true,
    webGpuPreferred: false,
  },
  'quant-craft': {
    engineId: 'quant-craft',
    crateName: 'craft-anything-core',
    role: 'APP_CRAFTER',
    memoryLimitMb: 1024,
    requiresSharedArrayBuffer: false,
    webGpuPreferred: false,
  },
  'quant-pdf': {
    engineId: 'quant-pdf',
    crateName: 'pdfcraft-core',
    role: 'DOCUMENT_ENGINE',
    memoryLimitMb: 768,
    requiresSharedArrayBuffer: false,
    webGpuPreferred: false,
  },
  'quant-word': {
    engineId: 'quant-word',
    crateName: 'wordcraft-core',
    role: 'DOCUMENT_ENGINE',
    memoryLimitMb: 512,
    requiresSharedArrayBuffer: false,
    webGpuPreferred: false,
  },
  'quant-sheets': {
    engineId: 'quant-sheets',
    crateName: 'gridcraft-core',
    role: 'DOCUMENT_ENGINE',
    memoryLimitMb: 512,
    requiresSharedArrayBuffer: false,
    webGpuPreferred: false,
  },
  'quant-slides': {
    engineId: 'quant-slides',
    crateName: 'deckcraft-core',
    role: 'DOCUMENT_ENGINE',
    memoryLimitMb: 768,
    requiresSharedArrayBuffer: false,
    webGpuPreferred: true,
  },
});

export class ArtcraftBridge {
  private readonly workers = new Map<string, Worker>();
  private readonly initialized = new Set<string>();
  private readonly pendingErrors = new Map<string, Set<(reason: string) => void>>();
  private requestSequence = 0;

  private failPending(engineId: string, reason: string): void {
    const callbacks = this.pendingErrors.get(engineId);
    if (!callbacks) return;
    this.pendingErrors.delete(engineId);
    for (const cb of callbacks) {
      cb(reason);
    }
  }

  private evictWorker(engineId: string, reason: string): void {
    this.failPending(engineId, reason);
    const worker = this.workers.get(engineId);
    if (worker) {
      try {
        worker.terminate();
      } catch {
        // Ignore termination failure on already-closed workers.
      }
      this.workers.delete(engineId);
    }
    this.initialized.delete(engineId);
  }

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
      worker.onerror = (event: ErrorEvent) => {
        const message =
          event.message || `Worker runtime error for ${engineId} at ${workerUrl}`;
        console.warn(`[ArtcraftBridge] Worker error for ${engineId}:`, message);
        this.evictWorker(engineId, message);
      };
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
        command,
        status: 'UNAVAILABLE',
        error: `Engine ${engineId} is unavailable: WASM worker not found at /engines/creative/3.0.0/${engineId}.worker.js`,
        renderTimeMs: 0,
      };
    }

    const requestId = `${engineId}:${command}:${++this.requestSequence}`;
    const startTime = performance.now();

    return new Promise((resolve) => {
      let settled = false;
      let timer: ReturnType<typeof setTimeout> | null = null;

      let listeners = this.pendingErrors.get(engineId);
      if (!listeners) {
        listeners = new Set();
        this.pendingErrors.set(engineId, listeners);
      }

      const cleanup = () => {
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
        worker.removeEventListener('message', onMessage);
        worker.removeEventListener('messageerror', onMessageError);
        listeners?.delete(onWorkerFail);
      };

      const finish = (response: ArtcraftWorkerResponse) => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(response);
      };

      const onWorkerFail = (reason: string) => {
        finish({
          engineId,
          requestId,
          command,
          status: 'ERROR',
          error: reason,
          renderTimeMs: Math.max(0, performance.now() - startTime),
        });
      };

      const onMessageError = () => {
        onWorkerFail(`Failed to deserialize response from worker ${engineId}`);
      };

      const onMessage = (event: MessageEvent<ArtcraftWorkerResponse>) => {
        const data = event.data;
        if (!data || typeof data !== 'object') return;
        if (data.requestId !== undefined) {
          if (data.requestId !== requestId) return;
        } else {
          if (data.engineId && data.engineId !== engineId) return;
          if (data.command && data.command !== command) return;
        }

        const status =
          data.status === 'OK' || data.status === 'ERROR' || data.status === 'UNAVAILABLE'
            ? data.status
            : 'ERROR';
        const measured = performance.now() - startTime;
        finish({
          ...data,
          engineId,
          command: data.command ?? command,
          requestId: data.requestId ?? requestId,
          status,
          renderTimeMs:
            typeof data.renderTimeMs === 'number' && Number.isFinite(data.renderTimeMs) && data.renderTimeMs >= 0
              ? Math.max(data.renderTimeMs, measured)
              : Math.max(0, measured),
        });
      };

      listeners.add(onWorkerFail);
      worker.addEventListener('message', onMessage);
      worker.addEventListener('messageerror', onMessageError);
      timer = setTimeout(() => {
        onWorkerFail(`Timed out waiting for ${engineId} command "${command}"`);
      }, 10_000);

      try {
        const msg: ArtcraftWorkerMessage = {
          engineId,
          command,
          payload,
          sharedBuffer,
          requestId,
        };
        worker.postMessage(msg);
      } catch (err) {
        onWorkerFail(err instanceof Error ? err.message : String(err));
      }
    });
  }

  public terminateEngine(engineId: string): void {
    this.evictWorker(engineId, `Engine ${engineId} terminated before command completed`);
  }

  public terminateAll(): void {
    for (const id of Array.from(this.workers.keys())) {
      this.evictWorker(id, `Engine ${id} terminated before command completed`);
    }
    this.workers.clear();
    this.initialized.clear();
    this.pendingErrors.clear();
  }
}

export const artcraftBridge = new ArtcraftBridge();
