/**
 * QuantCooks Web Platform Adapter & Creative Suite Bridge
 *
 * Connects QuantCooks timeline events directly to:
 * 1. QuantStudio Local/Cloud API (`cooks.quantrinity.in` / port 4260)
 * 2. QuantCooks Rust/WASM Engines (Photo, Light, Vector, Film, Motion, Sound, Design, Layout, CAD, Animate, Texture, Material, Loop, Builder, PDF, Word, Sheets, Slides)
 * 3. Strict LGPL-Only Export Engine (AV1, VP9, OpenH264, Opus, FLAC)
 * 4. QuantPay UsageGate Credit Estimator
 */

import type { TimelineProject, CreativeEngineDescriptor } from '../../types/index';

export const DEFAULT_QUANT_STUDIO_BACKEND_PORT = 4260;
export const DEFAULT_QUANT_STUDIO_BASE_URL = `http://localhost:${DEFAULT_QUANT_STUDIO_BACKEND_PORT}`;

export interface QuantStudioClientConfig {
  baseUrl?: string;
  actorId?: string;
}

export class QuantStudioClient {
  private readonly baseUrl: string;
  private readonly actorId: string;

  constructor(config: QuantStudioClientConfig = {}) {
    const windowUrl =
      typeof window !== 'undefined'
        ? (window as unknown as { __QUANT_STUDIO_URL__?: string }).__QUANT_STUDIO_URL__
        : undefined;
    const rawUrl = config.baseUrl ?? windowUrl ?? DEFAULT_QUANT_STUDIO_BASE_URL;
    this.baseUrl = rawUrl.replace(/\/+$/, '');
    this.actorId = config.actorId ?? 'studio-creator';
  }

  public getBaseUrl(): string {
    return this.baseUrl;
  }

  public getActorId(): string {
    return this.actorId;
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const headers = {
      'content-type': 'application/json',
      'x-quant-user-id': this.actorId,
      ...(options.headers || {}),
    };

    const res = await fetch(url, { ...options, headers });
    const json = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(
        (json as { error?: { message?: string } })?.error?.message ??
          `HTTP ${res.status} ${res.statusText}`,
      );
    }

    return json as T;
  }

  public async listEngines(): Promise<readonly CreativeEngineDescriptor[]> {
    const resp = await this.request<{ engines: readonly CreativeEngineDescriptor[] }>('/v1/engines');
    return resp.engines;
  }

  public async getEngineLaunchPlan(engineId: string): Promise<Record<string, unknown>> {
    return this.request<Record<string, unknown>>(`/v1/engines/${encodeURIComponent(engineId)}/launch-plan`);
  }

  public async createTimeline(input: {
    title: string;
    fps?: number;
    width?: number;
    height?: number;
  }): Promise<{ timeline: TimelineProject }> {
    return this.request<{ timeline: TimelineProject }>('/v1/timelines', {
      method: 'POST',
      body: JSON.stringify({ ...input, ownerId: this.actorId }),
    });
  }

  public async insertClip(
    timelineId: string,
    input: {
      trackType?: 'VIDEO' | 'AUDIO' | 'MOTION' | 'CAPTION';
      trackId?: string;
      assetId: string;
      name?: string;
      startFrame?: number;
      durationFrames?: number;
      captionText?: string;
    },
  ): Promise<{ clip: unknown }> {
    return this.request<{ clip: unknown }>(`/v1/timelines/${encodeURIComponent(timelineId)}/clips`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  public async planExport(
    timelineId: string,
    input: {
      videoCodec?: 'vp9' | 'av1' | 'svt-av1' | 'openh264';
      audioCodec?: 'opus' | 'aac-fdk-free' | 'flac';
      target?: 'LOCAL_WASM' | 'CLOUD_PRO';
      width?: number;
      height?: number;
      fps?: number;
    },
  ): Promise<Record<string, unknown>> {
    return this.request<Record<string, unknown>>(
      `/v1/timelines/${encodeURIComponent(timelineId)}/export-plan`,
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
    );
  }
}

export const quantStudioClient = new QuantStudioClient();
