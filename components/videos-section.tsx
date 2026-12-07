import {getVideos} from '@/lib/videos';
import {getDictionary,type Locale} from '@/lib/i18n';
import {VideoCard} from './video-card';
export function VideosSection({locale='ka'}:{locale?:Locale}){const d=getDictionary(locale),videos=getVideos(locale);return <section id="videos" className="section videos" aria-labelledby="videos-heading"><div className="container"><div className="section-heading"><div><div className="eyebrow">{d.videoMaterial}</div><h2 id="videos-heading">{d.videos}</h2></div></div>{videos.length?<div className="videos-grid">{videos.map((v,i)=><VideoCard key={`${v.videoId}-${i}`} video={v}/>)}</div>:<p className="gallery-empty">{d.emptyVideos}</p>}</div></section>;}
