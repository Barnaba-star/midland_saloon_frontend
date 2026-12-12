import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { environment } from '../../Utils/enviroments/environment';
import { AlertService } from '../../Utils/services/alert';

interface StaffCard { staffUid: string; name: string; token: string; branchName: string; }

/**
 * POS > Watumishi > Link ya kamisheni (owner 2026-11-14): a stylist's own
 * commission page (/kamisheni/TOKEN). No QR since 2026-12-12 (owner: one
 * office QR + the receipt QR only) - send the link by WhatsApp, copy it, or
 * make a new one (the old one stops working).
 */
@Component({
  selector: 'app-staff-card-dialog',
  imports: [MatIconModule, TranslatePipe],
  templateUrl: './staff-card-dialog.html',
  styleUrl: './staff-card-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StaffCardDialog {
  private http = inject(HttpClient);
  private ref = inject(MatDialogRef<StaffCardDialog>);
  private translate = inject(TranslateService);
  private alert = inject(AlertService);
  readonly data = inject<{ staffUid: string; name: string }>(MAT_DIALOG_DATA);

  card = signal<StaffCard | null>(null);
  link = signal('');
  busy = signal(false);
  confirmNew = signal(false);

  constructor() {
    this.load(false);
  }

  private load(newCard: boolean): void {
    this.busy.set(true);
    const url = `${environment.baseApiUrl}/saloon/staffCard/${encodeURIComponent(this.data.staffUid)}${newCard ? '/new' : ''}`;
    const req = newCard ? this.http.post<{ data: StaffCard }>(url, {}) : this.http.get<{ data: StaffCard }>(url);
    req.subscribe({
      next: (r) => {
        this.busy.set(false);
        this.confirmNew.set(false);
        this.card.set(r.data);
        const l = `${location.origin}/kamisheni/${r.data.token}`;
        this.link.set(l);
        if (newCard) this.alert.show('success', 'STAFF_CARD.NEW_DONE');
      },
      error: () => this.busy.set(false),
    });
  }

  newCard(): void {
    if (!this.confirmNew()) {
      this.confirmNew.set(true);
      return;
    }
    this.load(true);
  }

  copy(): void {
    navigator.clipboard?.writeText(this.link()).then(() => this.alert.show('success', 'SERVICES_QR.COPIED'), () => {});
  }

  /** WhatsApp with the link ready to send (the stylist's number is picked in WhatsApp). */
  whatsapp(): string {
    const text = `${this.translate.instant('STAFF_CARD.PAGE_TITLE')}: ${this.link()}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  close(): void {
    this.ref.close();
  }
}
