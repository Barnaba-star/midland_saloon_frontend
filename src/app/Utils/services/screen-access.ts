import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';
import { Observable, catchError, map, of, shareReplay } from 'rxjs';
import { environment } from '../enviroments/environment';

/** One switch in Settings > Muonekano (from the backend's seed/ScreenFeatures.json). */
export interface ScreenFeature { key: string; labelEn: string; labelSw: string; }
export interface ScreenFeatureGroup { id: string; labelEn: string; labelSw: string; items: ScreenFeature[]; }
export interface RoleScreenAccess { roleUid: string; hiddenFeatures: string[]; updatedAt?: string; updatedBy?: string; }

const NOTHING: ReadonlySet<string> = new Set<string>();

/**
 * What the signed-in user may see on screen (Settings > Muonekano).
 * Everything is visible unless their roles hide it; ROOT sees everything.
 * Only the screen: the backend's permissions stay the real boundary, so on
 * any load error everything is shown.
 */
@Injectable({ providedIn: 'root' })
export class ScreenAccess {
  private http = inject(HttpClient);
  private cookies = inject(CookieService);
  private base = `${environment.baseApiUrl}/screenAccess`;

  /** Feature keys hidden for the signed-in user. */
  readonly hidden = signal<ReadonlySet<string>>(NOTHING);
  private loaded$?: Observable<ReadonlySet<string>>;
  private loadedFor: string | null = null;

  /** True when this key is visible (no key = always visible). */
  see(key: string | null | undefined): boolean {
    return !key || !this.hidden().has(key);
  }

  private token(): string {
    return (this.cookies.get('jwt_token') || '').replace(/^"(.*)"$/, '$1');
  }

  /** The signed-in user's hidden keys, fetched once per sign-in (route guards wait on it). */
  ensure(): Observable<ReadonlySet<string>> {
    const token = this.token();
    if (!token) {
      this.loadedFor = null;
      this.loaded$ = undefined;
      this.hidden.set(NOTHING);
      return of(NOTHING);
    }
    if (this.loaded$ && this.loadedFor === token) return this.loaded$;
    this.loadedFor = token;
    this.loaded$ = this.http.get<any>(`${this.base}/mine`).pipe(
      map(res => new Set<string>(res?.data?.hiddenFeatures ?? []) as ReadonlySet<string>),
      catchError(() => of(NOTHING)),
      map(set => {
        if (this.loadedFor === token) this.hidden.set(set);
        return set;
      }),
      shareReplay(1)
    );
    return this.loaded$;
  }

  /** After saving the signed-in user's own role: the screen follows at once. */
  refresh(): void {
    this.loaded$ = undefined;
    this.loadedFor = null;
    this.ensure().subscribe();
  }

  /** On sign-out. */
  clear(): void {
    this.loaded$ = undefined;
    this.loadedFor = null;
    this.hidden.set(NOTHING);
  }

  // Settings > Muonekano
  catalog(): Observable<ScreenFeatureGroup[]> {
    return this.http.get<any>(`${this.base}/catalog`).pipe(map(r => r?.data ?? []));
  }
  list(): Observable<RoleScreenAccess[]> {
    return this.http.get<any>(`${this.base}/list`).pipe(map(r => r?.data ?? []));
  }
  save(roleUid: string, hiddenFeatures: string[]): Observable<RoleScreenAccess> {
    return this.http.put<any>(`${this.base}/role/${encodeURIComponent(roleUid)}`, { hiddenFeatures }).pipe(map(r => r?.data));
  }
}
