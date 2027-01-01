'use client';
import { useState } from 'react';
import { YouTubePlay } from '../icons';

/** Tıklanınca yüklenen YouTube oynatıcı (youtube-nocookie; tıklamadan çerez yok) */
function Lite({ id, title, poster }: { id: string; title: string; poster: string }) {
  const [on, setOn] = useState(false);
  const [thumb, setThumb] = useState(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
  return (
    <div className="yt" data-id={id}>
      {on ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button type="button" aria-label={`${title} videosunu oynat`} onClick={() => setOn(true)} data-ev="video_play">
          {/* eslint-disable-next-line @next/next/no-img-element -- dış önizleme görseli, hata olursa yerel görsele düşer */}
          <img src={thumb} alt="" width={480} height={360} loading="lazy" onError={() => setThumb(poster)} />
          <span className="play"><YouTubePlay /></span>
        </button>
      )}
      <p>
        <b>{title}</b> · <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener">YouTube&apos;da izle</a>
      </p>
    </div>
  );
}

export default function Videos({ videos, poster }: { videos: { id: string; title: string }[]; poster: string }) {
  if (!videos.length) return null;
  return (
    <section className="band soft">
      <div className="wrap">
        <h2>Videolar</h2>
        <p className="lead">ePropulsion&apos;ın resmi tanıtım videoları. Video, oynat düğmesine bastığınızda YouTube&apos;dan yüklenir.</p>
        <div className="vids">
          {videos.map((v) => <Lite key={v.id + v.title} {...v} poster={poster} />)}
        </div>
      </div>
    </section>
  );
}
