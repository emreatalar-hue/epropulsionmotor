'use client';
import { useMemo, useState, type ChangeEvent } from 'react';
import FUEL from '@/data/fuel.json';

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const fuelDate = (() => { const [y, m, d] = FUEL.checked.split('-').map(Number); return `${d} ${AYLAR[m - 1]} ${y}`; })();
const fuelTL = String(FUEL.price).replace('.', ',');

/** [etiket, benzinli L/saat, elektrikli ort. kW, yıllık bakım TL] */
export type Preset = [string, number, number, number];

const tl = (v: number) => Math.round(v).toLocaleString('tr-TR') + ' TL';
const nf = (v: number, d = 0) => v.toLocaleString('tr-TR', { maximumFractionDigits: d });

function NumField({ id, label, value, set, min, max, step, range }: {
  id: string; label: string; value: number; set: (v: number) => void; min: number; max?: number; step: number; range?: boolean;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="row">
        {range && (
          <input type="range" aria-label={label} min={min} max={max} step={step} value={value} onChange={(e: ChangeEvent<HTMLInputElement>) => set(+e.target.value)} />
        )}
        <input type="number" id={id} min={min} step={step} value={Number.isFinite(value) ? value : ''} onChange={(e: ChangeEvent<HTMLInputElement>) => set(e.target.value === '' ? 0 : +e.target.value)} />
      </div>
    </div>
  );
}

export default function SavingsCalc({ presets }: { presets: Preset[] }) {
  const [pi, setPi] = useState(1);
  const [hrs, setHrs] = useState(100);
  const [lph, setLph] = useState(presets[1][1]);
  const [fuel, setFuel] = useState(FUEL.price);
  const [kw, setKw] = useState(presets[1][2]);
  const [elec, setElec] = useState(3.5);
  const [srv, setSrv] = useState(presets[1][3]);
  const [diff, setDiff] = useState(0);

  const choose = (i: number) => {
    setPi(i);
    setLph(presets[i][1]);
    setKw(presets[i][2]);
    setSrv(presets[i][3]);
  };

  const r = useMemo(() => {
    const pet = hrs * lph * fuel + srv;
    const ele = hrs * kw * 1.1 * elec;
    const m = Math.max(pet, ele, 1);
    const sav = Math.max(pet - ele, 0);
    const co = hrs * lph * 2.31;
    return { pet, ele, m, sav, co };
  }, [hrs, lph, fuel, kw, elec, srv]);

  return (
    <section className="band" id="tasarruf">
      <div className="wrap">
        <h2>Benzinliye göre ne kadar tasarruf edersin?</h2>
        <p className="lead">
          Bir karşılaştırma seç ya da kendi değerlerini gir. Benzin fiyatı {fuelDate} pompa fiyatına göre yaklaşık {fuelTL} TL/litre kabul edildi; tüm değerleri değiştirebilirsin.
        </p>
        <div className="presets" role="group" aria-label="Hazır karşılaştırmalar">
          {presets.map((p, i) => (
            <button key={p[0]} type="button" aria-pressed={i === pi} onClick={() => choose(i)}>{p[0]}</button>
          ))}
        </div>
        <div className="calc">
          <div>
            <NumField id="hrs" label="Yılda kaç saat kullanıyorsun?" value={hrs} set={setHrs} min={1} max={800} step={10} range />
            <NumField id="lph" label="Benzinli motorun saatlik tüketimi (litre)" value={lph} set={setLph} min={0} max={25} step={0.1} range />
            <NumField id="fuel" label="Benzin litre fiyatı (TL)" value={fuel} set={setFuel} min={0} step={1} />
            <NumField id="kw" label="Elektrikli motorun ortalama çektiği güç (kW)" value={kw} set={setKw} min={0} max={40} step={0.05} range />
            <NumField id="elec" label="Elektrik kWh fiyatı (TL)" value={elec} set={setElec} min={0} step={0.1} />
            <NumField id="srv" label="Benzinli motorun yıllık bakımı: yağ, buji, filtre, servis (TL)" value={srv} set={setSrv} min={0} step={500} />
            <NumField id="diff" label="Elektrikli seçeneğin ek satın alma maliyeti (TL, isteğe bağlı)" value={diff} set={setDiff} min={0} step={1000} />
          </div>
          <div className="out" aria-live="polite">
            <span className="m">Yıllık tahmini tasarruf</span>
            <div className="big" id="save">{tl(r.sav)}</div>
            <div>
              <div className="bar">
                <i style={{ background: '#ffffff59', width: `${(r.pet / r.m) * 100}%` }} />
                <span>Benzinli: {tl(r.pet)} / yıl</span>
              </div>
              <div style={{ height: 10 }} />
              <div className="bar">
                <i style={{ background: 'var(--sky)', width: `${Math.max((r.ele / r.m) * 100, 3)}%` }} />
                <span>Elektrikli: {tl(r.ele)} / yıl</span>
              </div>
            </div>
            <div className="kpis">
              <div><strong>{tl(lph * fuel)} / {tl(kw * 1.1 * elec)}</strong><span>Saatlik maliyet: benzinli / elektrikli</span></div>
              <div><strong>{nf(hrs * lph)} litre</strong><span>Yılda yakılmayan benzin</span></div>
              <div><strong>{r.co >= 1000 ? nf(r.co / 1000, 1) + ' ton' : nf(r.co) + ' kg'}</strong><span>Yılda önlenen CO₂ (2,31 kg/litre)</span></div>
              <div><strong id="payback">{diff > 0 ? (r.sav > 0 ? nf(diff / r.sav, 1) + ' yıl' : '—') : 'Ek maliyet girin'}</strong><span>Geri ödeme süresi</span></div>
            </div>
            <table className="yrs">
              <thead><tr><th>Süre</th><th>Benzinli</th><th>Elektrikli</th><th>Tasarruf</th></tr></thead>
              <tbody>
                {[1, 3, 5, 10].map((y) => (
                  <tr key={y}><td>{y} yıl</td><td>{tl(r.pet * y)}</td><td>{tl(r.ele * y)}</td><td>{tl(r.sav * y)}</td></tr>
                ))}
              </tbody>
            </table>
            <p className="m" style={{ margin: 0 }}>
              Hesap enerji ve rutin bakımı kapsar; şarj kaybı için elektrik tüketimine %10 eklenir. Hazır karşılaştırmalardaki tüketim ve
              güç değerleri seyir hızında yaklaşık örnek değerlerdir; gerçek tüketim tekne, yük ve hıza göre değişir.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
