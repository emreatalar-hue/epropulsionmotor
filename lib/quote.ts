import { PRODUCTS } from './products';

/** Teklif formundaki model listesi: motorlar (aksesuarlar hariç) */
export const QUOTE_MODELS: string[] = PRODUCTS.filter((p) => p.catKey !== 'aksesuar').map((p) => p.name);
