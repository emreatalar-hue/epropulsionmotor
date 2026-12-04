import DocPage from '@/components/DocPage';
import { NotFoundContent } from '@/components/legal';

export const metadata = { title: 'Sayfa bulunamadı' };

export default function NotFound() {
  return <DocPage><NotFoundContent /></DocPage>;
}
