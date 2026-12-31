import { useEffect, useRef, useState } from 'react';
import { Heart, ShieldCheck, ShoppingBag, Trash2, X } from 'lucide-react';
import { localizeCatalogText, localizeSize, useLanguage } from '../i18n/LanguageContext.jsx';
import './ShoppingExperience.css';

const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;
const imageFor = (product) => product?.image || product?.gallery?.[0] || product?.images?.[0] || '';
const COUPONS = [
  { code: 'NILA100', description: '₹100 off orders above ₹1,500', min: 1500, amount: 100 },
  { code: 'SILK10', description: '10% off orders above ₹3,000 (up to ₹500)', min: 3000, rate: 0.1, cap: 500 },
];

function GuestSyncBanner({ openLogin }) {
  const { t } = useLanguage();
  return (
    <aside className="guest-sync-banner">
      <div>
        <strong>{t('Login to sync your bag and wishlist')}</strong>
        <span>{t('Your items are saved on this device while you shop as a guest.')}</span>
      </div>
      <button type="button" onClick={openLogin}>{t('LOGIN NOW')}</button>
    </aside>
  );
}

export function WishlistPage({ wish, products, go, toggleWish, moveToBag, openLogin, user }) {
  const { t } = useLanguage();
  const items = products.filter((product) => wish.includes(product.id));
  const [sizes, setSizes] = useState({});
  const [errors, setErrors] = useState({});

  const handleMove = (product) => {
    const size = product.sizes?.length === 1 ? product.sizes[0] : sizes[product.id] || '';
    if (product.sizes?.length && !size) {
      setErrors((current) => ({ ...current, [product.id]: true }));
      return;
    }
    setErrors((current) => ({ ...current, [product.id]: false }));
    moveToBag(product, product.colors?.[0], size);
  };

  return (
    <main className="shop-page wishlist-page">
      <header className="shop-page-heading wishlist-page-heading">
        <h1><span>{t('My Wishlist')}</span><small>{t(items.length === 1 ? '{count} item' : '{count} items', { count: items.length })}</small></h1>
        {!user && <button type="button" className="wishlist-login-link" onClick={openLogin}>{t('Save to account? Login')}</button>}
      </header>
      {items.length === 0 ? (
        <section className="shop-empty-state">
          <Heart size={30} aria-hidden="true" />
          <h2>{t('Your wishlist is waiting')}</h2>
          <p>{t('Save the pieces you love and they will be here when you return.')}</p>
          <button type="button" onClick={() => go('cat', {})}>{t('EXPLORE COLLECTIONS')}</button>
        </section>
      ) : (
        <div className="wishlist-grid">
          {items.map((product) => (
            <article className="wishlist-card" key={product.id}>
              <div className="wishlist-card-image">
                <button type="button" className="wishlist-image-link" onClick={() => go('product', { id: product.id })} aria-label={t('View {product}', { product: localizeCatalogText(product.name,t) })}>
                  {imageFor(product) ? <img src={imageFor(product)} alt={localizeCatalogText(product.name,t)} loading="lazy" /> : <span>{localizeCatalogText(product.name,t)}</span>}
                </button>
                <button type="button" className="wishlist-remove" onClick={() => toggleWish(product.id)} aria-label={t('Remove {product} from wishlist', { product: localizeCatalogText(product.name,t) })}><X size={17} /></button>
              </div>
              <div className="wishlist-card-copy">
                <span className="wishlist-brand">SRI NILA SILKS</span>
                <button type="button" className="wishlist-product-title" onClick={() => go('product', { id: product.id })}>{localizeCatalogText(product.name,t)}</button>
                <div className="shop-price-row">
                  <b>{money(product.price)}</b>
                  <s>{money(product.mrp)}</s>
                  <em>{product.off}% OFF</em>
                </div>
                {product.sizes?.length > 1 && (
                  <label className={`wishlist-size-picker${errors[product.id] ? ' has-error' : ''}`}>
                    <span className="sr-only">{t('Choose size for {product}', { product: localizeCatalogText(product.name,t) })}</span>
                    <select
                      value={sizes[product.id] || ''}
                      onChange={(event) => {
                        setSizes((current) => ({ ...current, [product.id]: event.target.value }));
                        setErrors((current) => ({ ...current, [product.id]: false }));
                      }}
                    >
                      <option value="">{t('Select size')}</option>
                      {product.sizes.map((size) => <option key={size} value={size}>{localizeSize(size,t)}</option>)}
                    </select>
                  </label>
                )}
                {errors[product.id] && <span className="shop-inline-error" role="alert">{t('Please select a size')}</span>}
                <button type="button" className="shop-outline-button wishlist-move-button" disabled={!product.stock} onClick={() => handleMove(product)}>
                  {product.stock ? t('MOVE TO BAG') : t('CURRENTLY UNAVAILABLE')}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

function BagItem({ item, selected, onSelect, onRemove, onQuantity, onSize, go }) {
  const { t } = useLanguage();
  const product = item.p;
  const returnable = product.stock !== 0;
  return (
    <article className="bag-item-card">
      <label className="bag-item-select" aria-label={t('Select {product}', { product: localizeCatalogText(product.name,t) })}>
        <input type="checkbox" checked={selected} onChange={(event) => onSelect(item.k, event.target.checked)} />
      </label>
      <button type="button" className="bag-item-image" onClick={() => go('product', { id: product.id })} aria-label={t('View {product}', { product: localizeCatalogText(product.name,t) })}>
        {imageFor(product) ? <img src={imageFor(product)} alt={localizeCatalogText(product.name,t)} loading="lazy" /> : <span>{localizeCatalogText(product.name,t)}</span>}
      </button>
      <div className="bag-item-copy">
        <button type="button" className="bag-item-remove" onClick={() => onRemove(item.k)} aria-label={t('Remove {product} from bag', { product: localizeCatalogText(product.name,t) })}><X size={18} /></button>
        <span className="wishlist-brand">{product.brand || 'SRI NILA SILKS'}</span>
        <h2>{localizeCatalogText(product.name,t)}</h2>
        <p>{t('Sold by: Sri Nila Silks')}</p>
        <div className="bag-item-controls">
          {product.sizes?.length > 0 && (
            <label>{t('Size')}
              <select value={item.sz || product.sizes[0]} onChange={(event) => onSize(item, event.target.value)}>
                {product.sizes.map((size) => <option key={size} value={size}>{localizeSize(size,t)}</option>)}
              </select>
            </label>
          )}
          <label>{t('Qty')}
            <select value={item.q} onChange={(event) => onQuantity(item.k, Number(event.target.value))}>
              {Array.from({ length: 10 }, (_, index) => index + 1).map((quantity) => <option key={quantity} value={quantity}>{quantity}</option>)}
            </select>
          </label>
        </div>
        <div className="shop-price-row bag-price-row">
          <b>{money(product.price * item.q)}</b>
          <s>{money(product.mrp * item.q)}</s>
          <em>{t('You save {amount}', { amount: money((product.mrp - product.price) * item.q) })}</em>
        </div>
        <span className="bag-return-note">{t(returnable ? '7 days return available' : 'Currently unavailable')}</span>
      </div>
    </article>
  );
}

export function BagPage({ cart, setCart, wish, saveToWishlist, startCheckout, openLogin, user, go }) {
  const { t } = useLanguage();
  const cartKeys = cart.map((item) => item.k);
  const [selectedKeys, setSelectedKeys] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('sns_cart_selected_v1'));
      return Array.isArray(stored) ? stored.filter((key) => cartKeys.includes(key)) : cartKeys;
    } catch {
      return cartKeys;
    }
  });
  const previousKeys = useRef(cartKeys);
  const [pin, setPin] = useState('');
  const [pinMessage, setPinMessage] = useState('');
  const [pinExpanded, setPinExpanded] = useState(false);
  const [couponPickerOpen, setCouponPickerOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponMessage, setCouponMessage] = useState('');
  const [supportEnabled, setSupportEnabled] = useState(false);
  const [supportAmount, setSupportAmount] = useState(10);
  const [platformInfoOpen, setPlatformInfoOpen] = useState(false);

  useEffect(() => {
    const nextKeys = cart.map((item) => item.k);
    const addedKeys = nextKeys.filter((key) => !previousKeys.current.includes(key));
    setSelectedKeys((current) => [...new Set([...current.filter((key) => nextKeys.includes(key)), ...addedKeys])]);
    previousKeys.current = nextKeys;
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('sns_cart_selected_v1', JSON.stringify(selectedKeys));
    } catch {
      // The bag itself remains available if browser storage is disabled.
    }
  }, [selectedKeys]);

  const selectedItems = cart.filter((item) => selectedKeys.includes(item.k));
  const selectedMrp = selectedItems.reduce((sum, item) => sum + item.p.mrp * item.q, 0);
  const selectedSubtotal = selectedItems.reduce((sum, item) => sum + item.p.price * item.q, 0);
  const coupon = COUPONS.find((item) => item.code === appliedCoupon);
  const couponDiscount = coupon && selectedSubtotal >= coupon.min
    ? Math.min(selectedSubtotal, coupon.rate ? Math.min(coupon.cap, Math.round(selectedSubtotal * coupon.rate)) : coupon.amount)
    : 0;
  const shipping = selectedSubtotal > 0 && selectedSubtotal < 2999 ? 99 : 0;
  const platformFee = 0;
  const support = supportEnabled ? supportAmount : 0;
  const total = selectedSubtotal - couponDiscount + shipping + platformFee + support;
  const allSelected = cart.length > 0 && selectedItems.length === cart.length;

  const setItemSelected = (key, checked) => {
    setSelectedKeys((current) => checked ? [...new Set([...current, key])] : current.filter((itemKey) => itemKey !== key));
  };
  const removeItems = (keys) => {
    setCart((current) => current.filter((item) => !keys.includes(item.k)));
    setSelectedKeys((current) => current.filter((key) => !keys.includes(key)));
  };
  const updateQuantity = (key, quantity) => {
    setCart((current) => current.map((item) => item.k === key ? { ...item, q: quantity } : item));
  };
  const updateSize = (item, size) => {
    const nextKey = [item.p.id, item.col, size].join('|');
    if (nextKey === item.k) return;
    setCart((current) => {
      const existing = current.find((entry) => entry.k === nextKey);
      return current.flatMap((entry) => {
        if (entry.k === item.k) {
          return existing ? [] : [{ ...entry, k: nextKey, sz: size }];
        }
        if (entry.k === nextKey && existing) return [{ ...entry, q: entry.q + item.q }];
        return [entry];
      });
    });
    setSelectedKeys((current) => {
      if (!current.includes(item.k)) return current;
      return [...new Set([...current.filter((key) => key !== item.k), nextKey])];
    });
  };
  const applyCoupon = (option) => {
    if (selectedSubtotal < option.min) {
      setCouponMessage({ key: 'Add {amount} more to use {coupon}.', params: { amount: money(option.min - selectedSubtotal), coupon: option.code } });
      return;
    }
    setAppliedCoupon(option.code);
    setCouponMessage({ key: '{coupon} applied.', params: { coupon: option.code } });
    setCouponPickerOpen(false);
  };
  const moveSelectedToWishlist = () => {
    const ids = selectedItems.map((item) => item.p.id).filter((id) => !wish.includes(id));
    saveToWishlist(ids);
    removeItems(selectedItems.map((item) => item.k));
  };

  return (
    <main className="shop-page bag-page">
      <header className="bag-page-top">
        <nav className="bag-steps" aria-label={t('Checkout progress')}>
          <span className="is-active">{t('BAG')}</span><i aria-hidden="true">—</i><span>{t('ADDRESS')}</span><i aria-hidden="true">—</i><span>{t('PAYMENT')}</span>
        </nav>
        <span className="genuine-badge"><ShieldCheck size={17} /> {t('100% Genuine')}</span>
      </header>
      {!user && <GuestSyncBanner openLogin={openLogin} />}
      <div className="bag-layout">
        <section className="bag-items-column" aria-label={t('Bag items')}>
          <section className="delivery-pin-card">
            <div>
              <strong>{t('Check delivery time & services')}</strong>
              {pinMessage && <span className={pinMessage.startsWith('Delivery') ? 'pin-success' : 'shop-inline-error'} role="status">{t(pinMessage)}</span>}
            </div>
            {pinExpanded ? (
              <form onSubmit={(event) => {
                event.preventDefault();
                setPinMessage(/^\d{6}$/.test(pin) ? 'Delivery details are available for this PIN.' : 'Enter a valid 6-digit PIN code.');
              }}>
                <input aria-label={t('Delivery PIN code')} inputMode="numeric" maxLength={6} placeholder={t('Enter 6-digit PIN code')} value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, ''))} />
                <button type="submit">{t('CHECK')}</button>
              </form>
            ) : <button type="button" onClick={() => setPinExpanded(true)}>{t('ENTER PIN CODE')}</button>}
          </section>
          {cart.length === 0 ? (
            <section className="shop-empty-state bag-empty-state">
              <ShoppingBag size={32} aria-hidden="true" />
              <h1>{t('Your bag is empty')}</h1>
              <p>{t('Discover silk and craft made for your next occasion.')}</p>
              <button type="button" onClick={() => go('cat', {})}>{t('CONTINUE SHOPPING')}</button>
            </section>
          ) : (
            <>
              <div className="bag-bulk-bar">
                <label><input type="checkbox" checked={allSelected} onChange={(event) => setSelectedKeys(event.target.checked ? cartKeys : [])} /><span>{t('{selected}/{total} ITEMS SELECTED', { selected: selectedItems.length, total: cart.length })}</span></label>
                <button type="button" disabled={!selectedItems.length} onClick={() => removeItems(selectedItems.map((item) => item.k))}><Trash2 size={15} /> {t('REMOVE')}</button>
                <button type="button" disabled={!selectedItems.length} onClick={moveSelectedToWishlist}><Heart size={15} /> {t('MOVE TO WISHLIST')}</button>
              </div>
              <div className="bag-item-list">
                {cart.map((item) => (
                  <BagItem
                    key={item.k}
                    item={item}
                    selected={selectedKeys.includes(item.k)}
                    onSelect={setItemSelected}
                    onRemove={(key) => removeItems([key])}
                    onQuantity={updateQuantity}
                    onSize={updateSize}
                    go={go}
                  />
                ))}
              </div>
            </>
          )}
        </section>
        <aside className="bag-summary-column">
          <section className="bag-coupon-card">
            <div className="bag-card-heading"><div><span className="shop-eyebrow">{t('A LITTLE SOMETHING EXTRA')}</span><h2>{t('COUPONS')}</h2></div><button type="button" onClick={() => setCouponPickerOpen((open) => !open)}>{t(appliedCoupon ? 'CHANGE' : 'APPLY')}</button></div>
            {appliedCoupon && <p className="coupon-applied">{t('{coupon} applied · {message}', { coupon: appliedCoupon, message: couponDiscount ? t('You save {amount}', { amount: money(couponDiscount) }) : t('Minimum order not met') })}</p>}
            {couponMessage && <p className="coupon-message" role="status">{t(couponMessage.key, couponMessage.params)}</p>}
            {couponPickerOpen && (
              <div className="coupon-picker">
                <span>{t('Sample offers available in this demo')}</span>
                {COUPONS.map((option) => (
                  <div className="coupon-option" key={option.code}>
                    <div><strong>{option.code}</strong><small>{t(option.description)}</small></div>
                    <button type="button" onClick={() => applyCoupon(option)}>{t('APPLY')}</button>
                  </div>
                ))}
              </div>
            )}
          </section>
          <section className="bag-support-card">
            <label className="support-check"><input type="checkbox" checked={supportEnabled} onChange={(event) => setSupportEnabled(event.target.checked)} /><span><strong>{t('Support our craft')}</strong><small>{t('Add a small contribution to support local artisans.')}</small></span></label>
            {supportEnabled && <div className="support-amounts" aria-label={t('Choose contribution amount')}>{[10, 20, 50, 100].map((amount) => <button type="button" key={amount} className={supportAmount === amount ? 'is-active' : ''} aria-pressed={supportAmount === amount} onClick={() => setSupportAmount(amount)}>{money(amount)}</button>)}</div>}
          </section>
          <section className="bag-price-card">
            <h2>{t('PRICE DETAILS')} <span>({t(selectedItems.length === 1 ? '{count} item' : '{count} items', { count: selectedItems.length })})</span></h2>
            <dl>
              <div><dt>{t('Total MRP')}</dt><dd>{money(selectedMrp)}</dd></div>
              <div><dt>{t('Discount on MRP')}</dt><dd className="price-saving">−{money(selectedMrp - selectedSubtotal)}</dd></div>
              <div><dt>{t('Coupon Discount')}</dt><dd>{couponDiscount ? `−${money(couponDiscount)}` : money(0)}</dd></div>
              <div><dt>{t('Shipping')}</dt><dd>{shipping ? money(shipping) : t('Free')}</dd></div>
              <div className="platform-fee-row"><dt>{t('Platform Fee')} <button type="button" aria-expanded={platformInfoOpen} onClick={() => setPlatformInfoOpen((open) => !open)}>{t('Know More')}</button>{platformInfoOpen && <span className="platform-info">{t('No platform fee is charged by Sri Nila Silks.')}</span>}</dt><dd>{money(platformFee)}</dd></div>
              {support > 0 && <div><dt>{t('Craft support')}</dt><dd>{money(support)}</dd></div>}
            </dl>
            <div className="bag-total-row"><strong>{t('Total Amount')}</strong><b>{money(total)}</b></div>
            <p className="bag-terms">{t('By placing your order, you agree to Sri Nila Silks’')} <a href="/pages/terms">{t('Terms')}</a> {t('and')} <a href="/pages/privacy">{t('Privacy Policy.')}</a></p>
            <button
              type="button"
              className="place-order-button"
              disabled={!selectedItems.length}
              onClick={() => startCheckout(selectedItems.map((item) => item.k), {
                sub: selectedMrp,
                disc: selectedMrp - selectedSubtotal,
                ship: shipping,
                couponDiscount,
                platformFee,
                support,
                total,
              })}
            >{t('PLACE ORDER')}</button>
          </section>
        </aside>
      </div>
    </main>
  );
}

export function ShopToast({ toast, dismiss, go }) {
  const { t } = useLanguage();
  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(dismiss, 4200);
    return () => window.clearTimeout(timeout);
  }, [toast, dismiss]);
  if (!toast) return null;
  const wishlistToast = toast.type === 'wishlist';
  const destination = wishlistToast ? 'wish' : 'cart';

  return (
    <aside className={`shop-toast${wishlistToast ? ' is-wishlist' : ''}`} role="status" aria-live="polite">
      {toast.product && imageFor(toast.product) && <img src={imageFor(toast.product)} alt="" />}
      <div className="shop-toast-copy">
        <strong>{t(toast.messageKey || toast.message)}</strong>
        <button type="button" onClick={() => { dismiss(); go(destination); }}>{wishlistToast ? t('VIEW WISHLIST') : t('GO TO BAG →')}</button>
      </div>
      <button type="button" className="shop-toast-close" onClick={dismiss} aria-label={t('Dismiss notification')}><X size={16} /></button>
    </aside>
  );
}

export function LoginModal({ close }) {
  const { t } = useLanguage();
  const [mobile, setMobile] = useState('');
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [close]);

  return (
    <div className="guest-login-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && close()}>
      <section className="guest-login-modal" role="dialog" aria-modal="true" aria-labelledby="guest-login-title">
        <button type="button" className="guest-login-close" onClick={close} aria-label={t('Close login')}><X size={19} /></button>
        <span className="shop-eyebrow">{t('SRI NILA SILKS')}</span>
        <h2 id="guest-login-title">{t('Sync your favourites')}</h2>
        <p>{t('Your bag and wishlist are already saved on this device. Sign-in can help sync them across visits.')}</p>
        <label className="guest-mobile-label">{t('Mobile number')}
          <span className="guest-mobile-input"><b>+91</b><input inputMode="numeric" autoComplete="tel-national" maxLength={10} value={mobile} onChange={(event) => setMobile(event.target.value.replace(/\D/g, ''))} placeholder={t('10-digit mobile number')} /></span>
        </label>
        <label className="guest-consent"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} /><span>{t('I agree to be contacted about my account and saved items.')}</span></label>
        {message && <p className="guest-login-message" role="status">{t(message)}</p>}
        <button type="button" className="guest-login-continue" disabled={mobile.length !== 10 || !consent} onClick={() => setMessage('OTP sign-in is not connected yet. Your items remain saved on this device.')}>{t('CONTINUE')}</button>
        <small>{t('Guest checkout remains available. No login is required to save items or shop.')}</small>
      </section>
    </div>
  );
}
