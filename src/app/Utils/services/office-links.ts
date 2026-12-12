/**
 * Links for the office's contacts (office QR + receipts, owner 2026-12-12):
 * WhatsApp, phone, and social pages written either as a handle or a full URL.
 */

/** Tanzanian numbers to the international form WhatsApp wants: 0712... -> 255712... */
export function tzDigits(phone?: string | null): string {
  let d = String(phone ?? '').replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('0') && d.length === 10) d = '255' + d.slice(1);
  else if (d.length === 9 && /^[67]/.test(d)) d = '255' + d;
  return d;
}

export function whatsappLink(phone?: string | null, text?: string): string {
  const d = tzDigits(phone);
  if (!d) return '';
  return `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export function telLink(phone?: string | null): string {
  const p = String(phone ?? '').replace(/[^\d+]/g, '');
  return p ? `tel:${p}` : '';
}

/** "@salon", "salon" or "https://instagram.com/salon" -> a full link. */
export function socialLink(kind: 'instagram' | 'tiktok' | 'facebook', value?: string | null): string {
  const v = String(value ?? '').trim();
  if (!v) return '';
  if (/^https?:\/\//i.test(v)) return v;
  if (/^(www\.)?(instagram|tiktok|facebook|fb)\.com\//i.test(v)) return `https://${v}`;
  const h = v.replace(/^@/, '');
  if (kind === 'instagram') return `https://instagram.com/${h}`;
  if (kind === 'tiktok') return `https://www.tiktok.com/@${h}`;
  return `https://facebook.com/${h}`;
}

/** The handle as people know it: "@salon" (a full URL is shown shortened). */
export function socialLabel(value?: string | null): string {
  const v = String(value ?? '').trim();
  if (!v) return '';
  if (/^https?:\/\//i.test(v) || /\.com\//i.test(v)) {
    const last = v.replace(/\/+$/, '').split('/').pop() ?? v;
    return last.startsWith('@') ? last : '@' + last;
  }
  return v.startsWith('@') ? v : '@' + v;
}
