import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Instagram, Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import './ReelsShowcase.css';

type Reel = { src: string; title: string; collection: string };

const reels: Reel[] = [
  { src: encodeURI('/banners/re1.mp4'), title: 'Royal Kanjeevaram Drape', collection: 'sarees' },
  { src: encodeURI('/banners/re2 (1).mp4'), title: 'Festive Silk Details', collection: 'lehenga' },
  { src: encodeURI('/banners/re2 (2).mp4'), title: 'A Graceful Occasion Edit', collection: 'salwar-suits' },
  { src: encodeURI('/banners/re2 (3).mp4'), title: 'Heirloom Weaves in Motion', collection: 'sarees' },
  { src: encodeURI('/banners/re2 (4).mp4'), title: 'Made for Celebration', collection: 'lehenga' },
  { src: encodeURI('/banners/re2 (5).mp4'), title: 'Timeless Silk Craft', collection: 'sarees' },
  { src: encodeURI('/banners/re2 (6).mp4'), title: 'A Festive Style Story', collection: 'lehenga' },
  { src: encodeURI('/banners/re2 (7).mp4'), title: 'Elegance for Every Occasion', collection: 'salwar-suits' },
  { src: encodeURI('/banners/re2 (8).mp4'), title: 'The Sri Nila Silk Edit', collection: 'sarees' },
];

export function ReelsShowcase() {
  const { t } = useLanguage();
  const trackRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const [unmutedIndex, setUnmutedIndex] = useState<number | null>(null);
  const [unavailable, setUnavailable] = useState<number[]>([]);
  const pointerInsideRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const manualPauseUntilRef = useRef(0);
  const programmaticScrollRef = useRef(false);
  const scrollReleaseTimerRef = useRef<number | null>(null);

  const pauseForInteraction = () => {
    manualPauseUntilRef.current = Date.now() + 6500;
  };

  const moveTrack = (direction: -1 | 1) => {
    const track = trackRef.current;
    const card = track?.querySelector<HTMLElement>('.reels-showcase-card');
    if (!track || !card) return;
    pauseForInteraction();
    const step = card.offsetWidth + Number.parseFloat(window.getComputedStyle(track).columnGap || '0');
    const maxScroll = track.scrollWidth - track.clientWidth;
    const nextLeft = track.scrollLeft + direction * step;
    track.scrollTo({ left: nextLeft > maxScroll - 2 ? 0 : Math.max(0, nextLeft), behavior: reducedMotionRef.current ? 'auto' : 'smooth' });
  };

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPreference = () => { reducedMotionRef.current = motionQuery.matches; };
    updateMotionPreference();
    motionQuery.addEventListener('change', updateMotionPreference);

    const timer = window.setInterval(() => {
      const track = trackRef.current;
      const card = track?.querySelector<HTMLElement>('.reels-showcase-card');
      if (!track || !card || pointerInsideRef.current || reducedMotionRef.current || document.hidden || Date.now() < manualPauseUntilRef.current) return;
      if (document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')) return;

      const step = card.offsetWidth + Number.parseFloat(window.getComputedStyle(track).columnGap || '0');
      const maxScroll = track.scrollWidth - track.clientWidth;
      const nextLeft = track.scrollLeft + step;
      programmaticScrollRef.current = true;
      track.scrollTo({ left: nextLeft >= maxScroll - 2 ? 0 : nextLeft, behavior: 'smooth' });
      if (scrollReleaseTimerRef.current !== null) window.clearTimeout(scrollReleaseTimerRef.current);
      scrollReleaseTimerRef.current = window.setTimeout(() => { programmaticScrollRef.current = false; }, 700);
    }, 3800);

    return () => {
      window.clearInterval(timer);
      motionQuery.removeEventListener('change', updateMotionPreference);
      if (scrollReleaseTimerRef.current !== null) window.clearTimeout(scrollReleaseTimerRef.current);
    };
  }, []);

  const toggleSound = (index: number) => {
    const nextIndex = unmutedIndex === index ? null : index;
    videoRefs.current.forEach((video, videoIndex) => {
      if (video) video.muted = nextIndex !== videoIndex;
    });
    setUnmutedIndex(nextIndex);
  };

  const markUnavailable = (index: number) => {
    setUnavailable((current) => current.includes(index) ? current : [...current, index]);
  };

  return (
    <section className="reels-showcase" aria-labelledby="reels-showcase-title" onMouseEnter={() => { pointerInsideRef.current = true; }} onMouseLeave={() => { pointerInsideRef.current = false; }} onTouchStart={pauseForInteraction} onWheel={pauseForInteraction}>
      <div className="reels-showcase-inner">
        <header className="reels-showcase-heading">
          <p>@SRINILASILKS</p>
          <h2 id="reels-showcase-title">{t('SHOP OUR REELS')}</h2>
          <span aria-hidden="true" />
        </header>
        <div className="reels-showcase-track-shell">
          <button className="reels-showcase-arrow reels-showcase-arrow-left" type="button" aria-label={t('Previous reels')} onClick={() => moveTrack(-1)}><ChevronLeft size={22} /></button>
          <div className="reels-showcase-track" ref={trackRef} onScroll={() => { if (!programmaticScrollRef.current) pauseForInteraction(); }}>
            {reels.map((reel, index) => {
              const isUnavailable = unavailable.includes(index);
              return (
                <article className="reels-showcase-card" key={reel.src}>
                  {!isUnavailable && (
                    <video
                      ref={(video) => { videoRefs.current[index] = video; }}
                      src={reel.src}
                      autoPlay
                      muted={unmutedIndex !== index}
                      loop
                      playsInline
                      preload="metadata"
                      aria-label={t(reel.title)}
                      onError={() => markUnavailable(index)}
                    />
                  )}
                  {isUnavailable && (
                    <div className="reels-showcase-placeholder" role="img" aria-label={`${t(reel.title)} · ${t('A new style story')} ${t('is coming soon')}`}>
                      <span className="reels-placeholder-mark"><Instagram size={24} strokeWidth={1.5} /></span>
                      <span className="reels-placeholder-brand">SRI NILA SILKS</span>
                      <span className="reels-placeholder-copy">{t('A new style story')}<br />{t('is coming soon')}</span>
                    </div>
                  )}
                  <div className="reels-showcase-scrim" aria-hidden="true" />
                  {!isUnavailable && (
                    <button className="reels-showcase-sound" type="button" aria-label={t(unmutedIndex === index ? 'Mute reel' : 'Unmute reel')} onClick={() => toggleSound(index)}>
                      {unmutedIndex === index ? <Volume2 size={18} /> : <VolumeX size={18} />}
                    </button>
                  )}
                  <div className="reels-showcase-caption">
                    <p>{t(reel.title)}</p>
                    <a href={`/collections/${reel.collection}`}>{t('Shop Look')} <span aria-hidden="true">&rarr;</span></a>
                  </div>
                </article>
              );
            })}
          </div>
          <button className="reels-showcase-arrow reels-showcase-arrow-right" type="button" aria-label={t('Next reels')} onClick={() => moveTrack(1)}><ChevronRight size={22} /></button>
        </div>
      </div>
    </section>
  );
}
