import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, X } from 'lucide-react';
import { CATS } from '../data/categories.js';
import { localizeCatalogText, localizeSize, useLanguage } from '../i18n/LanguageContext.jsx';
import './ProductDetailPage.css';

const COLOR_SWATCHES = {
  'Royal Blue': '#10428c',
  Maroon: '#800020',
  Red: '#b4232a',
  Gold: '#c8a96a',
  Green: '#39744f',
  'Olive Green': '#708238',
  'Ice Blue': '#a9d8e8',
  Mint: '#a8d5c2',
  Pink: '#d95b86',
  Purple: '#6b3f78',
  Yellow: '#e3b341',
  Ivory: '#faf6f0',
  Black: '#222222',
  Multi: 'linear-gradient(135deg,#e6788b,#557ec0,#ddbc6d)',
};
const SPECS = {
  sarees: ['Fabric', 'Length', 'Occasion'],
  kurtis: ['Fabric', 'Fit', 'Length'],
  salwar: ['Fabric', 'Fit', 'Occasion'],
  lehengas: ['Fabric', 'Fit', 'Occasion'],
  'lounge-wear': ['Fabric', 'Fit', 'Care'],
  handbags: ['Material', 'Dimensions', 'Compartments', 'Closure type'],
  bottles: ['Capacity', 'Material', 'Insulation', 'Design'],
  bedcovers: ['Fabric', 'Dimensions', 'Bed size', 'Number of pieces'],
};
const formatRupees = (value) => `${String.fromCharCode(8377)}${Number(value || 0).toLocaleString('en-IN')}`;
const getGallery = (variant, product) => {
  const images = variant?.gallery || variant?.images || product.gallery || product.images || [variant?.image || product.image];
  return [...new Set(images.filter((image) => typeof image === 'string' && image))];
};
const wrapIndex = (index, length) => (index + length) % length;

export function ProductDetailPage({ id, products, go, add, wish, requestWishlist, setCartOpen }) {
  const { t } = useLanguage();
  const product = products.find((item) => Number(item.id) === Number(id));
  const variants = useMemo(() => {
    if (!product) return [];
    if (Array.isArray(product.variants) && product.variants.length) return product.variants;
    return [{
      variantId: product.variantId || `${product.id}-${product.colorBucket || 'default'}`,
      colorBucket: product.colorBucket,
      image: product.image,
      gallery: product.gallery || product.images || [product.image],
      ownerProductId: product.id,
    }];
  }, [product]);
  const [activeVariantId, setActiveVariantId] = useState(variants[0]?.variantId || '');
  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState(product?.sizes?.length === 1 ? product.sizes[0] : '');
  const [sizeError, setSizeError] = useState(false);
  const [addedToBag, setAddedToBag] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [pin, setPin] = useState('');
  const [delivery, setDelivery] = useState(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [magnifierActive, setMagnifierActive] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState('50% 30%');
  const [imageFailed, setImageFailed] = useState(false);
  const lightboxRef = useRef(null);
  const stageRef = useRef(null);
  const activeVariant = variants.find((variant) => variant.variantId === activeVariantId) || variants[0];
  const gallery = useMemo(() => getGallery(activeVariant, product || {}), [activeVariant, product]);
  const currentImage = gallery[activeImage] || activeVariant?.image || product?.image || '';

  useEffect(() => {
    setActiveVariantId(variants[0]?.variantId || '');
    setActiveImage(0);
  }, [product?.id, variants]);

  useEffect(() => {
    setActiveImage(0);
    setImageFailed(false);
    setMagnifierActive(false);
  }, [activeVariantId]);

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lightboxRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setLightboxOpen(false);
      if (event.key === 'ArrowLeft') setActiveImage((index) => wrapIndex(index - 1, gallery.length));
      if (event.key === 'ArrowRight') setActiveImage((index) => wrapIndex(index + 1, gallery.length));
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [lightboxOpen, gallery.length]);

  if (!product) {
    return <div className="page-wrap empty-results"><h1>{t('Product not found')}</h1><button className="btn" onClick={() => go('cat', {})}>{t('Continue shopping')}</button></div>;
  }

  const category = CATS.find((item) => item.id === product.cat);
  const saved = wish.includes(product.id);
  const specValues = {
    Fabric: product.mat,
    Material: product.mat,
    Length: product.cat === 'sarees' ? '5.5 m + blouse' : 'Regular',
    Occasion: 'Festive / everyday',
    Fit: 'Comfort fit',
    Care: 'Follow care label',
    Dimensions: product.cat === 'handbags' ? '30 - 25 - 10 cm' : '250 - 220 cm',
    Compartments: 'Multiple sections',
    'Closure type': 'Zip',
    Capacity: '750 ml',
    Insulation: '12 hrs hot / cold',
    Design: 'Everyday finish',
    'Bed size': 'Double',
    'Number of pieces': '3',
  };
  const specs = SPECS[product.cat] || ['Material', 'Design'];
  const changeImage = (offset) => {
    setActiveImage((index) => wrapIndex(index + offset, gallery.length));
    setImageFailed(false);
  };
  const handleStageKeyDown = (event) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); changeImage(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); changeImage(1); }
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setLightboxOpen(true); }
  };
  const handlePointerMove = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 100;
    const y = ((event.clientY - bounds.top) / bounds.height) * 100;
    setZoomOrigin(`${x}% ${y}%`);
  };
  const selectVariant = (variant) => {
    setActiveVariantId(variant.variantId);
    setActiveImage(0);
  };
  const selectedProduct = {
    ...product,
    image: activeVariant?.image || currentImage,
    color: activeVariant?.colorBucket || product.colorBucket,
    colorBucket: activeVariant?.colorBucket || product.colorBucket,
    variantId: activeVariant?.variantId,
    gallery,
    images: gallery,
    colors: [activeVariant?.colorBucket || product.colorBucket].filter(Boolean),
  };
  const addSelected = () => {
    if (product.sizes?.length && !size) {
      setSizeError(true);
      return;
    }
    if (add(selectedProduct, selectedProduct.colorBucket, size, quantity)) {
      setAddedToBag(true);
      setSizeError(false);
    }
  };
  const buyNow = () => {
    if (product.sizes?.length && !size) {
      setSizeError(true);
      return;
    }
    if (!add(selectedProduct, selectedProduct.colorBucket, size, quantity)) return;
    setCartOpen(false);
    go('checkout');
  };
  const relatedProducts = products.filter((item) => item.cat === product.cat && item.id !== product.id).slice(0, 6);
  const titleParts = product.name.match(/^(.*?)(\s+Style\s+\d+)$/i);
  const title = localizeCatalogText(titleParts ? titleParts[1] : product.name, t);
  const styleCode = titleParts?.[2] ? localizeCatalogText(titleParts[2].trim(), t) : undefined;
  const productName = localizeCatalogText(product.name, t);

  return (
    <main className="pdp-page">
      <nav className="pdp-breadcrumbs" aria-label={t('Breadcrumb')}>
        <button type="button" onClick={() => go('home')}>{t('Home')}</button><span>/</span>
        <button type="button" onClick={() => go('cat', { cat: product.cat })}>{t(category?.n || 'Collections')}</button><span>/</span>
        <span aria-current="page">{productName}</span>
      </nav>
      <div className="pdp-layout">
        <section className="pdp-gallery" aria-label={t('{product} product images', { product: productName })}>
          <div className="pdp-thumbnails" aria-label={t('Product image thumbnails')}>
            {gallery.map((image, index) => (
              <button
                type="button"
                key={`${activeVariant?.variantId}-${image}`}
                className={`pdp-thumbnail${activeImage === index ? ' is-active' : ''}`}
                aria-label={t('View product image {number}', { number: index + 1 })}
                aria-pressed={activeImage === index}
                onClick={() => { setActiveImage(index); setImageFailed(false); }}
              >
                <img src={image} alt="" loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
          <button
            ref={stageRef}
            type="button"
            className={`pdp-stage${magnifierActive ? ' is-magnified' : ''}`}
            aria-label={t('Open enlarged view of {product}', { product: productName })}
            onClick={() => setLightboxOpen(true)}
            onKeyDown={handleStageKeyDown}
            onPointerMove={handlePointerMove}
            onPointerEnter={() => setMagnifierActive(true)}
            onPointerLeave={() => setMagnifierActive(false)}
            style={{ '--zoom-origin': zoomOrigin }}
          >
            {imageFailed ? <span className="pdp-image-error">{t('Product image unavailable')}</span> : (
              <img src={currentImage} alt={productName} loading="eager" decoding="async" onError={() => setImageFailed(true)} />
            )}
            <span className="pdp-zoom-label">{t('Hover to magnify · Click to enlarge')}</span>
          </button>
        </section>

        <section className="pdp-info">
          <span className="pdp-brand">SRI NILA SILKS</span>
          <h1>{title}{styleCode && <> <span className="pdp-style-code">· {styleCode}</span></>}</h1>
          <div className="pdp-trust-row" aria-label={t('Product rating and certification')}>
            <span><b>4.5</b> <span className="pdp-trust-star" aria-hidden="true">★</span> <i>|</i> {t('128 Verified')}</span>
            <span className="pdp-certified"><span aria-hidden="true">✓</span> {t('Handloom Certified')}</span>
          </div>
          <p className="pdp-subtitle">{localizeCatalogText(product.sub, t)} · {t(product.mat)}</p>
          <div className="pdp-price">
            <b>{formatRupees(product.price)}</b>
            <s>{formatRupees(product.mrp)}</s>
            <em>{product.off}% {t('OFF')}</em>
            <span>{t('Inclusive of all taxes')}</span>
          </div>

          <div className="pdp-color-selector">
            <h2>{t('Colour:')} <span>{t(activeVariant?.colorBucket || product.colorBucket)}</span></h2>
            <div className="pdp-color-swatches" role="group" aria-label={t('Color variants')}>
              {variants.map((variant) => (
                <button
                  type="button"
                  key={variant.variantId}
                  className={`pdp-color-swatch${activeVariant?.variantId === variant.variantId ? ' is-active' : ''}`}
                  style={{ '--swatch-color': COLOR_SWATCHES[variant.colorBucket] || '#d1d5db' }}
                  aria-label={t('Select {color} variant', { color: t(variant.colorBucket) })}
                  aria-pressed={activeVariant?.variantId === variant.variantId}
                  onClick={() => selectVariant(variant)}
                />
              ))}
            </div>
          </div>

          <p className="pdp-description">{t('A thoughtfully selected {category} piece from Sri Nila Silks. Finished for comfort and made to bring a little craft to everyday wear and celebration.', { category: localizeCatalogText(product.sub.toLowerCase(), t) })}</p>
          {product.sizes?.length > 0 && (
            <div className="pdp-size-selector">
              <div className="pdp-size-heading">
                <h2>{t('Select size:')} <span>{localizeSize(size,t)}</span></h2>
                <details className="pdp-size-guide">
                  <summary>{t('Size Guide')}</summary>
                  <p>{t('Available sizes: {sizes}. Choose your usual size for a comfortable fit.', { sizes: product.sizes.map(item=>localizeSize(item,t)).join(' / ') })}</p>
                </details>
              </div>
              <div className={sizeError ? 'pdp-size-options has-error' : 'pdp-size-options'}>{product.sizes.map((item) => <button type="button" key={item} className={`pdp-size-chip${size === item ? ' is-active' : ''}`} aria-pressed={size === item} onClick={() => { setSize(item); setSizeError(false); }}>{localizeSize(item,t)}</button>)}</div>
              {sizeError && <p className="pdp-size-error" role="alert">{t('Please select a size')}</p>}
            </div>
          )}
          <div className="pdp-stock"><span className={product.stock ? 'is-in-stock' : 'is-out-of-stock'}>{t(product.stock ? 'In stock' : 'Currently unavailable')}</span></div>
          <div className="pdp-actions">
            <button type="button" className="pdp-primary-action" disabled={!product.stock} onClick={addedToBag ? () => go('cart') : addSelected}>{addedToBag ? t('GO TO BAG →') : t('Add to Bag')}</button>
            <button type="button" className="pdp-secondary-action" disabled={!product.stock} onClick={buyNow}>{t('Buy Now')}</button>
            <button type="button" className="pdp-wishlist-action" onClick={() => requestWishlist(product.id)}><Heart size={17} fill={saved ? 'currentColor' : 'none'} />{saved ? t('Saved to Wishlist') : t('Add to Wishlist')}</button>
          </div>
          <section className="pdp-delivery">
            <h2>{t('Check delivery availability')}</h2>
            <form onSubmit={(event) => { event.preventDefault(); setDelivery(/^\d{6}$/.test(pin) ? true : false); }}>
              <input inputMode="numeric" maxLength={6} value={pin} onChange={(event) => { setPin(event.target.value.replace(/\D/g, '')); setDelivery(null); }} placeholder={t('Enter 6-digit PIN code')} aria-label={t('Delivery PIN code')} />
              <button type="submit">{t('Check')}</button>
            </form>
            {delivery === true && <p className="pdp-delivery-success">{t('Delivery is available for this PIN code in the sample checkout.')}</p>}
            {delivery === false && <p className="pdp-delivery-error">{t('Enter a valid 6-digit PIN code.')}</p>}
          </section>
          <section className="pdp-details">
            <h2>{t('Product details')}</h2>
            <p>{t(product.mat)} · {localizeCatalogText(product.sub, t)} · {t(category?.n || '')}</p>
            <table><tbody>{specs.map((label) => <tr key={label}><th>{t(label)}</th><td>{t(specValues[label] || product.mat)}</td></tr>)}</tbody></table>
          </section>
          <section className="pdp-details">
            <h2>{t('Customer reviews')}</h2>
            <p className="pdp-review-summary"><strong>4.5 <span aria-hidden="true">★</span></strong> {t('out of 5')} <i>|</i> 128 {t('verified reviews')}</p>
          </section>
        </section>
      </div>

      {relatedProducts.length > 0 && (
        <section className="pdp-related">
          <h2>{t('Similar products')}</h2>
          <div className="pdp-related-grid">
            {relatedProducts.map((item) => (
              <button type="button" className="pdp-related-card" key={item.id} onClick={() => go('product', { id: item.id })}>
                <img src={item.image} alt="" loading="lazy" decoding="async" />
                <span>{localizeCatalogText(item.name, t)}</span>
                <b>{formatRupees(item.price)}</b>
              </button>
            ))}
          </div>
        </section>
      )}

      {lightboxOpen && (
        <div className="pdp-lightbox" role="dialog" aria-modal="true" aria-label={t('Enlarged images for {product}', { product: productName })} tabIndex={-1} ref={lightboxRef}>
          <button type="button" className="pdp-lightbox-close" onClick={() => { setLightboxOpen(false); stageRef.current?.focus(); }} aria-label={t('Close enlarged images')}><X size={24} /></button>
          {gallery.length > 1 && <button type="button" className="pdp-lightbox-nav is-previous" onClick={() => changeImage(-1)} aria-label={t('Previous image')}><ChevronLeft size={30} /></button>}
          <div className="pdp-lightbox-image-wrap">
            <img src={currentImage} alt={t('{product}, image {number}', { product: productName, number: activeImage + 1 })} decoding="async" />
            <span>{activeImage + 1} / {gallery.length}</span>
          </div>
          {gallery.length > 1 && <button type="button" className="pdp-lightbox-nav is-next" onClick={() => changeImage(1)} aria-label={t('Next image')}><ChevronRight size={30} /></button>}
          {gallery.length > 1 && (
            <div className="pdp-lightbox-thumbnails" aria-label={t('Choose enlarged image')}>
              {gallery.map((image, index) => <button type="button" key={`${activeVariant?.variantId}-lightbox-${image}`} className={activeImage === index ? 'is-active' : ''} onClick={() => setActiveImage(index)} aria-label={t('Open image {number}', { number: index + 1 })}><img src={image} alt="" /></button>)}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
