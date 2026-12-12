import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { PublicApi, ReceiptView, errorCode } from '../public-api';
import { socialLabel, socialLink, telLink, whatsappLink } from '../../Utils/services/office-links';

/**
 * /risiti/:billUid - the QR printed on a paid bill's receipt (owner,
 * 2026-12-12): the bill (services, stylists, totals, how it was paid) and the
 * office's details, with a link to the office page. No login.
 */
@Component({
  selector: 'app-receipt-page',
  imports: [DatePipe, DecimalPipe, TranslatePipe, MatIconModule],
  templateUrl: './receipt-page.html',
  styleUrls: ['../public-page.css', '../services-menu/services-menu.css', './receipt-page.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReceiptPage implements OnInit {
  private api = inject(PublicApi);
  private route = inject(ActivatedRoute);
  private translate = inject(TranslateService);

  uid = '';
  r = signal<ReceiptView | null>(null);
  loading = signal(true);
  error = signal('');

  place = computed(() => [this.r()?.office?.address, this.r()?.office?.region].filter((x) => !!x).join(', '));
  socials = computed(() => {
    const o = this.r()?.office;
    if (!o) return [];
    return (['instagram', 'tiktok', 'facebook'] as const)
      .filter((k) => !!o[k])
      .map((k) => ({ kind: k, href: socialLink(k, o[k]), label: socialLabel(o[k]) }));
  });

  ngOnInit(): void {
    this.uid = this.route.snapshot.paramMap.get('billUid') ?? '';
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.receipt(this.uid).subscribe({
      next: (r) => {
        this.r.set(r);
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(errorCode(e));
        this.loading.set(false);
      },
    });
  }

  /** CASH / M_PESA ... as people say it. */
  method(m: string | null): string {
    if (!m) return '';
    const key = 'RECEIPT_PAGE.M_' + m.toUpperCase().replace(/[^A-Z]/g, '_');
    const t = this.translate.instant(key);
    return t && t !== key ? t : m.replace(/_/g, ' ');
  }

  whatsapp(): string {
    const o = this.r()?.office;
    return o ? whatsappLink(o.whatsapp || o.phone, this.translate.instant('RECEIPT_PAGE.WA_TEXT', { code: this.r()?.code ?? '' })) : '';
  }

  tel(): string {
    return telLink(this.r()?.office?.phone);
  }
}
