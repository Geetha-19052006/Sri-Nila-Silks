import { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import './CategoriesToBag.css';

const sections = [
  { title: 'Kanjeevaram Silks', category: 'sarees', sub: 'Kanchipuram Sarees', image: '/assets/image-19.jpg', alt: 'Rich red Kanjeevaram silk saree with a gold zari border' },
  { title: 'Cotton Sarees', category: 'sarees', sub: 'Cotton Sarees', image: '/assets/image-20.jpg', alt: 'Lightweight mustard cotton saree' },
  { title: 'Anarkali Sets', category: 'kurtis', sub: 'Anarkali Kurtis', image: '/assets/image-30.jpg', alt: 'Flowing purple Anarkali suit set' },
  { title: 'Party Lehengas', category: 'lehengas', sub: 'Party Wear Lehengas', image: '/assets/image-54.jpg', alt: 'Detailed blush party lehenga choli' },
  { title: 'Office Kurtis', category: 'kurtis', sub: 'Straight Kurtis', image: '/assets/image-23.jpg', alt: 'Minimal yellow everyday kurti' },
  { title: 'Bridal Clutches', category: 'handbags', sub: 'Clutches', image: '/categories/bridal-clutch.jpg', alt: 'Traditional clutch held with bridal mehndi and jewelry' },
  { title: 'King Bed Covers', category: 'bedcovers', sub: 'King Size Bed Covers', image: '/assets/image-107.jpg', alt: 'Full king bed with a richly patterned teal bed cover' },
  { title: 'Kids Festive', category: 'kids-girls-party', sub: 'Festive Outfit Sets', image: '/assets/kids/girls-ethnic.jpg', alt: 'Children in traditional Indian festive outfits' },
];

const versioned = (path: string) => `${path}${path.includes('?') ? '&' : '?'}v=12`;

function CategoryCard({ item, go }: { item: (typeof sections)[number]; go: (page: string, params: { cat: string; sub: string }) => void }) {
  const { t } = useLanguage();
  const [image, setImage] = useState(versioned(item.image));
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <button className="categories-to-bag-card" type="button" onClick={() => go('cat', { cat: item.category, sub: item.sub })}>
      <span className="categories-to-bag-image-wrap">
        {!imageFailed && <img src={image} alt={item.alt} loading="lazy" onError={() => setImageFailed(true)} />}
      </span>
      <span className="categories-to-bag-label">{t(item.title)}</span>
    </button>
  );
}

export function CategoriesToBag({ go }: { go: (page: string, params: { cat: string; sub: string }) => void }) {
  const { t } = useLanguage();
  return (
    <section className="categories-to-bag" aria-labelledby="categories-to-bag-title">
      <h2 id="categories-to-bag-title" className="section-display-heading">{t('CATEGORIES TO BAG')}</h2><span className="section-heading-divider" aria-hidden="true" />
      <div className="categories-to-bag-grid">
        {sections.map((item) => <CategoryCard key={item.title} item={item} go={go} />)}
      </div>
    </section>
  );
}
