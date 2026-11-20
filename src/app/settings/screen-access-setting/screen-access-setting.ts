import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { forkJoin, map } from 'rxjs';
import { Title2 } from '../../Utils/component/title2/title2';
import { environment } from '../../Utils/enviroments/environment';
import { Authentication } from '../../Utils/services/authentication';
import { RoleScreenAccess, ScreenAccess, ScreenFeature, ScreenFeatureGroup } from '../../Utils/services/screen-access';

interface RoleRow { uid: string; name: string; code?: string; }
type SaveState = 'idle' | 'saving' | 'saved' | 'error';

/**
 * Settings > Muonekano: pick a role, then switch each menu, tab and button
 * on or off for it. Every click saves at once (and is undone if saving
 * fails). Screen only - the backend's permissions stay the real boundary.
 */
@Component({
  selector: 'app-screen-access-setting',
  imports: [Title2, TranslatePipe],
  templateUrl: './screen-access-setting.html',
  styleUrl: './screen-access-setting.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScreenAccessSetting {
  private http = inject(HttpClient);
  private access = inject(ScreenAccess);
  private auth = inject(Authentication);
  private translate = inject(TranslateService);

  readonly groups = signal<ScreenFeatureGroup[]>([]);
  readonly roles = signal<RoleRow[]>([]);
  readonly byRole = signal<Record<string, RoleScreenAccess>>({});
  readonly loading = signal(true);
  readonly loadError = signal(false);
  readonly roleUid = signal('');
  readonly state = signal<SaveState>('idle');
  readonly lang = signal(this.translate.getCurrentLang() || 'sw');

  readonly role = computed(() => this.roles().find(r => r.uid === this.roleUid()) ?? null);
  readonly hidden = computed(() => new Set(this.byRole()[this.roleUid()]?.hiddenFeatures ?? []));
  private savedTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.translate.onLangChange.pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe(e => this.lang.set(e.lang));
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.loadError.set(false);
    forkJoin({
      groups: this.access.catalog(),
      access: this.access.list(),
      roles: this.http.get<any>(`${environment.baseApiUrl}/role/findRoles`).pipe(map(r => (r?.data ?? []) as RoleRow[])),
    }).subscribe({
      next: ({ groups, access, roles }) => {
        // ROOT always sees everything - nothing to switch for it.
        const list = roles.filter(r => (r.code || r.name) !== 'ROOT');
        this.groups.set(groups);
        this.roles.set(list);
        this.byRole.set(Object.fromEntries(access.map(a => [a.roleUid, a])));
        if (!this.roleUid() && list.length) this.roleUid.set(list[0].uid);
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set(true);
        this.loading.set(false);
      },
    });
  }

  label(x: { labelEn: string; labelSw: string }): string {
    return this.lang() === 'en' ? x.labelEn : x.labelSw;
  }

  hiddenCount(uid: string): number {
    return this.byRole()[uid]?.hiddenFeatures?.length ?? 0;
  }

  visible(f: ScreenFeature): boolean {
    return !this.hidden().has(f.key);
  }

  groupVisible(g: ScreenFeatureGroup): number {
    const h = this.hidden();
    return g.items.filter(i => !h.has(i.key)).length;
  }

  toggle(f: ScreenFeature): void {
    const next = new Set(this.hidden());
    if (next.has(f.key)) next.delete(f.key);
    else next.add(f.key);
    this.save(next);
  }

  setGroup(g: ScreenFeatureGroup, show: boolean): void {
    const next = new Set(this.hidden());
    for (const i of g.items) {
      if (show) next.delete(i.key);
      else next.add(i.key);
    }
    this.save(next);
  }

  private save(hidden: Set<string>): void {
    const uid = this.roleUid();
    if (!uid) return;
    const before = this.byRole()[uid];
    const keys = [...hidden];
    // Show it at once; undo if saving fails.
    this.byRole.update(m => ({ ...m, [uid]: { ...(before ?? {}), roleUid: uid, hiddenFeatures: keys } }));
    this.state.set('saving');
    clearTimeout(this.savedTimer);
    this.access.save(uid, keys).subscribe({
      next: saved => {
        if (saved) this.byRole.update(m => ({ ...m, [uid]: saved }));
        this.state.set('saved');
        this.savedTimer = setTimeout(() => this.state.set('idle'), 1800);
        const mine = this.role();
        if (mine && this.auth.hasRole(mine.name)) this.access.refresh();
      },
      error: () => {
        this.byRole.update(m => {
          const copy = { ...m };
          if (before) copy[uid] = before;
          else delete copy[uid];
          return copy;
        });
        this.state.set('error');
      },
    });
  }
}
