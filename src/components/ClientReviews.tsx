import { useEffect, useRef, useState } from 'react';
import type { FocusEvent } from 'react';
import { Check, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import './ClientReviews.css';

type Review = {
  initials: string;
  avatar?: string;
  name: string;
  city: string;
  occasion: string;
  rating: number;
  quote: string;
  verified: boolean;
};

// Replace illustrative copy with customer-approved feedback when available.
const REVIEWS: Review[] = [
  { initials: 'MR', avatar: '/banners/client1.webp', name: 'Meena R.', city: 'Chennai', occasion: 'Bridal Silk Saree', rating: 5, quote: 'The zari work caught the light beautifully, and the team helped me choose a drape that felt like me.', verified: false },
  { initials: 'AK', avatar: '/banners/client2.webp', name: 'Anitha K.', city: 'Kovilpatti', occasion: 'Video Call Shopping', rating: 5, quote: 'Seeing the colours on a live video call made choosing for the family function so much easier.', verified: false },
  { initials: 'PS', avatar: '/banners/client1.webp', name: 'Priya S.', city: 'Bengaluru', occasion: 'Festive Edit', rating: 5, quote: 'The fabric felt soft and comfortable, with just the right festive richness for the occasion.', verified: false },
  { initials: 'KM', avatar: '/banners/client2.webp', name: 'Kavitha M.', city: 'Madurai', occasion: 'Family Trousseau', rating: 5, quote: 'The family trousseau felt thoughtfully put together, with colours that complemented the occasion.', verified: false },
  { initials: 'DN', avatar: '/banners/client1.webp', name: 'Divya N.', city: 'Coimbatore', occasion: 'Handloom Drape', rating: 5, quote: 'The handloom drape felt comfortable and graceful, making it easy to enjoy a full day of celebrations.', verified: false },
];

function ReviewAvatar({ review }: { review: Review }) {
  const [failed, setFailed] = useState(!review.avatar);
  return (
    <span className={`guestbook-avatar${failed ? ' is-fallback' : ''}`} aria-hidden="true">
      {failed || !review.avatar ? review.initials : <img src={encodeURI(review.avatar)} alt="" onError={() => setFailed(true)} />}
    </span>
  );
}

function ReviewStars({ rating }: { rating: number }) {
  const { t } = useLanguage();
  return <span className="guestbook-stars" aria-label={t('{rating} out of 5 stars', { rating })}>{Array.from({ length: 5 }, (_, index) => <Star key={index} size={15} fill={index < rating ? 'currentColor' : 'none'} aria-hidden="true" />)}</span>;
}

export function ClientReviews() {
  const { t } = useLanguage();
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const manualPauseUntilRef = useRef(0);
  const programmaticScrollRef = useRef(false);
  const scrollReleaseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(media.matches);
    updatePreference();
    media.addEventListener('change', updatePreference);
    return () => media.removeEventListener('change', updatePreference);
  }, []);

  const scrollToReview = (index: number, manual: boolean) => {
    const track = trackRef.current;
    const card = track?.children.item(index) as HTMLElement | null;
    if (!track || !card) return;
    if (manual) manualPauseUntilRef.current = Date.now() + 9000;
    setActiveIndex(index);
    programmaticScrollRef.current = true;
    const left = card.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
    track.scrollTo({ left, behavior: reducedMotion ? 'auto' : 'smooth' });
    if (scrollReleaseTimerRef.current !== null) window.clearTimeout(scrollReleaseTimerRef.current);
    scrollReleaseTimerRef.current = window.setTimeout(() => { programmaticScrollRef.current = false; }, 700);
  };

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      if (hoveredRef.current || focusedRef.current || Date.now() < manualPauseUntilRef.current) return;
      scrollToReview((activeIndex + 1) % REVIEWS.length, false);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [activeIndex, reducedMotion]);

  const moveReview = (direction: -1 | 1) => scrollToReview((activeIndex + direction + REVIEWS.length) % REVIEWS.length, true);
  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) focusedRef.current = false;
  };
  const handleManualScroll = () => {
    const track = trackRef.current;
    if (!track || programmaticScrollRef.current) return;
    manualPauseUntilRef.current = Date.now() + 9000;
    const cards = Array.from(track.children) as HTMLElement[];
    if (!cards.length) return;
    const trackLeft = track.getBoundingClientRect().left;
    const nearestIndex = cards.reduce((nearest, card, index) => {
      const distance = Math.abs(card.getBoundingClientRect().left - trackLeft);
      const nearestDistance = Math.abs(cards[nearest].getBoundingClientRect().left - trackLeft);
      return distance < nearestDistance ? index : nearest;
    }, 0);
    setActiveIndex(nearestIndex);
  };

  return (
    <section
      className="client-reviews"
      aria-labelledby="client-reviews-title"
      onMouseEnter={() => { hoveredRef.current = true; }}
      onMouseLeave={() => { hoveredRef.current = false; }}
      onTouchStart={() => { manualPauseUntilRef.current = Date.now() + 9000; }}
      onFocusCapture={() => { focusedRef.current = true; }}
      onBlurCapture={handleBlur}
    >
      <div className="client-reviews-inner">
        <header className="guestbook-heading">
          <p className="guestbook-eyebrow">{t('GUESTBOOK')}</p>
          <h2 id="client-reviews-title">{t('Loved by Brides & Families')}</h2>
          <span className="guestbook-divider" aria-hidden="true" />
          <div className="guestbook-header-bar">
            <div className="guestbook-summary"><strong>4.9 <Star size={14} fill="currentColor" aria-hidden="true" /></strong><span>{t('Boutique & Video Call Clients')}</span></div>
            <div className="guestbook-header-controls">
              <button type="button" aria-label={t('Previous client story')} onClick={() => moveReview(-1)}><ChevronLeft size={17} /><span>{t('PREV')}</span></button>
              <span className="guestbook-counter">{String(activeIndex + 1).padStart(2, '0')} <i>/</i> {String(REVIEWS.length).padStart(2, '0')}</span>
              <button type="button" aria-label={t('Next client story')} onClick={() => moveReview(1)}><span>{t('NEXT')}</span><ChevronRight size={17} /></button>
            </div>
          </div>
        </header>

        <div className="client-reviews-track" ref={trackRef} onScroll={handleManualScroll}>
          {REVIEWS.map((review) => (
            <article className="client-review-card" key={review.initials}>
              <div className="client-review-medallion"><div className="client-review-medallion-inner"><ReviewAvatar review={review} /></div></div>
              <div className="client-review-content">
                <div className="client-review-topline"><span className="client-review-tag">{t(review.occasion)}</span><ReviewStars rating={review.rating} /></div>
                <span className="client-review-quote-mark" aria-hidden="true">&#8220;</span>
                <blockquote>{t(review.quote)}</blockquote>
                <div className="client-review-author">
                  <strong>{review.name}</strong><span>{review.city}</span>
                  {review.verified && <span className="client-review-verified"><Check size={12} aria-hidden="true" />{t('Verified Client')}</span>}
                </div>
              </div>
            </article>
          ))}
        </div>
        <p className="guestbook-data-note">{t('Illustrative review copy · replace with customer-approved feedback')}</p>
      </div>
    </section>
  );
}
