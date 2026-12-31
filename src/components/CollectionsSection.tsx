import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import './CollectionsSection.css';

const collections = [
  { title: 'Wedding Collection', subtitle: 'For Weddings', category: 'sarees', image: '/collections/wedding-kanjeevaram.jpg', fallback: '/collections/wedding-card.jpg', alt: 'South Indian bride in a pink silk saree with gold jewelry' },
  { title: 'Festive Collection', subtitle: 'For Festivals', category: 'lehengas', image: '/assets/image-55.jpg', fallback: '/assets/image-58.jpg', alt: 'Embroidered festive lehenga with a flowing skirt' },
  { title: 'Ethnic Wear', subtitle: 'Curated Everyday & Occasion Weaves', category: 'salwar', image: '/collections/ethnic-wear.jpg', fallback: '/assets/image-29.jpg', alt: 'Woman wearing a yellow Ajrakh cotton kurta set' },
];

const versioned = (path: string) => `${path}${path.includes('?') ? '&' : '?'}v=12`;

function CollectionCard({ item, go }: { item: (typeof collections)[number]; go: (page: string, params: { cat: string }) => void }) {
  const { t } = useLanguage();
  const [image, setImage] = useState(versioned(item.image));
  const [fallbackUsed, setFallbackUsed] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const handleImageError = () => {
    if (!fallbackUsed) {
      setImage(versioned(item.fallback));
      setFallbackUsed(true);
    } else {
      setImageFailed(true);
    }
  };

  const handleImageLoad = (event: { currentTarget: HTMLImageElement }) => {
    if (item.title === 'Wedding Collection' && event.currentTarget.naturalWidth < 800) {
      handleImageError();
    }
  };

  return (
    <article className="collections-card">
      {!imageFailed && <img className={"collections-card-image" + (item.title === 'Wedding Collection' ? ' collections-card-image-wedding' : '')} src={image} alt={item.alt} loading="lazy" onError={handleImageError} onLoad={handleImageLoad} />}
      <div className="collections-card-scrim" aria-hidden="true" />
      <div className="collections-card-copy">
        <span>{t(item.subtitle)}</span>
        <h3>{t(item.title)}</h3>
        <button type="button" onClick={() => go('cat', { cat: item.category })}>
          {t('EXPLORE MORE')} <ArrowUpRight size={15} />
        </button>
      </div>
    </article>
  );
}

export function CollectionsSection({ go }: { go: (page: string, params: { cat: string }) => void }) {
  const { t } = useLanguage();
  return (
    <section className="collections-section" aria-labelledby="collections-section-title">
      <header className="collections-section-heading">
        <h2 id="collections-section-title" className="section-display-heading">{t('COLLECTIONS')}</h2>
        <span className="section-heading-divider" aria-hidden="true" />
        <p>{t('Thoughtfully chosen silks and styles for every celebration.')}</p>
      </header>
      <div className="collections-grid">
        {collections.map((item) => <CollectionCard key={item.title} item={item} go={go} />)}
      </div>
    </section>
  );
}
