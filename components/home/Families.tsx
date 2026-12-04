import Image from 'next/image';
import Link from 'next/link';
import { BY_ID } from '@/lib/products';
import { productUrl } from '@/lib/site';

const FAM: [string, string, string][] = [
  ['elite', 'eLite', '500 W'],
  ['s1', 'Spirit 1.0 Plus', '1 kW'],
  ['s1n', 'Spirit 1', '1 kW · Yeni'],
  ['s2', 'Spirit 2', '2 kW'],
  ['n3', 'Navy 3.0', '3 kW'],
  ['x40', 'X-Serisi', '12 · 20 · 40 kW'],
];

export default function Families() {
  return (
    <section className="band center" id="modeller">
      <div className="wrap">
        <h2>Her tekne için bir ePropulsion</h2>
        <p className="lead">500 W&apos;tan 40 kW&apos;a, tek marka altında her ihtiyaca bir model.</p>
        <div className="fam">
          {FAM.map(([id, name, power]) => {
            const p = BY_ID[id];
            return (
              <Link key={id} href={productUrl(p.slug)}>
                <Image src={`/img/${p.img}.webp`} alt={`ePropulsion ${name}`} width={300} height={300} />
                <strong>{name}</strong>
                <span>{power}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
