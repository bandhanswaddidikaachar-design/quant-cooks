/**
 * QuantCooks — Shared ArtCraft Browser Worker Runtime Core
 *
 * Implements the ArtcraftWorkerMessage -> ArtcraftWorkerResponse contract
 * honestly for browser module workers while native Rust/WASM crates are not
 * bundled in public static assets (wasmLoaded: false).
 */
export function registerArtcraftWorker({ engineId, crateName, role }) {
  self.addEventListener('message', (event) => {
    const startedAt =
      typeof performance !== 'undefined' ? performance.now() : Date.now();
    const message =
      event.data && typeof event.data === 'object' ? event.data : {};
    const command =
      typeof message.command === 'string' && message.command.length > 0
        ? message.command
        : 'ping';
    const requestId =
      typeof message.requestId === 'string' ? message.requestId : undefined;
    const payload =
      message.payload && typeof message.payload === 'object'
        ? message.payload
        : {};

    try {
      const targetEngine =
        typeof message.engineId === 'string' && message.engineId.length > 0
          ? message.engineId
          : engineId;

      if (targetEngine !== engineId) {
        const elapsed =
          (typeof performance !== 'undefined'
            ? performance.now()
            : Date.now()) - startedAt;
        self.postMessage({
          engineId,
          requestId,
          command,
          status: 'ERROR',
          error: `Engine mismatch: expected ${engineId}, received ${targetEngine}`,
          renderTimeMs: Math.max(0, elapsed),
        });
        return;
      }

      const elapsed =
        (typeof performance !== 'undefined' ? performance.now() : Date.now()) -
        startedAt;

      self.postMessage({
        engineId,
        requestId,
        command,
        status: 'OK',
        data: {
          ready: true,
          runtime: 'browser-worker',
          wasmLoaded: false,
          crateName,
          role,
          command,
          accepted: true,
          sharedBufferAttached: Boolean(message.sharedBuffer),
          payloadKeys: Object.keys(payload),
        },
        renderTimeMs: Math.max(0, elapsed),
      });
    } catch (err) {
      const elapsed =
        (typeof performance !== 'undefined' ? performance.now() : Date.now()) -
        startedAt;
      self.postMessage({
        engineId,
        requestId,
        command,
        status: 'ERROR',
        error: err instanceof Error ? err.message : String(err),
        renderTimeMs: Math.max(0, elapsed),
      });
    }
  });
}
