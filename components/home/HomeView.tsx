// Ana sayfa görünümü: veriler sunucuda hazırlanır (app/page.tsx), burada yalnızca çizilir
import Nav from '../Nav';
import Hero, { Strip } from './Hero';
import Families from './Families';
import Picker, { type PickerOption, type PickerProduct } from './Picker';
import ProductGrid, { type GridItem } from './ProductGrid';
import SavingsCalc, { type Preset } from './SavingsCalc';
import { CompareTable, FaqList, InstagramBox, OrderSection, PhotoBand, ShaftGuide, WhyElectric } from './Sections';
import type { PriceMap } from '@/lib/pricing';
import { IG_POSTS } from '@/lib/reviews';

export interface HomeData {
  options: PickerOption[];
  pickerProducts: Record<string, PickerProduct>;
  grid: GridItem[];
  prices: PriceMap;
  presets: Preset[];
  compare: string[][];
  shaft: [string, string, string, number][];
  faq: [string, string][];
}

export default function HomeView({ data }: { data: HomeData }) {
  return (
    <>
      <Nav />
      <Hero />
      <Strip />
      <Families />
      <Picker options={data.options} products={data.pickerProducts} />
      <PhotoBand
        img="photo-elite"
        alt="ePropulsion eLite motorlu kano"
        title={<>eLite: bataryası içinde,<br />tek elle takılır.</>}
        text="6,7 kg'lık motor, entegre 378 Wh batarya ve USB-C çıkışı. Kano, kayak, SUP ve şişme botlar için."
        href="/urun/elite"
        cta="eLite'ı incele"
      />
      <ProductGrid items={data.grid} prices={data.prices} />
      <PhotoBand
        img="photo-navy"
        alt="ePropulsion Navy Evo motorlu tekne"
        title={<>Yelkendeyken motor<br />bataryayı şarj eder.</>}
        text="Hidrojenerasyon: rüzgârla ilerlerken suyun çevirdiği pervane motoru jeneratöre çevirir. Spirit 2'de 3–16 knot arasında çalışır; 10 knot'ta yaklaşık 400 W, 16 knot'ta 1,8 kW'a kadar üretir. Spirit 1, Spirit 1.0 Evo, Navy Evo, X-Serisi ve Pod Drive 1.0 Evo'da da var."
      />
      <WhyElectric />
      <CompareTable rows={data.compare} />
      <SavingsCalc presets={data.presets} />
      <ShaftGuide items={data.shaft} />
      <OrderSection />
      <PhotoBand
        img="photo-x"
        alt="ePropulsion X-Serisi motorlu tekne"
        title="X-Serisi: 12, 20 ve 40 kW."
        text="96 V eSSA akıllı sistem mimarisi, entegre elektrikli dümen, power trim ve uygulamadan uzaktan takip. Teknene uygun gücü birlikte hesaplayalım."
        href="/urun/x12"
        cta="X-Serisi'ni incele"
      />
      <section className="band" style={{ paddingBottom: 0 }}>
        <div className="wrap"><InstagramBox posts={IG_POSTS} /></div>
      </section>
      <FaqList items={data.faq} />
    </>
  );
}
