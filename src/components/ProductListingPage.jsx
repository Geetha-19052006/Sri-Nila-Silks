import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Heart, Search, SlidersHorizontal, X } from 'lucide-react';
import { CATS } from '../data/categories.js';
import { PH, PRODUCT_COLOR_BUCKETS, normalizeProductColor, productImageFor, productMatchesSearch, productSearchScore } from '../data/products.js';
import { localizeCatalogText, localizeSize, useLanguage } from '../i18n/LanguageContext.jsx';
import './ProductListingPage.css';

const CATEGORY_FILTERS = [
  { id: 'sarees', label: 'Sarees', categories: ['sarees'] },
  { id: 'kurta-sets', label: 'Kurta Sets', categories: ['salwar'] },
  { id: 'salwar', label: 'Salwar Suits', categories: ['salwar'] },
  { id: 'lehengas', label: 'Lehengas', categories: ['lehengas'] },
  { id: 'kurtis', label: 'Kurtis', categories: ['kurtis'] },
  { id: 'kids', label: 'Kids Collection', categories: CATS.filter((item) => item.id.startsWith('kids-')).map((item) => item.id) },
  { id: 'handbags', label: 'Handbags', categories: ['handbags'] },
  { id: 'bedcovers', label: 'Bed Covers', categories: ['bedcovers'] },
  { id: 'bottles', label: 'Bottles', categories: ['bottles'] },
  { id: 'lounge-wear', label: 'Lounge Wear', categories: ['lounge-wear'] },
];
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
const COLORS = PRODUCT_COLOR_BUCKETS.map((label) => ({ label, hex: COLOR_SWATCHES[label] }));
const DISCOUNTS = [10, 20, 30, 50];
const formatRupees = (value) => `${String.fromCharCode(8377)}${Number(value || 0).toLocaleString('en-IN')}`;
const normalizeColor = (value) => normalizeProductColor(value);
const getBalancedColumns = (count) => {
  if (count < 3) return 3;
  return [3, 4, 5].reduce((best, columns) => {
    const remainder = count % columns;
    const score = remainder === 0 ? 0 : remainder >= 3 ? 1 : remainder;
    const bestRemainder = count % best;
    const bestScore = bestRemainder === 0 ? 0 : bestRemainder >= 3 ? 1 : bestRemainder;
    return score < bestScore || (score === bestScore && columns > best) ? columns : best;
  }, 3);
};

function ProductImage({ product }) {
  const { t } = useLanguage();
  const first = productImageFor(product);
  const fallback = PH.cat[product.cat] || first;
  const [source, setSource] = useState(first || fallback || '');
  const [fallbackUsed, setFallbackUsed] = useState(false);
  useEffect(() => { setSource(first || fallback || ''); setFallbackUsed(false); }, [first, fallback]);
  const handleError = () => {
    if (!fallbackUsed && fallback && fallback !== source) { setSource(fallback); setFallbackUsed(true); }
    else setSource('');
  };
  const productName = localizeCatalogText(product.name, t);
  return source ? <img src={source} alt={productName} loading="lazy" onError={handleError} /> : <div className="plp-image-placeholder" aria-label={`${productName} ${t('Product image unavailable')}`} />;
}

function ProductCard({ product, go, wish, requestWishlist, add, setQuickView }) {
  const { t } = useLanguage();
  const saved = wish.includes(product.id);
  const productName = localizeCatalogText(product.name, t);
  const [selectedSize, setSelectedSize] = useState(product.sizes?.length === 1 ? product.sizes[0] : '');
  const [sizeError, setSizeError] = useState(false);
  const [addedToBag, setAddedToBag] = useState(false);
  const addToBag = () => {
    if (product.sizes?.length && !selectedSize) {
      setSizeError(true);
      return;
    }
    if (add(product, product.colors?.[0], selectedSize)) {
      setAddedToBag(true);
      setSizeError(false);
    }
  };
  return (
    <article className="plp-product-card">
      <div className="plp-product-image">
        <button className="plp-product-image-link" type="button" onClick={() => go('product', { id: product.id })} aria-label={t('View {product}', { product: productName })}><ProductImage product={product} /></button>
        {product.new ? <span className="plp-product-badge">{t('NEW')}</span> : product.sold > 70 ? <span className="plp-product-badge">{t('BESTSELLER')}</span> : null}
        <span className="plp-rating">{product.rating} <span aria-hidden="true">&#9733;</span> <i>|</i> {product.sold}</span>
        <button className="plp-wishlist" type="button" aria-label={saved ? t('Remove {product} from wishlist', { product: productName }) : t('Add to Wishlist')} onClick={() => requestWishlist(product.id)}><Heart size={17} fill={saved ? 'currentColor' : 'none'} /></button>
        <div className="plp-product-actions">
          <button type="button" onClick={addedToBag ? () => go('cart') : addToBag} disabled={!product.stock}>{product.stock ? addedToBag ? t('GO TO BAG →') : t('ADD TO BAG') : t('SOLD OUT')}</button>
          <button type="button" onClick={() => setQuickView(product)}>{t('QUICK VIEW')}</button>
        </div>
      </div>
      <div className="plp-product-copy">
        <button className="plp-product-name" type="button" title={productName} onClick={() => go('product', { id: product.id })}>{productName}</button>
        <span className="plp-product-subtitle">{localizeCatalogText(product.sub, t)}</span>
        {product.sizes?.length > 1 && (
          <div className={`plp-card-sizes${sizeError ? ' has-error' : ''}`} aria-label={t('Choose a size for {product}', { product: productName })}>
            {product.sizes.map((size) => <button type="button" key={size} className={selectedSize === size ? 'is-active' : ''} aria-pressed={selectedSize === size} onClick={() => { setSelectedSize(size); setSizeError(false); }}>{localizeSize(size,t)}</button>)}
          </div>
        )}
        {sizeError && <span className="plp-card-size-error" role="alert">{t('Please select a size')}</span>}
        <div className="plp-product-price"><b>{formatRupees(product.price)}</b><s>{formatRupees(product.mrp)}</s><em>({product.off}% {t('OFF')})</em></div>
        <button type="button" className="plp-card-add" disabled={!product.stock} onClick={addedToBag ? () => go('cart') : addToBag}>{product.stock ? addedToBag ? t('GO TO BAG →') : t('ADD TO BAG') : t('SOLD OUT')}</button>
      </div>
    </article>
  );
}

export function ProductListingPage({ r, products, go, wish, requestWishlist, add, setQuickView }) {
  const { t } = useLanguage();
  const routeCategoryFilter = CATEGORY_FILTERS.find((item) => item.id === r.cat) || CATEGORY_FILTERS.find((item) => item.categories.includes(r.cat));
  const [categories, setCategories] = useState(r.cat && r.cat !== 'women' ? [routeCategoryFilter?.id || r.cat] : []);
  const [brands, setBrands] = useState(r.brand ? [r.brand] : []);
  const [maxPrice, setMaxPrice] = useState(15000);
  const [selectedColors, setSelectedColors] = useState((r.colors || []).map(normalizeColor).filter(Boolean));
  const [discount, setDiscount] = useState(0);
  const [size, setSize] = useState('');
  const [fabric, setFabric] = useState('');
  const [sort, setSort] = useState('recommended');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState('');
  const [brandSearch, setBrandSearch] = useState('');
  const [showAllCategories, setShowAllCategories] = useState(false);

  const categoryCounts = useMemo(() => CATEGORY_FILTERS.map((item) => ({ ...item, count: products.filter((product) => item.categories.includes(product.cat)).length })).filter((item) => item.count > 0), [products]);
  const scopedCategoryCounts = useMemo(() => {
    const brandCategories = [...new Set(products.filter((product) => brands.includes(product.brand)).map((product) => product.cat))];
    const context = r.cat || (brandCategories.length === 1 ? brandCategories[0] : undefined);
    let options = CATEGORY_FILTERS;
    let contextCategories = null;

    if (context === 'sarees') {
      const subcategories = [...new Set(products.filter((product) => product.cat === 'sarees').map((product) => product.sub))];
      options = [
        CATEGORY_FILTERS.find((item) => item.id === 'sarees'),
        ...subcategories.map((sub) => ({ id: `saree-sub:${sub}`, label: sub, categories: ['sarees'], subcategory: sub })),
      ];
      contextCategories = ['sarees'];
    } else if (context === 'kurtis') {
      options = [
        CATEGORY_FILTERS.find((item) => item.id === 'kurta-sets'),
        { ...CATEGORY_FILTERS.find((item) => item.id === 'kurtis'), label: 'Kurtas' },
      ];
      contextCategories = ['salwar', 'kurtis'];
    } else if (context === 'salwar' || context === 'kurta-sets') {
      options = [
        CATEGORY_FILTERS.find((item) => item.id === 'salwar'),
        { id: 'suit-sets', label: 'Suit Sets', categories: ['salwar'], subcategory: 'Suit Sets' },
      ];
      contextCategories = ['salwar'];
    } else if (context === 'kids' || context?.startsWith('kids-')) {
      const kids = CATS.filter((item) => item.id.startsWith('kids-'));
      options = [
        CATEGORY_FILTERS.find((item) => item.id === 'kids'),
        ...kids.map((item) => ({ id: item.id, label: item.n, categories: [item.id] })),
      ];
      contextCategories = kids.map((item) => item.id);
    } else if (context && context !== 'women') {
      options = CATEGORY_FILTERS.filter((item) => item.categories.includes(context));
      contextCategories = [context];
    }

    return options.filter(Boolean).map((item) => ({
      ...item,
      count: products.filter((product) => {
        const inContext = !contextCategories || contextCategories.includes(product.cat);
        const matchesFacet = item.subcategory
          ? product.cat === item.categories[0] && product.sub === item.subcategory
          : item.categories.includes(product.cat);
        return inContext && matchesFacet;
      }).length,
    })).filter((item) => item.count > 0);
  }, [products, r.cat, brands]);
  const activeCategoryProducts = useMemo(() => {
    const categoryIds = categories.flatMap((id) => CATEGORY_FILTERS.find((item) => item.id === id)?.categories || [id]);
    return products.filter((product) => (
      (!categoryIds.length || categoryIds.includes(product.cat)) &&
      (!r.cat?.startsWith('kids-') || product.cat === r.cat) &&
      (!r.sub || product.sub === r.sub)
    ));
  }, [products, categories, r.cat, r.sub]);
  const brandCounts = useMemo(() => {
    const counts = new Map();
    activeCategoryProducts.forEach((product) => {
      const brand = typeof product.brand === 'string' ? product.brand.trim() : '';
      if (brand) counts.set(brand, (counts.get(brand) || 0) + 1);
    });
    return [...counts].map(([brand, count]) => ({ id: brand, label: brand, count })).sort((a, b) => a.label.localeCompare(b.label));
  }, [activeCategoryProducts]);
  const availableSizes = useMemo(() => [...new Set(products.flatMap((product) => product.sizes || []))].sort(), [products]);
  const fabricOccasions = useMemo(() => [...new Set(products.flatMap((product) => [product.mat, product.sub]).filter(Boolean))].sort(), [products]);

  const syncRoute = (nextCategory, nextBrand, nextColors = selectedColors) => go('cat', {
    ...(nextCategory ? { cat: nextCategory } : {}),
    ...(nextBrand ? { brand: nextBrand } : {}),
    ...(nextCategory === r.cat && r.sub ? { sub: r.sub } : {}),
    ...(r.q ? { q: r.q } : {}),
    ...(r.newOnly ? { newOnly: true } : {}),
    ...(r.offers ? { offers: true } : {}),
    colors: nextColors,
  });
  const toggleCategory = (id) => {
    const next = categories.includes(id) ? [] : [id];
    setCategories(next);
    syncRoute(next[0], brands[0], selectedColors);
  };
  const toggleCategoryFacet = (item) => {
    if (item.subcategory && item.id.startsWith('saree-sub:')) {
      go('cat', { cat: 'sarees', brand: brands[0], colors: selectedColors, ...(r.sub === item.subcategory ? {} : { sub: item.subcategory }) });
      return;
    }
    if (item.id.startsWith('kids-')) {
      go('cat', { cat: r.cat === item.id ? 'kids' : item.id, brand: brands[0], colors: selectedColors });
      return;
    }
    if (item.id === 'suit-sets') return;
    toggleCategory(item.id);
  };
  const toggleBrand = (brand) => {
    const next = brands.includes(brand) ? [] : [brand];
    setBrands(next);
    syncRoute(categories[0] || (r.cat === 'women' ? undefined : r.cat), next[0], selectedColors);
  };
  const toggleColor = (color) => {
    const normalized = normalizeColor(color);
    const next = selectedColors.includes(normalized) ? selectedColors.filter((item) => item !== normalized) : [...selectedColors, normalized];
    setSelectedColors(next);
    syncRoute(categories[0] || (r.cat === 'women' ? undefined : r.cat), brands[0], next);
  };
  const hasActiveFilters = categories.length > 0 || brands.length > 0 || maxPrice < 15000 || selectedColors.length > 0 || discount > 0 || Boolean(size) || Boolean(fabric) || Boolean(r.q) || Boolean(r.newOnly) || Boolean(r.offers);
  const resetFilters = () => { setCategories([]); setBrands([]); setMaxPrice(15000); setSelectedColors([]); setDiscount(0); setSize(''); setFabric(''); if (r.cat || r.brand || r.sub || r.q || r.newOnly || r.offers || selectedColors.length) go('cat', {}); };

  const categoryIds = categories.flatMap((id) => CATEGORY_FILTERS.find((item) => item.id === id)?.categories || [id]);
  const selectedColorValues = selectedColors;
  let results = products.filter((product) => {
    const matchBrand = !brands.length || brands.includes(product.brand);
    const matchCategory = !categories.length || categoryIds.includes(product.cat);
    const productColor = normalizeColor(product.colorBucket);
    return matchBrand && matchCategory && (!r.cat?.startsWith('kids-') || product.cat === r.cat) && (!r.sub || product.sub === r.sub) && (!r.newOnly || product.new) && (!r.offers || product.off >= 25) && (!r.q || productMatchesSearch(product, r.q)) && product.price <= maxPrice && (!selectedColorValues.length || selectedColorValues.includes(productColor)) && (!size || product.sizes?.includes(size)) && (!fabric || product.mat === fabric || product.sub === fabric) && product.off >= discount;
  });
  const sorters = { recommended: (a, b) => b.sold - a.sold, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, discount: (a, b) => b.off - a.off, rating: (a, b) => Number(b.rating) - Number(a.rating) };
  results = [...results].sort((a, b) => (r.q ? productSearchScore(b, r.q) - productSearchScore(a, r.q) : 0) || sorters[sort](a, b));
  const selectedBrand = brands.length === 1 ? brands[0] : null;
  const selectedCategoryNames = categories.map((id) => CATEGORY_FILTERS.find((item) => item.id === id)?.label).filter(Boolean);
  const routeCategoryName = r.cat === 'women' ? 'Women Clothing' : CATS.find((item) => item.id === r.cat)?.n;
  const titleName = selectedBrand || routeCategoryName || (selectedCategoryNames.length === 1 ? selectedCategoryNames[0] : selectedCategoryNames.length ? 'Selected Collections' : r.q ? `Search: ${r.q}` : r.newOnly ? 'New Arrivals' : r.offers ? 'Biggest Deals' : 'All Collections');
  const title = `${localizeCatalogText(titleName, t)} ${String.fromCharCode(8212)} ${t('{count} items', { count: results.length })}`;
  const scoped = Boolean((r.cat && r.cat !== 'women') || r.brand);
  const categoryOptions = (showAllCategories ? categoryCounts : scopedCategoryCounts)
    .filter((item) => item.label.toLowerCase().includes(categorySearch.toLowerCase()));
  const hasOutsideCategories = scoped && categoryCounts.some((item) => !scopedCategoryCounts.some((scopedItem) => scopedItem.id === item.id));
  const visibleBrands = brandCounts.filter((item) => item.label.toLowerCase().includes(brandSearch.toLowerCase()));
  const colorFacetProducts = activeCategoryProducts.filter((product) => !brands.length || brands.includes(product.brand));
  const colorCounts = COLORS.map((color) => ({ ...color, count: colorFacetProducts.filter((product) => normalizeColor(product.colorBucket) === color.label).length })).filter((color) => color.count > 0);
  const productGridStyle = {
    '--plp-columns-sm': Math.min(3, getBalancedColumns(results.length)),
    '--plp-columns-lg': Math.min(4, getBalancedColumns(results.length)),
    '--plp-columns-xl': getBalancedColumns(results.length),
  };
  const activeFilterPills = [
    ...categories.map((id) => ({
      key: `category-${id}`,
      label: t(CATEGORY_FILTERS.find((item) => item.id === id)?.label || CATS.find((item) => item.id === id)?.n || id),
      remove: () => {
        const next = categories.filter((item) => item !== id);
        setCategories(next);
        syncRoute(next[0], brands[0], selectedColors);
      },
    })),
    ...brands.map((brand) => ({
      key: `brand-${brand}`,
      label: brand,
      remove: () => {
        const next = brands.filter((item) => item !== brand);
        setBrands(next);
        syncRoute(categories[0] || (r.cat === 'women' ? undefined : r.cat), next[0], selectedColors);
      },
    })),
    ...selectedColors.map((color) => ({
      key: `color-${color}`,
      label: t(color),
      remove: () => {
        const next = selectedColors.filter((item) => item !== color);
        setSelectedColors(next);
        syncRoute(categories[0] || (r.cat === 'women' ? undefined : r.cat), brands[0], next);
      },
    })),
    ...(size ? [{ key: 'size', label: t('Size: {size}', { size }), remove: () => setSize('') }] : []),
    ...(fabric ? [{ key: 'fabric', label: t(fabric), remove: () => setFabric('') }] : []),
    ...(discount ? [{ key: 'discount', label: t('{discount}%+ off', { discount }), remove: () => setDiscount(0) }] : []),
    ...(maxPrice < 15000 ? [{ key: 'price', label: t('Up to {price}', { price: formatRupees(maxPrice) }), remove: () => setMaxPrice(15000) }] : []),
    ...(r.sub ? [{ key: 'subcategory', label: t(r.sub), remove: () => go('cat', { cat: categories[0] || r.cat, brand: brands[0], colors: selectedColors }) }] : []),
  ];

  const filtersContent = (
    <>
      <div className="plp-sidebar-heading"><h2>{t('FILTERS')}</h2><button type="button" onClick={() => setDrawerOpen(false)} aria-label={t('Close filters')}><X size={19} /></button></div>
      <section className="plp-filter-section"><div className="plp-filter-heading-row"><h3>{t('CATEGORIES')}</h3><Search size={14} /></div><label className="plp-category-search"><input value={categorySearch} onChange={(event) => setCategorySearch(event.target.value)} placeholder={t('Search categories')} aria-label={t('Search categories')} /></label><div className="plp-check-list">{categoryOptions.map((item) => <label key={item.id} className="plp-check-row"><input type="checkbox" checked={categories.includes(item.id) || r.cat === item.id || Boolean(item.subcategory && r.sub === item.subcategory)} onChange={() => toggleCategoryFacet(item)} /><span>{t(item.label)}</span><small>({item.count})</small></label>)}</div>{!categorySearch && hasOutsideCategories && <button className="plp-more-toggle" type="button" onClick={() => setShowAllCategories((value) => !value)}>{t(showAllCategories ? 'Show contextual categories' : 'Show all categories')}</button>}</section>
      <section className="plp-filter-section"><div className="plp-filter-heading-row"><h3>{t('BRAND')}</h3><Search size={14} /></div><label className="plp-category-search"><input value={brandSearch} onChange={(event) => setBrandSearch(event.target.value)} placeholder={t('Search brands')} aria-label={t('Search brands')} /></label><div className="plp-check-list">{visibleBrands.map((item) => <label key={item.id} className="plp-check-row"><input type="checkbox" checked={brands.includes(item.id)} onChange={() => toggleBrand(item.id)} /><span>{t(item.label)}</span><small>({item.count})</small></label>)}</div></section>
      <section className="plp-filter-section"><div className="plp-filter-heading-row"><h3>{t('PRICE')}</h3></div><input className="plp-price-slider" type="range" min="0" max="10000" step="100" value={Math.min(maxPrice, 10000)} onChange={(event) => setMaxPrice(Number(event.target.value))} aria-label={t('Maximum price')} /><div className="plp-price-range"><span>{formatRupees(0)} - {maxPrice >= 10000 ? `${formatRupees(10000)}+` : formatRupees(maxPrice)}</span></div></section>
      <section className="plp-filter-section"><h3>{t('COLOR')}</h3><div className="plp-color-list">{colorCounts.map((color) => <label key={color.label} className={`plp-check-row plp-color-row${selectedColors.includes(color.label) ? ' is-selected' : ''}`}><input type="checkbox" checked={selectedColors.includes(color.label)} onChange={() => toggleColor(color.label)} /><i className="plp-color-swatch" style={{ background: color.hex }} /><span>{t(color.label)}</span><small>({color.count})</small></label>)}</div></section>
      <section className="plp-filter-section"><h3>{t('DISCOUNT RANGE')}</h3><div className="plp-radio-list">{DISCOUNTS.map((value) => <label key={value}><input type="radio" name="plp-discount" checked={discount === value} onChange={() => setDiscount(discount === value ? 0 : value)} /><span>{t('{discount}% and above',{discount:value})}</span></label>)}</div></section>
      <button className="plp-drawer-apply" type="button" onClick={() => setDrawerOpen(false)}>{t('Show {count} items', { count: results.length })}</button>
    </>
  );

  return (
    <main className="plp-page">
      <div className="plp-heading">
        <div className="plp-breadcrumb"><button type="button" onClick={() => go('home')}>{t('Home')}</button><span>/</span><span>{localizeCatalogText(titleName, t)}</span></div>
        <h1>{title}</h1>
      </div>
      <div className="plp-toolbar">
        <button className="plp-mobile-filter-button" type="button" onClick={() => setDrawerOpen(true)}><SlidersHorizontal size={15} />{t('FILTERS')}</button>
        <div className="plp-filter-toolbar-label"><strong>{t('FILTERS')}</strong>{hasActiveFilters && <button type="button" onClick={resetFilters}>{t('CLEAR ALL')}</button>}</div>
        <div className="plp-quick-filters">
          <label><select aria-label={t('Filter by bundles')}><option value="">{t('Bundles')} &#8964;</option><option value="single">{t('Single')}</option><option value="multi">{t('Multi-pack')}</option></select></label>
          <label><select aria-label={t('Filter by country of origin')}><option value="">{t('Country of Origin')} &#8964;</option><option value="india">{t('India')}</option></select></label>
          <label><select aria-label={t('Filter by size')} value={size} onChange={(event) => setSize(event.target.value)}><option value="">{t('Size')} &#8964;</option>{availableSizes.map((item) => <option key={item} value={item}>{localizeSize(item,t)}</option>)}</select></label>
        </div>
        <label className="plp-sort">{t('Sort by')} : <select aria-label={t('Sort products')} value={sort} onChange={(event) => setSort(event.target.value)}><option value="recommended">{t('Recommended')}</option><option value="low">{t('Price: Low to High')}</option><option value="high">{t('Price: High to Low')}</option><option value="discount">{t('Discount')}</option><option value="rating">{t('Rating')}</option></select><ChevronDown size={14} aria-hidden="true" /></label>
      </div>
      {activeFilterPills.length > 0 && <div className="plp-active-filters" aria-label={t('Active filters')}>{activeFilterPills.map((filter) => <span className="plp-active-filter" key={filter.key}>{filter.label}<button type="button" aria-label={t('Remove {filter} filter', { filter: filter.label })} onClick={filter.remove}>×</button></span>)}<button className="plp-clear-filters" type="button" onClick={resetFilters}>{t('Clear all')}</button></div>}
      <div className={`plp-overlay${drawerOpen ? ' is-open' : ''}`} onClick={() => setDrawerOpen(false)} />
      <div className="plp-layout">
        <aside className={`plp-sidebar${drawerOpen ? ' is-open' : ''}`} aria-label={t('Product filters')}>{filtersContent}</aside>
        <section className="plp-results" aria-label={t('{title} product listing', { title: localizeCatalogText(titleName,t) })}>
          <div className="plp-result-count"><span>{t('{count} items', { count: results.length })}</span><span>{t('Curated for your next occasion')}</span></div>
          {results.length ? <div className="plp-product-grid" style={productGridStyle}>{results.map((product) => <ProductCard key={product.id} product={product} go={go} wish={wish} requestWishlist={requestWishlist} add={add} setQuickView={setQuickView} />)}</div> : <div className="plp-empty"><span>{t('THE EDIT IS WAITING')}</span><h2>{t('No styles match these filters')}</h2><p>{t('Clear your filters to explore the full Sri Nila Silks collection.')}</p><button type="button" onClick={resetFilters}>{t('Reset Filters')}</button></div>}
        </section>
      </div>
    </main>
  );
}
