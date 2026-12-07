'use client';
import Image from 'next/image';
import {getDictionary} from '@/lib/i18n';
import {useLocale} from './locale-provider';
import { useState } from 'react';
import { Play, ArrowUpRight } from 'lucide-react';
import type { Video } from '@/lib/videos';

export function VideoCard({ video }: { video: Video }) {
  const d=getDictionary(useLocale());
  const [playing, setPlaying] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);
  return <article className="video-card">
    <div className="video-media">
      {playing ? <iframe src={`https://www.youtube-nocookie.com/embed/${video.videoId}?autoplay=1&playsinline=1&rel=0`} title={video.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /> : <button type="button" className="video-play" aria-label={`${d.play}: ${video.title}`} onClick={() => setPlaying(true)}>
        {!coverFailed && <Image src={`https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`} alt={`${video.title} — ${d.videoCover}`} fill sizes="(max-width: 760px) 100vw, (max-width: 1100px) 45vw, 30vw" onError={() => setCoverFailed(true)}/>}
        <span className="video-play-icon"><Play size={25} fill="currentColor" aria-hidden="true"/></span>
      </button>}
    </div>
    <div className="video-copy">{video.isDemo && <span className="video-demo">{d.demoVideo}</span>}<h3>{video.title}</h3>{video.description && <p>{video.description}</p>}<a href={video.youtubeUrl} target="_blank" rel="noopener noreferrer" className="video-external">{d.watchYoutube} <ArrowUpRight size={16}/></a></div>
  </article>;
}
