import { videos } from '@/lib/videos';
import { VideoCard } from '@/components/video-card';

export function VideosSection() {
  return <section id="videos" className="section videos" aria-labelledby="videos-heading"><div className="container">
    <div className="section-heading"><div><div className="eyebrow">ვიდეომასალა</div><h2 id="videos-heading">ვიდეოები</h2></div></div>
    {videos.length ? <div className="videos-grid">{videos.map((video, index) => <VideoCard key={`${video.videoId}-${index}`} video={video}/>)}</div> : <p className="gallery-empty">ვიდეოები მალე დაემატება</p>}
  </div></section>;
}
