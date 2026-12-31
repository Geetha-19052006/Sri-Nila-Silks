import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import './TrendingVideos.css';

const videoSources = [
  '/banners/vd1.mp4',
  '/banners/vd2.mp4',
  '/banners/vd3.mp4',
  '/banners/vd4.mp4',
  '/banners/vd5.mp4',
  '/banners/vd6.mp4',
  '/banners/vd7.mp4',
];

export function TrendingVideos() {
  const { t } = useLanguage();
  const trackRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const [playing, setPlaying] = useState<boolean[]>(videoSources.map(() => false));
  const [unmutedIndex, setUnmutedIndex] = useState<number | null>(null);

  const moveTrack = (direction: number) => {
    const track = trackRef.current;
    if (!track) return;
    const firstCard = track.querySelector<HTMLElement>('.trending-video-card');
    const gap = Number.parseFloat(getComputedStyle(track).columnGap || '0');
    track.scrollBy({ left: direction * ((firstCard?.offsetWidth ?? 0) + gap), behavior: 'smooth' });
  };

  const togglePlayback = (index: number, event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const video = videoRefs.current[index];
    if (!video) return;
    if (video.paused) {
      void video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  const toggleMute = (index: number, event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const shouldUnmute = unmutedIndex !== index;
    videoRefs.current.forEach((video, videoIndex) => {
      if (video) video.muted = !shouldUnmute || videoIndex !== index;
    });
    setUnmutedIndex(shouldUnmute ? index : null);
  };

  return (
    <section className="trending-videos" aria-labelledby="trending-videos-title">
      <div className="trending-videos-inner">
        <header className="trending-videos-heading">
          <h2 id="trending-videos-title" className="section-display-heading">{t('TRENDING THIS SEASON')}</h2>
          <p>{t('Discover our most-loved styles — brought to life through video.')}</p>
          <span className="section-heading-divider" aria-hidden="true" />
        </header>

        <div className="trending-videos-track-shell">
          <button className="trending-videos-arrow trending-videos-arrow-left" type="button" aria-label={t('Previous videos')} onClick={() => moveTrack(-1)}>
            <ChevronLeft size={22} />
          </button>
          <div className="trending-videos-track" ref={trackRef}>
            {videoSources.map((videoSrc, index) => (
              <article className="trending-video-card" key={videoSrc} onClick={() => moveTrack(1)}>
                <video
                  ref={(video) => { videoRefs.current[index] = video; }}
                  src={videoSrc}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  className="trending-video-media"
                  aria-label={`Sri Nila Silks trending style video ${index + 1}`}
                  onPlay={() => setPlaying((current) => current.map((value, i) => i === index ? true : value))}
                  onPause={() => setPlaying((current) => current.map((value, i) => i === index ? false : value))}
                />
                <div className="trending-video-controls">
                  <button type="button"                   aria-label={t(playing[index] ? 'Pause video' : 'Play video')} onClick={(event) => togglePlayback(index, event)}>
                    {playing[index] ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
                  </button>
                  <button type="button" aria-label={t(unmutedIndex === index ? 'Mute video' : 'Unmute video')} onClick={(event) => toggleMute(index, event)}>
                    {unmutedIndex === index ? <Volume2 size={17} /> : <VolumeX size={17} />}
                  </button>
                </div>
              </article>
            ))}
          </div>
          <button className="trending-videos-arrow trending-videos-arrow-right" type="button" aria-label={t('Next videos')} onClick={() => moveTrack(1)}>
            <ChevronRight size={22} />
          </button>
        </div>
      </div>
    </section>
  );
}