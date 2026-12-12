import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { DoorInfo, PublicApi, StaffBadge, errorCode, photoUrl } from '../public-api';
import { socialLabel, socialLink, telLink, whatsappLink } from '../../Utils/services/office-links';

/**
 * /huduma/:token - the OFFICE QR a branch prints (POS Setting > QR ya Ofisi,
 * owner 2026-12-12: one QR for the office). Anyone scans it with a plain phone
 * (no app, no login) and sees the office - name, where it is, phone, hours,
 * WhatsApp and social pages - its services with prices and time, its stylists
 * with photo and stars, and their latest work.
 */
@Component({
  selector: 'app-services-menu',
  imports: [FormsModule, DecimalPipe, TranslatePipe, RouterLink, MatIconModule],
  templateUrl: './services-menu.html',
  styleUrls: ['../public-page.css', './services-menu.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServicesMenu implements OnInit {
  private api = inject(PublicApi);
  private route = inject(ActivatedRoute);
  private translate = inject(TranslateService);

  token = '';
  door = signal<DoorInfo | null>(null);
  loading = signal(true);
  loadError = signal('');
  badges = signal<Record<string, StaffBadge>>({});
  search = signal('');

  services = computed(() => {
    const list = this.door()?.services ?? [];
    const q = this.search().trim().toLowerCase();
    return q ? list.filter((s) => `${s.name} ${s.description ?? ''}`.toLowerCase().includes(q)) : list;
  });

  office = computed(() => this.door()?.office ?? null);
  photos = computed(() => this.door()?.photos ?? []);
  place = computed(() => [this.office()?.address, this.office()?.region].filter((x) => !!x).join(', '));
  socials = computed(() => {
    const o = this.office();
    if (!o) return [];
    return (['instagram', 'tiktok', 'facebook'] as const)
      .filter((k) => !!o[k])
      .map((k) => ({ kind: k, href: socialLink(k, o[k]), label: socialLabel(o[k]) }));
  });

  ngOnInit(): void {
    this.token = this.route.snapshot.paramMap.get('token') ?? '';
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.loadError.set('');
    this.api.door(this.token).subscribe({
      next: (d) => {
        this.door.set(d);
        this.loading.set(false);
        if (d.staff?.length) {
          this.api.staffBadges(this.token).subscribe({ next: (b) => this.badges.set(b ?? {}), error: () => {} });
        }
      },
      error: (e) => {
        this.loadError.set(errorCode(e));
        this.loading.set(false);
      },
    });
  }

  badgePhoto(uid: string): string {
    return photoUrl(this.badges()[uid]?.photo);
  }

  photo(url: string): string {
    return photoUrl(url);
  }

  whatsapp(): string {
    const o = this.office();
    return o ? whatsappLink(o.whatsapp || o.phone, this.translate.instant('OFFICE_PAGE.WA_TEXT', { name: o.name })) : '';
  }

  tel(): string {
    return telLink(this.office()?.phone);
  }
}
