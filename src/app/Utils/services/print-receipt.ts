import { qrDataUrl } from './qr';
import type { ReceiptView } from '../../public/public-api';

/** The page the receipt's QR opens: this bill + the office (owner, 2026-12-12). */
export function receiptLink(billUid: string): string {
  return `${location.origin}/risiti/${billUid}`;
}

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const money = (n: number) => 'TZS ' + Math.round(Number(n) || 0).toLocaleString('en-US');

export interface ReceiptLabels {
  receipt: string; bill: string; date: string; method: string; customer: string;
  total: string; discount: string; paid: string; thanks: string; scan: string; by: string;
}

/**
 * Prints a paid bill's receipt (58/80 mm thermal paper or A4 - it is narrow
 * and centred) through a hidden iframe: the office's name, place and phone,
 * the services with stylist and price, totals, how it was paid, and a QR of
 * /risiti/BILL_UID. `methodName` turns "mpesa" into "M-Pesa".
 */
export async function printReceipt(r: ReceiptView, billUid: string, t: ReceiptLabels, methodName: (m: string | null) => string): Promise<void> {
  const link = receiptLink(billUid);
  const qr = await qrDataUrl(link, 600);
  const o = r.office;
  const when = r.paidAt || r.date;
  const d = when ? new Date(when) : null;
  const date = d && !isNaN(d.getTime())
    ? `${d.toLocaleDateString('en-GB')} ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`
    : '';
  const place = [o.address, o.region].filter((x) => !!x).join(', ');
  const lines = r.lines
    .map((l) => `<tr><td>${esc(l.service)}${l.staff ? `<br><small>${esc(t.by.replace('{{name}}', l.staff))}</small>` : ''}</td><td class="n">${money(l.price)}</td></tr>`)
    .join('');
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(t.receipt)} ${esc(r.code)}</title>
<style>
  @page { size: 80mm auto; margin: 3mm; }
  * { box-sizing: border-box; }
  body { margin: 0 auto; width: 72mm; max-width: 100%; font-family: Arial, Helvetica, sans-serif; font-size: 11pt; color: #000; }
  .c { text-align: center; }
  h1 { margin: 0; font-size: 15pt; text-transform: uppercase; }
  .o p { margin: 1mm 0; font-size: 9.5pt; }
  hr { border: 0; border-top: 1px dashed #000; margin: 2.5mm 0; }
  .meta { width: 100%; font-size: 9.5pt; }
  .meta td:last-child { text-align: right; font-weight: bold; }
  table.l { width: 100%; border-collapse: collapse; font-size: 10pt; }
  table.l td { padding: 1.2mm 0; vertical-align: top; }
  table.l small { font-size: 8.5pt; color: #333; }
  .n { text-align: right; white-space: nowrap; padding-left: 2mm; }
  .tot td { font-size: 10pt; }
  .grand td { font-size: 12.5pt; font-weight: bold; border-top: 1px solid #000; padding-top: 1.5mm; }
  .qr { width: 34mm; height: 34mm; display: block; margin: 2mm auto 1mm; }
  .s { font-size: 8.5pt; }
</style></head><body>
  <div class="c o">
    <h1>${esc(o.name)}</h1>
    ${place ? `<p>${esc(place)}</p>` : ''}
    ${o.phone ? `<p>Simu: ${esc(o.phone)}</p>` : ''}
    ${o.whatsapp && o.whatsapp !== o.phone ? `<p>WhatsApp: ${esc(o.whatsapp)}</p>` : ''}
  </div>
  <hr>
  <div class="c"><b>${esc(t.receipt)}</b></div>
  <table class="meta">
    <tr><td>${esc(t.bill)}</td><td>${esc(r.code)}</td></tr>
    ${date ? `<tr><td>${esc(t.date)}</td><td>${esc(date)}</td></tr>` : ''}
    ${r.method ? `<tr><td>${esc(t.method)}</td><td>${esc(methodName(r.method))}</td></tr>` : ''}
    ${r.customer ? `<tr><td>${esc(t.customer)}</td><td>${esc(r.customer)}</td></tr>` : ''}
  </table>
  <hr>
  <table class="l">${lines}
    <tr class="tot"><td>${esc(t.total)}</td><td class="n">${money(r.bill)}</td></tr>
    ${r.discount > 0 ? `<tr class="tot"><td>${esc(t.discount)}</td><td class="n">- ${money(r.discount)}</td></tr>` : ''}
    <tr class="grand"><td>${esc(t.paid)}</td><td class="n">${money(r.paid)}</td></tr>
  </table>
  <hr>
  <img class="qr" src="${qr}" alt="QR">
  <p class="c s">${esc(t.scan)}</p>
  <p class="c"><b>${esc(t.thanks)}</b></p>
  <p class="c s">SalonixTz</p>
</body></html>`;

  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
  document.body.appendChild(frame);
  const doc = frame.contentWindow!.document;
  doc.open();
  doc.write(html);
  doc.close();
  await Promise.all(
    Array.from(doc.images).map((img) => (img.complete ? Promise.resolve() : new Promise<void>((done) => { img.onload = img.onerror = () => done(); }))),
  );
  frame.contentWindow!.focus();
  frame.contentWindow!.print();
  setTimeout(() => frame.remove(), 60_000);
}
