import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ComfirmDialogComponent } from '../../Utils/component/comfirm-dialog/comfirm-dialog';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { QueueLoyaltyService, QueueSettingsView } from '../queue-loyalty-service';
import { printDoorCard, servicesLink } from '../../Utils/services/print-door-card';
import { qrDataUrl } from '../../Utils/services/qr';
import { AlertService } from '../../Utils/services/alert';

/**
 * POS Setting > QR ya Ofisi (owner 2026-12-12, was QR ya Huduma): the office's
 * one QR to print. A guest scans it and sees the office - name, place, phone,
 * hours, WhatsApp, social pages - its services, prices, stylists and their
 * work (/huduma/TOKEN). The CEO writes the office's details here.
 * "QR mpya" makes a new branch token: the old printed card stops working.
 */
@Component({
  selector: 'app-services-qr-setting',
  imports: [MatIconModule, TranslatePipe, FormsModule],
  templateUrl: './services-qr-setting.html',
  styleUrls: ['../queue-card-setting/queue-card-setting.css', './services-qr-setting.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServicesQrSetting implements OnInit {
  private api = inject(QueueLoyaltyService);
  private translate = inject(TranslateService);
  private alert = inject(AlertService);
  private dialog = inject(MatDialog);

  settings = signal<QueueSettingsView | null>(null);
  qr = signal('');
  link = signal('');
  loadFailed = signal(false);
  saving = signal(false);
  savingOffice = signal(false);
  form = { about: '', hours: '', whatsapp: '', instagram: '', tiktok: '', facebook: '' };

  ngOnInit(): void {
    this.api.settings().subscribe({
      next: (r) => this.show(r.data),
      error: () => this.loadFailed.set(true),
    });
  }

  private show(s: QueueSettingsView | null): void {
    this.settings.set(s);
    if (!s) {
      this.loadFailed.set(true);
      return;
    }
    const o = s.office ?? {};
    this.form = {
      about: o.about ?? '', hours: o.hours ?? '', whatsapp: o.whatsapp ?? '',
      instagram: o.instagram ?? '', tiktok: o.tiktok ?? '', facebook: o.facebook ?? '',
    };
    const l = servicesLink(s.token);
    this.link.set(l);
    qrDataUrl(l, 480).then((u) => this.qr.set(u)).catch(() => this.qr.set(''));
  }

  newCard(): void {
    this.dialog
      .open(ComfirmDialogComponent, {
        width: '440px',
        maxWidth: '95vw',
        data: {
          title: this.translate.instant('SERVICES_QR.NEW_TITLE'),
          message: this.translate.instant('SERVICES_QR.NEW_CONFIRM'),
          confirmLabel: this.translate.instant('SERVICES_QR.NEW'),
        },
      })
      .afterClosed()
      .subscribe((ok) => {
        if (!ok) {
          return;
        }
        this.saving.set(true);
        this.api.saveSettings({ newCard: true }).subscribe({
          next: (r) => {
            this.saving.set(false);
            this.show(r.data);
            this.alert.show('success', this.translate.instant('SERVICES_QR.NEW_DONE'));
          },
          error: () => this.saving.set(false),
        });
      });
  }

  place(s: QueueSettingsView): string {
    return [s.office?.address, s.office?.region].filter((x) => !!x).join(', ');
  }

  saveOffice(): void {
    const f = this.form;
    const t = (v: string) => (v ?? '').trim();
    this.savingOffice.set(true);
    this.api
      .saveOffice({ about: t(f.about), hours: t(f.hours), whatsapp: t(f.whatsapp), instagram: t(f.instagram), tiktok: t(f.tiktok), facebook: t(f.facebook) })
      .subscribe({
        next: (r) => {
          this.savingOffice.set(false);
          this.show(r.data);
          this.alert.show('success', this.translate.instant('SERVICES_QR.OFFICE_SAVED'));
        },
        error: () => this.savingOffice.set(false),
      });
  }

  print(): void {
    const s = this.settings();
    if (!s) {
      return;
    }
    printDoorCard({
      token: s.token,
      branchName: s.office?.name || s.branchName,
      link: this.link(),
      heading: this.translate.instant('SERVICES_QR.PRINT_HEADING'),
      hint: this.translate.instant('SERVICES_QR.PRINT_HINT'),
    });
  }

  copy(): void {
    navigator.clipboard?.writeText(this.link()).then(
      () => this.alert.show('success', this.translate.instant('SERVICES_QR.COPIED')),
      () => {},
    );
  }
}
