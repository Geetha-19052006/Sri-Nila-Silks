import React, { useState } from 'react';
import { localizeCatalogText, localizeSize, useLanguage } from '../i18n/LanguageContext.jsx';

export function QuickView({ product, close, go, add, renderImage }) {
  const { t } = useLanguage();
  const [color, setColor] = useState(product?.colors?.[0] || '');
  const [size, setSize] = useState(product?.sizes?.length === 1 ? product.sizes[0] : '');
  const [sizeError, setSizeError] = useState(false);
  const [addedToBag, setAddedToBag] = useState(false);
  if (!product) return null;

  const addToBag = () => {
    if (product.sizes?.length && !size) {
      setSizeError(true);
      return;
    }
    if (add(product, color, size)) {
      setAddedToBag(true);
      setSizeError(false);
    }
  };

  return (
    <div className="quick-shade" onMouseDown={(event) => event.target === event.currentTarget && close()}>
      <section className="quick-dialog" role="dialog" aria-modal="true" aria-label={t('Quick view')}>
      <button className="modal-close" onClick={close} aria-label={t('Close')}>×</button>
        <div className="quick-image">{renderImage(product)}</div>
        <div className="quick-info">
          <span className="eyebrow">{t('QUICK VIEW')}</span>
          <h2>{localizeCatalogText(product.name,t)}</h2>
          <div className="pr quick-price">
            <b>₹{product.price.toLocaleString('en-IN')}</b>
            <s>₹{product.mrp.toLocaleString('en-IN')}</s>
            <em>{product.off}% {t('off')}</em>
          </div>
          <p className="quick-description">{t('A considered pick from our {category} edit, selected for its lasting comfort and celebration-ready detail.', { category: localizeCatalogText(product.sub.toLowerCase(),t) })}</p>
          <label>{t('Colour:')}</label>
          <div>{product.colors.map((value) => <button key={value} className={`chip${color === value ? ' on' : ''}`} onClick={() => setColor(value)}>{t(value)}</button>)}</div>
          {product.sizes?.length > 0 && (
            <>
              <label>{t('Size')}</label>
              <div className={`quick-size-options${sizeError ? ' has-error' : ''}`}>
                {product.sizes.map((value) => <button type="button" key={value} className={`chip${size === value ? ' on' : ''}`} aria-pressed={size === value} onClick={() => { setSize(value); setSizeError(false); }}>{localizeSize(value,t)}</button>)}
              </div>
              {sizeError && <p className="quick-size-error" role="alert">{t('Please select a size')}</p>}
            </>
          )}
          <button className="btn quick-add" onClick={addedToBag ? () => go('cart') : addToBag} disabled={!product.stock}>{addedToBag ? t('GO TO BAG →') : t('Add to Bag')}</button>
          <button className="quick-details" onClick={() => { close(); go('product', { id: product.id }); }}>{t('View product details ↗')}</button>
        </div>
      </section>
    </div>
  );
}
