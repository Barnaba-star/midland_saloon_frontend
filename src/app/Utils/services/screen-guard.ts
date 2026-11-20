import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { Observable, map } from 'rxjs';
import { Authentication } from './authentication';
import { ScreenAccess } from './screen-access';

/** Where this user starts: main office on the Dashboard, a branch on POS. */
export const screenLanding = (auth: Authentication): string =>
  ['ROOT', 'STAFF', 'DIRECTOR'].some(r => auth.hasRole(r)) ? '/dashboard' : '/pos';

/** Waits for the signed-in user's hidden list, so pages open already filtered. */
export const screenReady: CanActivateFn = () => inject(ScreenAccess).ensure().pipe(map(() => true));

/**
 * The route opens only when its key is visible (Settings > Muonekano);
 * otherwise back to `fallback` (default: the user's landing). Screen only -
 * the backend's permissions stay the real boundary.
 */
export const canSee = (key: string, fallback?: (auth: Authentication, access: ScreenAccess) => string): CanActivateFn =>
  (_route, state): Observable<boolean | UrlTree> => {
    const access = inject(ScreenAccess);
    const auth = inject(Authentication);
    const router = inject(Router);
    return access.ensure().pipe(map(hidden => {
      if (!hidden.has(key)) return true;
      const to = fallback ? fallback(auth, access) : screenLanding(auth);
      // Never bounce someone off their own landing (that would loop).
      if (state.url === to || state.url.startsWith(to + '?')) return true;
      return router.createUrlTree([to]);
    }));
  };

/**
 * For a whole area (POS, Settings, Admin): hidden means back to the landing,
 * except when the area IS the user's landing (a branch user's POS) - their
 * only home is never taken away.
 */
export const canSeeArea = (key: string): CanActivateFn =>
  (_route, state): Observable<boolean | UrlTree> => {
    const access = inject(ScreenAccess);
    const auth = inject(Authentication);
    const router = inject(Router);
    return access.ensure().pipe(map(hidden => {
      const to = screenLanding(auth);
      if (!hidden.has(key) || state.url === to || state.url.startsWith(to + '/') || state.url.startsWith(to + '?')) return true;
      return router.createUrlTree([to]);
    }));
  };
