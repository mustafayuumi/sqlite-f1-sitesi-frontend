import { Injectable } from '@angular/core';
import {
  ApiResponse,
  Driver,
  DriverCareerStats,
  DriverProfileResponse,
  GrandPrix,
  Session,
  SessionResult,
  Team,
  TeamChampionships,
  SeasonComment,
  CreateSeasonCommentPayload,
} from '../models/f1.models';
import { SEASON } from '../utils/formatters';

export interface ApiError extends Error {
  status?: number;
}

@Injectable({ providedIn: 'root' })
export class F1ApiService {
  private readonly apiBases = [
    'http://localhost:5000/api/v1',
    'http://127.0.0.1:5000/api/v1',
  ];
  private activeApiBase = this.apiBases[0];
  private readonly cache = new Map<string, Promise<unknown>>();

  private async fetchWithFallback(path: string, init?: RequestInit): Promise<Response> {
    const candidates = [
      this.activeApiBase,
      ...this.apiBases.filter((base) => base !== this.activeApiBase),
    ];

    for (const base of candidates) {
      try {
        const response = await fetch(`${base}${path}`, {
          ...init,
          headers: {
            Accept: 'application/json',
            ...(init?.headers ?? {}),
          },
        });
        this.activeApiBase = base;
        return response;
      } catch {
        // Try next local host alias (localhost vs 127.0.0.1)
      }
    }

    throw new Error(
      `API'ye bağlanılamadı (${this.apiBases.join(' veya ')}). Backend'in 5000 portunda çalıştığını ve CORS ayarlarını kontrol edin.`,
    );
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await this.fetchWithFallback(path, init);

    let payload: ApiResponse<T>;
    try {
      payload = await response.json();
    } catch {
      throw new Error(`API geçerli JSON yanıtı vermedi (HTTP ${response.status}).`);
    }

    if (!response.ok) {
      const error = new Error(
        payload?.error?.message || `İstek başarısız oldu (HTTP ${response.status}).`,
      ) as ApiError;
      error.status = response.status;
      throw error;
    }

    if (
      !payload ||
      payload.data === null ||
      (!Array.isArray(payload.data) && typeof payload.data !== 'object')
    ) {
      throw new Error('API yanıtında beklenen data alanı bulunamadı.');
    }

    return payload.data;
  }

  private requestCached<T>(path: string): Promise<T> {
    if (!this.cache.has(path)) {
      const promise = this.request<T>(path).catch((error) => {
        this.cache.delete(path);
        throw error;
      });
      this.cache.set(path, promise);
    }
    return this.cache.get(path) as Promise<T>;
  }

  getGrandPrixList(): Promise<GrandPrix[]> {
    return this.requestCached<GrandPrix[]>(`/seasons/${SEASON}/grand-prix`);
  }

  getSessions(grandPrixId: string): Promise<Session[]> {
    return this.requestCached<Session[]>(
      `/grand-prix/${encodeURIComponent(grandPrixId)}/sessions`,
    );
  }

  getSessionResults(sessionId: string): Promise<SessionResult[]> {
    return this.requestCached<SessionResult[]>(
      `/sessions/${encodeURIComponent(sessionId)}/results`,
    );
  }

  getDrivers(): Promise<Driver[]> {
    return this.requestCached<Driver[]>('/drivers');
  }

  getDriverProfile(driverId: string): Promise<DriverProfileResponse> {
    return this.requestCached<DriverProfileResponse>(
      `/drivers/${encodeURIComponent(driverId)}`,
    );
  }

  getDriverCareerStats(driverId: string): Promise<DriverCareerStats | null> {
    return this.requestCached<DriverCareerStats>(
      `/drivers/${encodeURIComponent(driverId)}/career-stats`,
    ).catch(() => null);
  }

  getTeams(): Promise<Team[]> {
    return this.requestCached<Team[]>('/teams');
  }

  getTeam(teamId: string): Promise<Team> {
    return this.requestCached<Team>(`/teams/${encodeURIComponent(teamId)}`);
  }

  getTeamChampionships(teamId: string): Promise<TeamChampionships | null> {
    return this.requestCached<TeamChampionships>(
      `/teams/${encodeURIComponent(teamId)}/championships`,
    ).catch(() => null);
  }

  getComments(): Promise<SeasonComment[]> {
    return this.request<SeasonComment[]>('/comments');
  }

  createComment(payload: CreateSeasonCommentPayload): Promise<SeasonComment> {
    return this.request<SeasonComment>('/comments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  }

  async mapWithConcurrency<T, R>(
    items: T[],
    limit: number,
    worker: (item: T, index: number) => Promise<R>,
  ): Promise<R[]> {
    const results = new Array<R>(items.length);
    let index = 0;

    const run = async () => {
      while (index < items.length) {
        const current = index++;
        results[current] = await worker(items[current], current);
      }
    };

    await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
    return results;
  }
}
