import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PH } from '../data/products.js';
import { BRAND_COLLECTIONS } from '../data/brandCollections.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import './ExploreTopBrands.css';

const topSections = BRAND_COLLECTIONS;

const withVersion = (src) => src ? `${src}${src.includes('?') ? '&' : '?'}v=12` : null;

function OfferCard({ item, go }) {
  const { t } = useLanguage();
  const primaryImage = withVersion(PH.cat[item.category]);
  const fallbackImage = withVersion(PH.items[item.category]?.[0]);
  const [image, setImage] = useState(primaryImage);
  const [usingFallback, setUsingFallback] = useState(false);

  const handleImageError = () => {
    if (!usingFallback && fallbackImage && fallbackImage !== image) {
      setImage(fallbackImage);
      setUsingFallback(true);
    } else {
      setImage(null);
    }
  };

  return (
    <button className="explore-brand-card" type="button" onClick={() => go('cat', { cat: item.category })}>
      <span className="explore-brand-image">
        {image ? <img src={image} alt={item.alt} loading="lazy" onError={handleImageError} /> : <span className="explore-brand-placeholder" aria-hidden="true" />}
      </span>
      <span className="explore-brand-mark">{t(item.title)}</span>
      <span className="explore-brand-offer">{t(item.offer)}</span>
    </button>
  );
}

export function ExploreTopBrands({ go }) {
  const { t } = useLanguage();
  const trackRef = useRef(null);
  const moveTrack = (direction) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: direction * trackRef.current.clientWidth, behavior: 'smooth' });
  };

  return (
    <section className="explore-top-brands" aria-labelledby="explore-top-brands-title">
      <div className="explore-top-brands-inner">
        <header className="explore-top-brands-heading">
          <span className="eyebrow">{t('THE SRI NILA EDIT')}</span>
          <h2 id="explore-top-brands-title" className="section-display-heading">{t('EXPLORE TOP BRANDS')}</h2>
          <span className="section-heading-divider" aria-hidden="true" />
        </header>
        <div className="explore-top-brands-controls" aria-label={t('Browse collection cards')}>
          <button type="button" onClick={() => moveTrack(-1)} aria-label={t('Scroll to previous collections')}><ChevronLeft size={19} /></button>
          <button type="button" onClick={() => moveTrack(1)} aria-label={t('Scroll to more collections')}><ChevronRight size={19} /></button>
        </div>
        <div className="explore-top-brands-grid" ref={trackRef}>
          {topSections.map((item) => <OfferCard key={item.category} item={item} go={go} />)}
        </div>
      </div>
    </section>
  );
}
