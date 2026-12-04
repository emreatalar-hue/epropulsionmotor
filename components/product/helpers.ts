export { EMAIL, HOURS, KARGO, PHONE, PHONE_TEL, SERVIS, STORE_CO, WHATSAPP, productUrl, storeUrl, waProduct } from '@/lib/site';
import { formatDate } from '@/lib/pricing';

export function formatDateSafe(iso: string): string {
  return formatDate(iso);
}
