'use client';
import Link from 'next/link';
import { useState } from 'react';

export interface PostCard { slug: string; title: string; date: string; dateText: string; cat: string; excerpt: string; read: number }

/** Rehber listesi + kategori filtresi */
export default function BlogList({ posts, cats }: { posts: PostCard[]; cats: string[] }) {
  const [cat, setCat] = useState('Tümü');
  const used = cats.filter((c) => posts.some((p) => p.cat === c));
  const shown = cat === 'Tümü' ? posts : posts.filter((p) => p.cat === cat);
  return (
    <>
      <div className="filters" role="group" aria-label="Kategori">
        {['Tümü', ...used].map((c) => (
          <button key={c} type="button" className="f" aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      <p className="sr" role="status">{shown.length} yazı gösteriliyor</p>
      <div className="bgrid">
        {shown.map((p) => (
          <article key={p.slug} className="bcard">
            <span className="k">{p.cat}</span>
            <h2><Link href={`/rehber/${p.slug}`}>{p.title}</Link></h2>
            <p>{p.excerpt}</p>
            <div className="bmeta"><time dateTime={p.date}>{p.dateText}</time> · {p.read} dk okuma</div>
          </article>
        ))}
      </div>
    </>
  );
}
