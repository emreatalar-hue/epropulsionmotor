import raw from '@/data/compare.json';
import { trDate } from '@/lib/blog';

interface Row { label: string; ep: string; comp: string; src: string }
interface Entry { cls: string; rows: Row[]; note?: string; none?: string }
const DATA = raw as unknown as Record<string, Entry> & { _meta: { checked: string } };

/**
 * Aynı güç sınıfındaki bir rakip modelle nesnel teknik karşılaştırma (rakip adı verilmez).
 * Ticari Reklam ve Haksız Ticari Uygulamalar Yönetmeliği m.8: yalnızca doğrulanabilir, üretici beyanı değerler; değerlendirme sıfatı yok.
 */
export default function Compare({ slug, name }: { slug: string; name: string }) {
  const e = slug === '_meta' ? undefined : DATA[slug];
  if (!e) return null;
  if (e.none) {
    return (
      <section className="band" id="karsilastirma">
        <div className="wrap">
          <h2>{name}: rakip karşılaştırması</h2>
          <p className="lead">Rakibi yok. {e.none}</p>
        </div>
      </section>
    );
  }
  if (!e.rows?.length) return null;
  return (
    <section className="band" id="karsilastirma">
      <div className="wrap">
        <h2>{name} ve aynı sınıftaki bir rakip model</h2>
        <p className="lead">{e.cls} bir rakip modelle, iki üreticinin de resmi olarak yayımladığı teknik verilere göre karşılaştırma.</p>
        <div className="scroll">
          <table className="cmp">
            <thead><tr><th scope="col">Özellik</th><th scope="col">ePropulsion {name}</th><th scope="col">Rakip model ({e.cls})</th></tr></thead>
            <tbody>
              {e.rows.map((r) => (
                <tr key={r.label}><th scope="row">{r.label}</th><td>{r.ep}</td><td>{r.comp}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="note">
          {e.note} Değerler üreticilerin kendi beyanlarıdır; ölçüm yöntemleri farklı olabilir, HP eşdeğerleri teorik değerlerdir. Rakip model verileri
          üreticinin {trDate(DATA._meta.checked)} itibarıyla resmi kataloğunda ve kılavuzlarında yayımladığı verilerdir ve üretici tarafından
          değiştirilebilir. Fiyat, hız ve menzil karşılaştırması yapılmamıştır.
        </p>
      </div>
    </section>
  );
}
