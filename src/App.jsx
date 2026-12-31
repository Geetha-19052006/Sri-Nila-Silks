import {useState,useEffect,useRef,createContext,useContext,useCallback} from 'react';
import {useLocation,useNavigate} from 'react-router-dom';
import './styles/global.css';
import './styles/checkout.css';
import './styles/auth.css';
import './components/Footer.css';
import {CartDrawer} from './components/CartDrawer.jsx';
import {QuickView} from './components/QuickView.jsx';
import {BagPage, LoginModal, ShopToast, WishlistPage} from './components/ShoppingExperience.jsx';
import {Search,UserRound,Heart,ShoppingBag,Menu,ChevronDown,ChevronUp,X,ArrowUpRight,ArrowLeft,ArrowRight,Phone,Info as InfoIcon,Mail,MapPin,Clock3,Video,Check,ShieldCheck,LockKeyhole,RotateCcw,Truck} from 'lucide-react';
import {CATS,KIDS_CATS} from './data/categories.js';
import {makeProducts,PH,brandForProduct,productMatchesSearch,productSearchScore,syncProductCatalogFields} from './data/products.js';
import {BRAND_COLLECTIONS} from './data/brandCollections.js';
import {heroSlides} from './data/heroSlides';
import {TrendingVideos} from './components/TrendingVideos';
import {ExploreTopBrands} from './components/ExploreTopBrands';
import {CategoriesToBag} from './components/CategoriesToBag';
import {CollectionsSection} from './components/CollectionsSection';
import {ProductListingPage} from './components/ProductListingPage.jsx';
import {ProductDetailPage} from './components/ProductDetailPage.jsx';
import {VideoCallShopping} from './components/VideoCallShopping';
import {ReelsShowcase} from './components/ReelsShowcase';
import {ClientReviews} from './components/ClientReviews';
import {localizeCatalogText,localizeSize,useLanguage} from './i18n/LanguageContext.jsx';
const Ctx=createContext();const useS=()=>useContext(Ctx);
const ensureProductBrand=product=>{const brand=typeof product.brand==='string'?product.brand.trim():'';const isCollection=BRAND_COLLECTIONS.some(item=>item.title.toLowerCase()===brand.toLowerCase()||item.slug===brand.toLowerCase())||CATS.some(item=>item.n.toLowerCase()===brand.toLowerCase());return syncProductCatalogFields({...product,brand:brand&&!isCollection?brand:brandForProduct(product)})};
const useLS=(k,d)=>{const[v,s]=useState(()=>{try{const stored=JSON.parse(localStorage.getItem(k))??d;return k==='sns_products3'&&Array.isArray(stored)?stored.map(ensureProductBrand):stored}catch(e){return d}});const setValue=useCallback(updater=>s(current=>{const next=typeof updater==='function'?updater(current):updater;return k==='sns_products3'&&Array.isArray(next)?next.map(ensureProductBrand):next}),[k]);useEffect(()=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},[k,v]);return[v,setValue]};
const catOf=id=>CATS.find(c=>c.id===id);const rs=n=>String.fromCharCode(0x20B9)+Number(n||0).toLocaleString('en-IN');
function Pic({p,c,idx=0}){
const{t}=useLanguage();
const category=c||catOf(p.cat);
const images=PH.items[category.id]||[];
let source=null;
if(p&&images.length){const position=Math.abs(p.id-1)%images.length;source=images[(position+idx)%images.length]}
else if(p)source=PH.cat[category.id]||null;
else source=PH.cat[category.id]||images[0]||null;
const fallback=PH.cat[category.id]||null;
const[failed,setFailed]=useState(false);
useEffect(()=>setFailed(false),[source]);
const chosen=failed?(source===fallback?null:fallback):source;
return chosen?<img src={chosen} alt={p?localizeCatalogText(p.name,t):t(category.n)} loading="lazy" onError={()=>setFailed(true)}/>:<div className="pic">{t(category.n)}</div>;
}
function Card({p}){
const{t}=useLanguage();
const{go,wish,requestWishlist,add,setQuickView}=useS();
const saved=wish.includes(p.id);
const[size,setSize]=useState(p.sizes?.length===1?p.sizes[0]:'');
const[sizeError,setSizeError]=useState(false);
const[addedToBag,setAddedToBag]=useState(false);
const addToBag=()=>{
if(p.sizes?.length&&!size){setSizeError(true);return}
if(add(p,p.colors?.[0],size)){setAddedToBag(true);setSizeError(false)}
};
return <article className="card">
<div className="product-visual">
<span className="tag">{p.off}% off</span>
<button className="wl" onClick={()=>requestWishlist(p.id)} aria-label={saved?t('Remove {product} from wishlist',{product:localizeCatalogText(p.name,t)}):t('Add to Wishlist')}><Heart size={18} fill={saved?'currentColor':'none'}/></button>
<button className="quick-view" onClick={()=>setQuickView(p)}>{t('Quick view')}</button>
<div className="img" onClick={()=>go('product',{id:p.id})}><Pic p={p}/></div>
</div>
<div className="cb">
<span className="product-brand">SRI NILA SILKS</span>
<button className="product-title" onClick={()=>go('product',{id:p.id})}>{localizeCatalogText(p.name,t)}</button>
{p.sizes?.length>1&&<div className={`home-card-sizes${sizeError?' has-error':''}`}>{p.sizes.map(value=><button type="button" key={value} className={size===value?'is-active':''} aria-pressed={size===value} onClick={()=>{setSize(value);setSizeError(false)}}>{value}</button>)}</div>}
{sizeError&&<span className="shop-inline-error" role="alert">{t('Please select a size')}</span>}
<div className="pr"><b>{rs(p.price)}</b><s>{rs(p.mrp)}</s><em>{p.off}% {t('off')}</em></div>
<button className="btn add-button" disabled={!p.stock} onClick={addedToBag?()=>go('cart'):addToBag}>{p.stock?addedToBag?t('GO TO BAG →'):t('Add to Bag'):t('Sold out')}</button>
</div>
</article>;
}
const Row=({list})=><div className="grid product-grid">{list.map(p=><Card key={p.id} p={p}/>)}</div>;
function MegaMenu({label,columns,active,onToggle,onNavigate}){return <div className="nav-item"><button className="nav-trigger" onClick={onToggle} aria-expanded={active}>{label}<ChevronDown size={13}/></button><div className={'nav-menu mega-menu'+(active?' nav-menu-open':'')}>{columns.map(([heading,items])=><section className="mega-column" key={heading}><h4>{heading}</h4>{items.map(([name,id])=><button key={id} onClick={()=>onNavigate(id)}>{name}</button>)}</section>)}</div></div>}
function Header({authPage=false}){
const{language,setLanguage,t}=useLanguage();
const{go,cart,wish,user,products,setCartOpen}=useS();
const[q,setQ]=useState('');const[mobileOpen,setMobileOpen]=useState(false);const[activeCategory,setActiveCategory]=useState('');
const count=cart.reduce((sum,item)=>sum+item.q,0);
const categories=[['Sarees','sarees'],['Salwar Suits','salwar'],['Lehengas','lehengas'],['Kurtis','kurtis'],['Kids Collection','kids'],['Handbags','handbags'],['Accessories','accessories'],['Bottles','bottles'],['Bed Covers','bedcovers'],['Lounge Wear','lounge-wear']];
const productSuggestions=q.trim().length>1?products.filter(product=>productMatchesSearch(product,q)).sort((a,b)=>productSearchScore(b,q)-productSearchScore(a,q)):[];const suggestions=q.trim().length>1?[...CATS.filter(c=>c.n.toLowerCase().includes(q.toLowerCase())).map(c=>({text:c.n+' collection',run:()=>go('cat',{cat:c.id})})),...CATS.flatMap(c=>c.s.filter(sub=>sub.toLowerCase().includes(q.toLowerCase())).map(sub=>({text:sub,run:()=>go('cat',{cat:c.id,sub})}))),...productSuggestions.slice(0,4).map(p=>({text:p.name,run:()=>go('product',{id:p.id})}))].slice(0,8):[];
const search=()=>{if(q.trim())go('cat',{q:q.trim()})};
const select=(id,sub)=>{go('cat',{cat:id,...(sub?{sub}:{})});setActiveCategory('');setMobileOpen(false)};
const entriesFor=id=>id==='accessories'?[['Handbags','handbags'],['Kids Accessories','kids-accessories']]:id==='kids'?KIDS_CATS.map(category=>[category.n,category.id]):((catOf(id)?.s||[]).map(label=>[label,id,label]));
return <header className={'site-header'+(authPage?' auth-site-header':'')}>
<div className="utility-bar"><div className="utility-bar-inner"><div className="utility-marquee" aria-label={t('New arrivals are now in store')+'. '+t('Visit us at 71-B Bungalow Street, opposite John Bosco School, Kovilpatti.')+' '+t('Complimentary shipping on orders over ₹2,999')}><div className="utility-marquee-track"><div className="utility-message-group">{t('New arrivals are now in store')} <b aria-hidden="true">&bull;</b> {t('Visit us at 71-B Bungalow Street, opposite John Bosco School, Kovilpatti.')} <b aria-hidden="true">&bull;</b> {t('Complimentary shipping on orders over ₹2,999')} <b aria-hidden="true">&bull;</b></div><div className="utility-message-group" aria-hidden="true">{t('New arrivals are now in store')} <b>&bull;</b> {t('Visit us at 71-B Bungalow Street, opposite John Bosco School, Kovilpatti.')} <b>&bull;</b> {t('Complimentary shipping on orders over ₹2,999')} <b>&bull;</b></div></div></div><div className="utility-links"><a href="tel:7708812955"><Phone size={14}/>77088 12955</a><button type="button" onClick={()=>go('info',{k:'about'})}><InfoIcon size={14}/>{t('About Us')}</button><button type="button" onClick={()=>go('info',{k:'contact'})}><Mail size={14}/>{t('Contact Us')}</button></div></div></div>
<div className="header-main-row">
  <div className="header-main-inner">
    <button type="button" className="header-menu-toggle" aria-label={t(mobileOpen ? 'Close navigation' : 'Open navigation')} aria-expanded={mobileOpen} onClick={() => setMobileOpen((value) => !value)}>{mobileOpen ? <X size={20} /> : <Menu size={20} />}</button>
    <button className="header-brand" onClick={() => go('home')} aria-label={t('Sri Nila Silks home')}><img className="header-brand-emblem" src="/assets/image-109.png" alt="" /><span className="header-brand-name">SRI NILA SILKS<small>KOVILPATTI</small></span></button>
    <div className="header-search">
      <input value={q} placeholder={t('Search sarees, suits, kurtis...')} onChange={(event) => setQ(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && search()} aria-label={t('Search products and collections')} />
      <button type="button" onClick={search} aria-label={t('Search')}><Search size={18} /></button>
      {suggestions.length > 0 && <div className="header-search-suggestions">{suggestions.map((item, index) => <button key={index} onClick={() => { item.run(); setQ(''); setMobileOpen(false); }}>{item.text}</button>)}</div>}
    </div>
    <div className="header-controls">
      <label className="header-language"><span className="sr-only">{t('Choose language')}</span><select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label={t('Choose language')}><option value="en">EN</option><option value="ta">தமிழ்</option></select><ChevronDown size={13} /></label>
      <button className="header-action header-account" onClick={() => user ? go('account') : go('login',{redirectTo:'/account'})} aria-label={t('Account')}><UserRound size={17} /><span>{t('Account')}</span></button>
      <button className="header-action header-wishlist" onClick={() => user ? go('wish') : go('login',{redirectTo:'/wishlist'})} aria-label={`${t('Wishlist')}, ${t('{count} items',{count:wish.length})}`}><Heart size={17} /><span>{t('Wishlist')}</span><b className="header-wishlist-count">{wish.length}</b></button>
      <button className="header-action header-bag" onClick={() => setCartOpen(true)} aria-label={`${t('Bag')}, ${t('{count} items',{count})}`}><ShoppingBag size={17} /><span>{t('Bag')}</span><b className="header-bag-count">{count}</b></button>
    </div>
  </div>
</div>
<nav className={'category-navigation'+(mobileOpen?' category-navigation-open':'')} aria-label={t('Shop categories')}>{categories.map(([label,id])=><div className="category-menu-shell" key={id} onMouseEnter={()=>setActiveCategory(id)} onMouseLeave={()=>setActiveCategory(current=>current===id?'':current)}><div className="category-menu-trigger"><button className="category-nav-link" onClick={()=>id==='accessories'?setActiveCategory(activeCategory===id?'':id):select(id)}>{t(label)}</button><button className="category-nav-chevron" aria-label={t('Show {category} categories',{category:t(label)})} aria-expanded={activeCategory===id} onClick={()=>setActiveCategory(activeCategory===id?'':id)}><ChevronDown size={12}/></button></div><div className={'category-dropdown'+(activeCategory===id?' category-dropdown-open':'')}>{entriesFor(id).map(([sub,categoryId])=><button key={sub} onClick={()=>select(categoryId,categoryId===id?sub:undefined)}>{t(sub)}</button>)}</div></div>)}</nav></header>}function HeroCarousel({go}){
const{t}=useLanguage();
const navigate=useNavigate();const[currentIndex,setCurrentIndex]=useState(0);const[isPaused,setIsPaused]=useState(false);const[timerReset,setTimerReset]=useState(0);const touchStart=useRef(null);const count=heroSlides.length;
useEffect(()=>{if(isPaused)return;const timer=window.setInterval(()=>setCurrentIndex(prev=>(prev+1)%count),3000);return()=>window.clearInterval(timer)},[isPaused,count,timerReset]);
const move=step=>{setCurrentIndex(prev=>(prev+step+count)%count);setTimerReset(value=>value+1)};
const selectSlide=index=>{setCurrentIndex(index);setTimerReset(value=>value+1)};
const swipeStart=event=>{touchStart.current=event.changedTouches[0]?.clientX??null};
const swipeEnd=event=>{const end=event.changedTouches[0]?.clientX??null;const start=touchStart.current;touchStart.current=null;if(start!==null&&end!==null&&Math.abs(end-start)>45)move(start-end>0?1:-1)};
return <section className={'hero-editorial'+(heroSlides[currentIndex].cat==='kids-girls-ethnic'?' hero-editorial-kids-active':'')} aria-label={t('Sri Nila Silks featured collections')} onMouseEnter={()=>setIsPaused(true)} onMouseLeave={()=>setIsPaused(false)} onTouchStart={swipeStart} onTouchEnd={swipeEnd} onTouchCancel={()=>{touchStart.current=null}}>{heroSlides.map((item,i)=><article className={'hero-editorial-slide'+(item.cat==='kids-girls-ethnic'?' hero-editorial-slide--kids':'')+(i===currentIndex?' is-active':'')} key={item.image} style={{backgroundColor:item.cat==='kids-girls-ethnic'?'#f14f55':item.bgHex,'--hero-accent':'#ecd0a4',opacity:i===currentIndex?1:0}}><img src={item.image} alt={localizeCatalogText(item.alt,t)} style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:item.cat==='kids-girls-ethnic'?'contain':'cover',objectPosition:item.cat==='kids-girls-ethnic'?'right center':item.objectPosition||'center 22%',zIndex:0}}/><div className="hero-editorial-overlay"/><div className="hero-editorial-panel"><div className={'hero-editorial-copy'+(i===currentIndex?' is-active':'')}><h1>{t(item.headline)}</h1><p className="hero-editorial-kicker">{t(item.subheadline)}</p><p className="hero-editorial-description">{t(item.description)}</p><button className="hero-editorial-cta" onClick={()=>navigate(item.ctaLink)}>{t(item.ctaText)}<ArrowUpRight size={17}/></button></div></div></article>)}<div className="hero-editorial-arrows"><button type="button" onClick={()=>move(-1)} aria-label={t('Previous slide')}><ArrowLeft size={19}/></button><button type="button" onClick={()=>move(1)} aria-label={t('Next slide')}><ArrowRight size={19}/></button></div><div className="hero-editorial-pagination" aria-label={t('Hero slides')}>{heroSlides.map((item,i)=><button type="button" key={item.subheadline} className={'hero-editorial-dot'+(currentIndex===i?' is-active':'')} aria-label={t('Show slide: {title}',{title:t(item.subheadline)})} aria-current={currentIndex===i?'true':undefined} onClick={()=>selectSlide(i)}><span style={{animationPlayState:isPaused?'paused':'running'}}/></button>)}</div></section>}function Home(){
const{go}=useS();
return <main className="sns-home"><HeroCarousel go={go}/><ExploreTopBrands go={go}/><CategoriesToBag go={go}/><TrendingVideos/><CollectionsSection go={go}/><ReelsShowcase/><VideoCallShopping/><ClientReviews/></main>}function Category({r}){const{go,products,wish,requestWishlist,add,setQuickView}=useS();return <ProductListingPage r={r} products={products} go={go} wish={wish} requestWishlist={requestWishlist} add={add} setQuickView={setQuickView}/>}
function Product({id}){const{go,products,add,toggleWish,wish,setCartOpen}=useS();const p=products.find(item=>item.id===id);const[col,setCol]=useState(p?.colors?.[0]||'');const[size,setSize]=useState(p?.sizes?.[0]||'');const[qty,setQty]=useState(1);const[activeImage,setActiveImage]=useState(0);const[zoom,setZoom]=useState(false);const[pin,setPin]=useState('');const[delivery,setDelivery]=useState(null);if(!p)return <div className="page-wrap empty-results"><h1>Product not found</h1><button className="btn" onClick={()=>go('cat',{})}>Continue shopping</button></div>;const c=catOf(p.cat);const gallery=PH.items[p.cat]?.slice(0,4)||[PH.cat[p.cat]];const specs={sarees:['Fabric','Length','Occasion'],kurtis:['Fabric','Fit','Length'],salwar:['Fabric','Fit','Occasion'],lehengas:['Fabric','Fit','Occasion'],'lounge-wear':['Fabric','Fit','Care'],handbags:['Material','Dimensions','Compartments','Closure type'],bottles:['Capacity','Material','Insulation','Design'],bedcovers:['Fabric','Dimensions','Bed size','Number of pieces'],'kids-girls-ethnic':['Fabric','Fit','Occasion'],'kids-girls-dresses':['Fabric','Fit','Occasion'],'kids-girls-casual':['Fabric','Fit','Occasion'],'kids-girls-party':['Fabric','Fit','Occasion'],'kids-boys-ethnic':['Fabric','Fit','Occasion'],'kids-boys-clothing':['Fabric','Fit','Occasion'],'kids-boys-party':['Fabric','Fit','Occasion'],'kids-accessories':['Material','Design']};const values={Fabric:p.mat,Material:p.mat,Length:p.cat==='sarees'?'5.5 m + blouse':'Regular',Occasion:'Festive / everyday',Fit:'Comfort fit',Care:'Follow care label',Dimensions:p.cat==='handbags'?'30  -  25  -  10 cm':'250  -  220 cm',Compartments:'Multiple sections','Closure type':'Zip',Capacity:'750 ml',Insulation:'12 hrs hot / cold',Design:'Everyday finish','Bed size':'Double','Number of pieces':'3'};const buyNow=()=>{add(p,col,size,qty);setCartOpen(false);go('checkout')};const money=rs(p.price);return <div className="product-page"><div className="breadcrumbs"><button onClick={()=>go('home')}>Home</button><span> - </span><button onClick={()=>go('cat',{cat:c.id})}>{c.n}</button><span> - </span><b>{p.name}</b></div><div className="product-detail-layout"><div className="product-gallery"><div className="gallery-thumbs">{gallery.map((src,i)=><button key={src} className={activeImage===i?'selected':''} onClick={()=>setActiveImage(i)} aria-label={`View image ${i+1}`}><img src={src} alt=""/></button>)}</div><button className={'product-main-image'+(zoom?' image-zoomed':'')} onClick={()=>setZoom(!zoom)} aria-label={zoom?'Zoom out product image':'Zoom in product image'}><Pic p={p} idx={activeImage}/><span className="zoom-hint">{zoom?'Click to zoom out':'Click to zoom'}</span></button></div><section className="product-info"><span className="product-brand">SRI NILA SILKS</span><h1>{p.name}</h1><p className="product-subtitle">{p.sub}  -  {p.mat}</p><div className="product-price"><b>{money}</b><s>{rs(p.mrp)}</s><em>{p.off}% OFF</em></div><div className="product-rule"/><p className="product-description">A thoughtfully selected {p.sub.toLowerCase()} piece from Sri Nila Silks. Finished for comfort and made to bring a little craft to everyday wear and celebration.</p>{p.colors?.length>0&&<div className="detail-choice"><h3>Colour: <b>{col}</b></h3>{p.colors.map(color=><button key={color} className={'chip'+(col===color?' on':'')} onClick={()=>setCol(color)}>{color}</button>)}</div>}{p.sizes?.length>0&&<div className="detail-choice"><h3>Select size: <b>{size}</b></h3>{p.sizes.map(item=><button key={item} className={'chip size-chip'+(size===item?' on':'')} onClick={()=>setSize(item)}>{item}</button>)}</div>}<div className="stock-line"><span className={p.stock?'stock-in':'stock-out'}>{p.stock?'In stock':'Currently unavailable'}</span><span>Sample stock information</span></div><div className="product-actions"><button className="btn" disabled={!p.stock} onClick={()=>add(p,col,size,qty)}>Add to Bag</button><button className="btn btn-outline" onClick={buyNow} disabled={!p.stock}>Buy Now</button><button className="wishlist-detail" onClick={()=>toggleWish(p.id)}><Heart size={18} fill={wish.includes(p.id)?'currentColor':'none'}/> {wish.includes(p.id)?'Saved to Wishlist':'Add to Wishlist'}</button></div><div className="delivery-check"><h3>Check delivery availability</h3><form onSubmit={e=>{e.preventDefault();setDelivery(/^\d{6}$/.test(pin)?true:false)}}><input inputMode="numeric" maxLength={6} value={pin} onChange={e=>{setPin(e.target.value.replace(/\D/g,''));setDelivery(null)}} placeholder="Enter 6-digit PIN code" aria-label="Delivery PIN code"/><button>Check</button></form>{delivery===true&&<p className="delivery-success">Delivery is available for this PIN code in the sample checkout.</p>}{delivery===false&&<p className="delivery-error">Enter a valid 6-digit PIN code.</p>}</div><div className="product-details-copy"><h3>Product details</h3><p>{p.mat}  -  {p.sub}  -  {c.n}</p><table><tbody>{(specs[p.cat]||['Material','Design']).map(label=><tr key={label}><th>{label}</th><td>{values[label]||p.mat}</td></tr>)}</tbody></table></div><div className="product-details-copy"><h3>Customer reviews</h3><p>Verified customer ratings will appear here when available.</p></div></section></div><section className="related-products"><div className="section-heading"><div><span className="eyebrow">MORE TO EXPLORE</span><h2 className="t">Similar products</h2></div></div><Row list={products.filter(item=>item.cat===p.cat&&item.id!==p.id).slice(0,6)}/></section></div>}const totals=(cart,summary={})=>{const sub=cart.reduce((a,i)=>a+i.p.mrp*i.q,0),pay=cart.reduce((a,i)=>a+i.p.price*i.q,0),ship=pay>0&&pay<2999?99:0,couponDiscount=Math.min(Number(summary.couponDiscount)||0,pay),platformFee=Number(summary.platformFee)||0,support=Number(summary.support)||0;return{sub,disc:sub-pay,ship,couponDiscount,platformFee,support,total:pay-couponDiscount+ship+platformFee+support}};
const checkoutImage=product=>{const images=PH.items[product.cat]||[];return images.length?images[Math.abs(product.id-1)%images.length]:PH.cat[product.cat]||''};
function Cart(){
const{cart,setCart,wish,saveToWishlist,startCheckout,openLogin,user,go}=useS();
return <BagPage cart={cart} setCart={setCart} wish={wish} saveToWishlist={saveToWishlist} startCheckout={startCheckout} openLogin={openLogin} user={user} go={go}/>;
}
const Summary=({cart,summary})=>{
const{t}=useLanguage();const[expanded,setExpanded]=useState(false);const itemCount=cart.reduce((count,item)=>count+item.q,0);
return <aside className="checkout-summary checkout-card" aria-label={t('Order Summary')}>
<div className="checkout-summary-title"><div><span className="checkout-summary-kicker">{t('SRI NILA SILKS')}</span><h2>{t('Order Summary')}</h2></div><span className="checkout-item-count">{t(itemCount===1?'{count} item':'{count} items',{count:itemCount})}</span></div>
<button type="button" className="checkout-items-toggle" aria-expanded={expanded} onClick={()=>setExpanded(value=>!value)}>
<span className="checkout-thumb-strip">{cart.slice(0,4).map(item=><img key={item.k} src={checkoutImage(item.p)} alt={localizeCatalogText(item.p.name,t)}/>)}
{cart.length>4&&<span className="checkout-thumb-more">+{cart.length-4}</span>}</span>
<span>{t(expanded?'Hide order items':'View order items')}</span>{expanded?<ChevronUp size={17}/>:<ChevronDown size={17}/>}
</button>
{expanded&&<div className="checkout-summary-items">{cart.map(item=><div className="checkout-summary-item" key={item.k}>
<img src={checkoutImage(item.p)} alt=""/><div><b>{localizeCatalogText(item.p.name,t)}</b><span>{t('Size')}: {localizeSize(item.sz||'Free',t)} · {t('Qty')}: {item.q}</span></div><strong className="checkout-numeric">{rs(item.p.price*item.q)}</strong>
</div>)}</div>}
<dl className="checkout-price-rows">
<div><dt>{t('Subtotal (MRP)')}</dt><dd className="checkout-numeric">{rs(summary.sub)}</dd></div>
<div><dt>{t('Discount on MRP')}</dt><dd className="checkout-numeric checkout-discount">−{rs(summary.disc)}</dd></div>
{summary.couponDiscount>0&&<div><dt>{t('Coupon Discount')}</dt><dd className="checkout-numeric checkout-discount">−{rs(summary.couponDiscount)}</dd></div>}
<div><dt>{t('Platform Fee')}</dt><dd className="checkout-numeric">{rs(summary.platformFee)}</dd></div>
{summary.support>0&&<div><dt>{t('Craft support')}</dt><dd className="checkout-numeric">{rs(summary.support)}</dd></div>}
<div><dt>{t('Shipping')}</dt><dd className="checkout-numeric">{summary.ship?rs(summary.ship):<span className="checkout-free">{t('Free')}</span>}</dd></div>
</dl>
<div className="checkout-total-row"><strong>{t('Total')}</strong><strong className="checkout-numeric">{rs(summary.total)}</strong></div>
<div className="checkout-delivery-note"><Truck size={17} aria-hidden="true"/><span>{summary.ship===0?t('Complimentary delivery applied.'):t('Complimentary delivery on orders over ₹2,999.')}</span></div>
<div className="checkout-trust-list">
<div><ShieldCheck size={17}/><span>{t('100% Authentic Handloom')}</span></div>
<div><LockKeyhole size={16}/><span>{t('Secure Checkout')}</span></div>
<div><RotateCcw size={16}/><span>{t('7-Day Easy Returns')}</span></div>
</div>
</aside>;
};

function Wish(){
const{wish,products,go,toggleWish,moveToBag,openLogin,user}=useS();
return <WishlistPage wish={wish} products={products} go={go} toggleWish={toggleWish} moveToBag={moveToBag} openLogin={openLogin} user={user}/>;
}

function Checkout(){
const{t}=useLanguage();
const{cart,go,user,placeOrder,checkoutSummary}=useS();
const[step,setStep]=useState(1);
const[form,setForm]=useState({name:user?.name||'',email:user?.email||'',mobile:(user?.mobile||'').replace(/\D/g,'').slice(-10),house:'',street:'',city:'Kovilpatti',state:'Tamil Nadu',pin:'',country:'India',updates:false});
const[payment,setPayment]=useState('UPI');
const[attempted,setAttempted]=useState(false);const[touched,setTouched]=useState({});
const total=totals(cart,checkoutSummary||{});
const mobileValid=/^\d{10}$/.test(form.mobile);
const customerValid=!!form.name.trim()&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)&&mobileValid;
const addressValid=!!form.house.trim()&&!!form.street.trim()&&!!form.city.trim()&&!!form.state.trim()&&/^\d{6}$/.test(form.pin);
const errors={
name:form.name.trim()?'':'Please enter your full name.',
email:/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)?'':'Enter a valid email address.',
mobile:mobileValid?'':'Enter a valid 10-digit Indian phone number.',
house:form.house.trim()?'':'Please enter a house or building.',
street:form.street.trim()?'':'Please enter a street.',
city:form.city.trim()?'':'Please enter a city.',
state:form.state.trim()?'':'Please enter a state.',
pin:/^\d{6}$/.test(form.pin)?'':'Enter a valid 6-digit PIN code.'
};
const update=key=>event=>setForm(current=>({...current,[key]:key==='mobile'?event.target.value.replace(/\D/g,'').slice(0,10):key==='pin'?event.target.value.replace(/\D/g,'').slice(0,6):event.target.value}));
const revealError=key=>(attempted||touched[key])&&errors[key];
const field=(key,label,type='text',options={})=><label className="checkout-field" htmlFor={`checkout-${key}`} key={key}>
<span className="checkout-field-label">{t(label)}{options.required!==false&&<b aria-hidden="true">*</b>}</span>
{key==='mobile'?<span className={`checkout-phone-input${revealError(key)?' has-error':''}`}><span>+91</span><input id={`checkout-${key}`} type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={form[key]} onChange={update(key)} onBlur={()=>setTouched(current=>({...current,[key]:true}))} aria-invalid={!!revealError(key)} aria-describedby={revealError(key)?`checkout-${key}-error`:undefined}/></span>:<input id={`checkout-${key}`} className={revealError(key)?'has-error':''} type={type} inputMode={options.inputMode} autoComplete={options.autoComplete} maxLength={key==='pin'?6:undefined} value={form[key]} onChange={update(key)} onBlur={()=>setTouched(current=>({...current,[key]:true}))} aria-invalid={!!revealError(key)} aria-describedby={revealError(key)?`checkout-${key}-error`:undefined}/>}
{revealError(key)&&<small className="checkout-field-error" id={`checkout-${key}-error`} role="alert">{t(errors[key])}</small>}
</label>;
const changeStep=next=>{setStep(next);setAttempted(false);setTouched({});};
const stepLabels=['Customer','Address','Review','Payment'];
if(!cart.length)return <main className="checkout-page"><h1>{t('Checkout')}</h1><div className="checkout-empty-card">{t('Your bag is empty')}. <button className="text-link" onClick={()=>go('cat',{})}>{t('Browse collections')}</button></div></main>;
return <main className="checkout-page">
<h1>{t('Checkout')}</h1>
<nav className="checkout-stepper" aria-label={t('Checkout progress')}><ol style={{'--step-completion':(step-1)/(stepLabels.length-1)}}>{stepLabels.map((label,index)=>{
const number=index+1;const state=number===step?'active':number<step?'complete':'upcoming';
return <li key={label} className={`checkout-step checkout-step-${state}`}><button type="button" onClick={()=>number<step&&changeStep(number)} disabled={number>step} aria-current={number===step?'step':undefined}>
<span className="checkout-step-number">{number<step?<Check size={16}/>:number}</span><span className="checkout-step-label">{t(label)}</span>
</button></li>;
})}</ol></nav>
<div className="checkout-layout">
<section className="checkout-form-card checkout-card" aria-labelledby="checkout-active-heading">
{step===1&&<form className="checkout-step-content" noValidate onSubmit={event=>{event.preventDefault();setAttempted(true);if(customerValid)changeStep(2)}}>
<span className="checkout-section-kicker">{t('Step 1 of 4')}</span><h2 id="checkout-active-heading">{t('Contact details')}</h2><p className="checkout-intro">{t('Enter your details for order updates and delivery coordination.')}</p>
<div className="checkout-fields-grid">{field('name','Full name','text',{autoComplete:'name'})}{field('email','Email address','email',{autoComplete:'email'})}{field('mobile','Mobile number','tel')}</div>
<label className="checkout-checkbox"><input type="checkbox" checked={form.updates} onChange={event=>setForm(current=>({...current,updates:event.target.checked}))}/><span>{t('Receive order updates by SMS or WhatsApp (optional)')}</span></label>
<button type="submit" className="checkout-primary">{t('Continue to address')}<ArrowRight size={17}/></button>
</form>}
{step===2&&<form className="checkout-step-content" noValidate onSubmit={event=>{event.preventDefault();setAttempted(true);if(addressValid)changeStep(3)}}>
<span className="checkout-section-kicker">{t('Step 2 of 4')}</span><h2 id="checkout-active-heading">{t('Delivery address')}</h2><p className="checkout-intro">{t('Where should we deliver your order?')}</p>
<div className="checkout-fields-grid checkout-address-grid">{field('house','House or building','text',{autoComplete:'address-line1'})}{field('street','Street','text',{autoComplete:'address-line2'})}{field('city','City','text',{autoComplete:'address-level2'})}{field('state','State','text',{autoComplete:'address-level1'})}{field('pin','PIN code','text',{autoComplete:'postal-code',inputMode:'numeric'})}{field('country','Country','text',{autoComplete:'country-name',required:false})}</div>
<div className="checkout-form-actions"><button type="button" className="checkout-secondary" onClick={()=>changeStep(1)}><ArrowLeft size={16}/>{t('Back')}</button><button type="submit" className="checkout-primary">{t('Review order')}<ArrowRight size={17}/></button></div>
</form>}
{step===3&&<div className="checkout-step-content">
<span className="checkout-section-kicker">{t('Step 3 of 4')}</span><h2 id="checkout-active-heading">{t('Review your order')}</h2>
<div className="checkout-review-list">{cart.map(item=><article className="checkout-review-item" key={item.k}><img src={checkoutImage(item.p)} alt={localizeCatalogText(item.p.name,t)}/><div className="checkout-review-copy"><span>{t('SRI NILA SILKS')}</span><h3>{localizeCatalogText(item.p.name,t)}</h3><p>{t('Size')}: {localizeSize(item.sz||'Free',t)} <i>·</i> {t('Qty')}: {item.q}</p></div><strong className="checkout-numeric">{rs(item.p.price*item.q)}</strong></article>)}</div>
<div className="checkout-address-summary"><div><b>{t('Delivery address')}</b><button type="button" onClick={()=>changeStep(2)}>{t('Edit')}</button></div><p>{form.name}<br/>{form.house}, {form.street}<br/>{form.city}, {form.state} {form.pin}<br/>+91 {form.mobile}</p></div>
<div className="checkout-form-actions"><button type="button" className="checkout-secondary" onClick={()=>changeStep(2)}><ArrowLeft size={16}/>{t('Back')}</button><button type="button" className="checkout-primary" onClick={()=>changeStep(4)}>{t('Continue to payment')}<ArrowRight size={17}/></button></div>
</div>}
{step===4&&<div className="checkout-step-content">
<span className="checkout-section-kicker">{t('Step 4 of 4')}</span><h2 id="checkout-active-heading">{t('Choose payment method')}</h2><p className="checkout-intro">{t('Frontend demo only. No real payment is collected. Do not enter payment credentials.')}</p>
<div className="checkout-payment-options">{['UPI','Credit card','Debit card','Net banking','Cash on delivery'].map(method=><label key={method} className={`checkout-payment-option${payment===method?' is-selected':''}`}><input type="radio" name="payment" value={method} checked={payment===method} onChange={()=>setPayment(method)}/><span><b>{t(method)}</b>{method==='UPI'&&<small>{t('Pay using your UPI app')}</small>}</span></label>)}</div>
<div className="checkout-form-actions"><button type="button" className="checkout-secondary" onClick={()=>changeStep(3)}><ArrowLeft size={16}/>{t('Back')}</button><button type="button" className="checkout-primary" onClick={()=>placeOrder(form,payment,true,total)}>{t('Place demo order')}<ArrowRight size={17}/></button></div>
</div>}
</section>
<Summary cart={cart} summary={total}/>
</div>
</main>;
}
function Result({r}){
const{go,lastOrder}=useS();const{t}=useLanguage();
return <div className="wrap result-page"><div className="box"><span className="eyebrow">{t('FRONTEND DEMO CHECKOUT')}</span><h1>{t(r.ok?'Demo order placed':'Payment not completed')}</h1><p className="rv">{t(r.ok?'Your sample order is saved in this browser. No payment was collected.':'Your cart is unchanged. You can return to checkout and try again.')}</p>{lastOrder?.ref&&<p>{t('Order reference:')} <b>{lastOrder.ref}</b></p>}{r.ok?<button className="btn" onClick={()=>go('account')}>{t('View orders')}</button>:<button className="btn" onClick={()=>go('checkout')}>{t('Return to checkout')}</button>} <button className="btn o" onClick={()=>go('home')}>{t('Continue shopping')}</button></div></div>
}
function Login({r}){
const{setUser,user,go,toggleWish,wish,products}=useS();const{t}=useLanguage();const[step,setStep]=useState('mobile');const[mobile,setMobile]=useState('');const[otp,setOtp]=useState('');const[consent,setConsent]=useState(false);const[message,setMessage]=useState('');
const redirectTo=r.redirectTo==='/wishlist'?'wish':'account';
const complete=()=>{
setUser({...user,name:user?.name||t('Sri Nila customer'),email:user?.email||'',mobile:`+91${mobile}`});
const wishlistId=Number(r.wishlistItem);const action=r.wishlistAction;const saved=wish.includes(wishlistId);
if(Number.isSafeInteger(wishlistId)&&products.some(product=>product.id===wishlistId)&&((action==='add'&&!saved)||(action==='remove'&&saved)))toggleWish(wishlistId);
go(redirectTo);
};
const continueToOtp=event=>{event.preventDefault();setMessage('');if(!/^\d{10}$/.test(mobile)){setMessage('Enter a valid 10-digit Indian phone number.');return}if(!consent){setMessage('Please accept the consent to continue.');return}setStep('otp')};
const verifyOtp=event=>{event.preventDefault();if(otp!=='123456'){setMessage('The OTP is incorrect. Please try again.');return}setMessage('');complete()};
return <main className="sns-auth-page">
<section className="auth-login-column" aria-labelledby="auth-login-title">
<div className="auth-offer-banner">
  <div className="auth-offer-copy">
    <span className="auth-offer-title">{t('FLAT ₹400 OFF')}</span>
    <span className="auth-offer-subtitle">{t('ON YOUR 1ST ORDER + EXCITING OFFERS*')}</span>
    <span className="auth-offer-code"><span>{t('CODE:')}</span> NILA400</span>
  </div>
  <div className="auth-offer-art" aria-hidden="true">
    <img src="/banners/silk-sarees.png" alt="" loading="eager"/>
    <span className="auth-offer-seal"><small>{t('WELCOME OFFER')}</small><b>₹400</b><strong>{t('OFF')}</strong></span>
  </div>
</div>
<div className="auth-login-content">
<h1 id="auth-login-title"><strong>{t('Login')}</strong> <span>{t('or')}</span> <strong>{t('Signup')}</strong></h1>
{step==='mobile'?<>
<form className="auth-login-form" onSubmit={continueToOtp} noValidate>
<label className="auth-mobile-label" htmlFor="auth-mobile">{t('Mobile Number')}*</label>
<div className="auth-mobile-control"><span>+91</span><i aria-hidden="true">|</i><input id="auth-mobile" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={mobile} onChange={event=>setMobile(event.target.value.replace(/\D/g,'').slice(0,10))} placeholder={`${t('Mobile Number')}*`} aria-label={`${t('Mobile Number')}*`} aria-describedby={message?'auth-login-message':undefined}/></div>
<label className="auth-consent"><input type="checkbox" checked={consent} onChange={event=>setConsent(event.target.checked)}/><span>{t('By continuing, I agree to the')} <button type="button" className="auth-inline-link" onClick={()=>go('info',{k:'terms'})}>{t('Terms of Use')}</button> {t('&')} <button type="button" className="auth-inline-link" onClick={()=>go('info',{k:'priv'})}>{t('Privacy Policy')}</button> {t('and I am above 18 years old.')}</span></label>
{message&&<p className="auth-login-message" id="auth-login-message" role="alert">{t(message)}</p>}
<button type="submit" className="auth-continue" disabled={!/^\d{10}$/.test(mobile)||!consent}>{t('CONTINUE')}</button>
</form>
</>:<>
<p className="auth-login-intro">{t('We sent a one-time password to +91 {mobile}.',{mobile})}</p>
<form className="auth-login-form" onSubmit={verifyOtp} noValidate>
<label className="auth-mobile-label" htmlFor="auth-otp">{t('Enter OTP')}</label>
<input className="auth-otp-input" id="auth-otp" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={event=>setOtp(event.target.value.replace(/\D/g,'').slice(0,6))}/>
<p className="auth-demo-otp">{t('For this demo, use 123456.')}</p>
{message&&<p className="auth-login-message" role="alert">{t(message)}</p>}
<button type="submit" className="auth-continue" disabled={!/^\d{6}$/.test(otp)}>{t('VERIFY & CONTINUE')}</button>
</form>
<button type="button" className="auth-change-mobile" onClick={()=>{setStep('mobile');setOtp('');setMessage('')}}>{t('Change mobile number')}</button>
</>}
<p className="auth-help-line">{t('Have trouble logging in?')} <button type="button" className="auth-inline-link" onClick={()=>go('info',{k:'contact'})}>{t('Get help')}</button></p>
</div>
</section>
</main>
}

function Account(){const{user,setUser,orders,go}=useS();const{t}=useLanguage();if(!user)return <Login r={{}}/>;
return <div className="wrap"><h1>{t('Hello, {name}',{name:user.name})}</h1><div className="box rv">{user.email||' - '}  -  <a onClick={()=>{const n=prompt(t('Edit name'),user.name);n&&setUser({...user,name:n})}}>{t('Edit profile')}</a>  -  <a onClick={()=>go('wish')}>{t('Wishlist')}</a>  -  <a onClick={()=>go('admin')}>{t('Admin demo')}</a>  -  <a onClick={()=>{setUser(null);go('home')}}>{t('Logout')}</a></div>
<h3>{t('My Orders')}</h3>{!orders.length?<div className="box">{t('No orders yet.')}</div>:<table><thead><tr><th>{t('Ref')}</th><th>{t('Items')}</th><th>{t('Total')}</th><th>{t('Payment')}</th><th>{t('Status')}</th></tr></thead><tbody>{orders.map(o=><tr key={o.ref}><td>{o.ref}</td><td>{o.items.map(i=>localizeCatalogText(i.p.name,t)+' - '+i.q).join(', ')}</td><td>{rs(o.total)}</td><td>{t(o.pay)}</td><td>{t(o.status)}</td></tr>)}</tbody></table>}</div>}

function Admin(){const{products,setProducts,orders,setOrders}=useS();const[section,setSection]=useState('Dashboard');const[form,setForm]=useState({name:'',cat:'sarees',mrp:1000,off:10,stock:10});const[query,setQuery]=useState('');const nav=['Dashboard','Products','Categories','Orders','Customers','Inventory','Payments','Coupons','Homepage Banners','Reviews','Reports and Analytics','Settings'];const revenue=orders.filter(o=>o.status!=='Failed').reduce((sum,o)=>sum+Number(o.total||0),0);const customers=[...new Map(orders.map(o=>[o.cust?.email||o.cust?.mob||o.ref,o.cust||{}])).entries()];const low=products.filter(p=>Number(p.stock)<=5);const filtered=products.filter(p=>p.name.toLowerCase().includes(query.toLowerCase()));const addProduct=e=>{e.preventDefault();const c=catOf(form.cat);if(!form.name.trim()||!c)return;const mrp=Number(form.mrp)||0;const off=Math.min(90,Math.max(0,Number(form.off)||0));setProducts([{id:Date.now(),cat:form.cat,sub:c.s[0],name:form.name.trim(),mrp,off,price:Math.round(mrp*(100-off)/100),color:'Pink',colors:['Pink','Gold'],mat:c.m[0],rating:'-',sold:0,stock:Math.max(0,Number(form.stock)||0),new:true,sizes:null},...products]);setForm({...form,name:''})};const title=section==='Reports and Analytics'?'Reports and analytics':section;return <main className="admin-shell"><aside className="admin-sidebar"><button className="admin-brand" onClick={()=>setSection('Dashboard')}><img src="/assets/image-109.png" alt=""/><span>SRI NILA<small>STORE ADMIN</small></span></button><p className="admin-nav-label">WORKSPACE</p>{nav.map(item=><button key={item} className={'admin-nav-item'+(section===item?' active':'')} onClick={()=>setSection(item)}>{item}</button>)}<div className="admin-demo-label">Frontend demo<br/>Data stays in this browser.</div></aside><section className="admin-main"><header className="admin-topbar"><div><span className="eyebrow">STORE MANAGEMENT</span><h1>{title}</h1></div><label className="admin-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search products" aria-label="Search products"/></label><button className="admin-store-link" onClick={()=>setSection('Dashboard')}>Sri Nila Silks</button></header><div className="admin-content"><div className="admin-demo-notice">DEMO DASHBOARD <span>Figures are calculated from this browser's saved demo orders and product catalog.</span></div>{section==='Dashboard'&&<><div className="admin-stats">{[['Revenue',rs(revenue)],['Orders',orders.length],['Customers',customers.length],['Products',products.length],['Pending orders',orders.filter(o=>o.status==='Pending').length],['Low or out of stock',low.length]].map(([label,value])=><article className="admin-stat" key={label}><span>{label}</span><b>{value}</b></article>)}</div><div className="admin-panels"><section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">LOCAL DEMO DATA</span><h2>Recent orders</h2></div><button className="text-link" onClick={()=>setSection('Orders')}>View orders</button></div>{orders.length?<div className="admin-table-wrap"><table><thead><tr><th>Reference</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>{orders.slice(0,8).map(o=><tr key={o.ref}><td>{o.ref}</td><td>{o.cust?.name||'Guest'}</td><td>{rs(o.total||0)}</td><td><span className="admin-status">{o.status}</span></td></tr>)}</tbody></table></div>:<p className="admin-empty">No saved demo orders yet.</p>}</section><section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">STOCK WATCH</span><h2>Low stock</h2></div><button className="text-link" onClick={()=>setSection('Inventory')}>Inventory</button></div>{low.length?<div className="admin-alert-list">{low.slice(0,8).map(p=><div key={p.id}><span>{p.name}</span><b>{p.stock<=0?'Out of stock':`${p.stock} left`}</b></div>)}</div>:<p className="admin-empty">No low-stock products in the local catalog.</p>}</section></div></>}{section==='Products'&&<><section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">CATALOG</span><h2>Add a product</h2></div></div><form className="admin-product-form" onSubmit={addProduct}><label>Product name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Category<select value={form.cat} onChange={e=>setForm({...form,cat:e.target.value})}>{CATS.map(c=><option key={c.id} value={c.id}>{c.n}</option>)}</select></label><label>Original price<input type="number" min="0" value={form.mrp} onChange={e=>setForm({...form,mrp:e.target.value})}/></label><label>Discount percent<input type="number" min="0" max="90" value={form.off} onChange={e=>setForm({...form,off:e.target.value})}/></label><label>Stock quantity<input type="number" min="0" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})}/></label><button className="btn">Add product</button></form><p className="admin-help">Products use the existing demo catalog fields and are saved in this browser.</p></section><section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">{filtered.length} ITEMS</span><h2>Products</h2></div></div><div className="admin-table-wrap"><table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Discount</th><th>Stock</th><th>Actions</th></tr></thead><tbody>{filtered.map(p=><tr key={p.id}><td><div className="admin-product-cell"><img src={(PH.items[p.cat]||[])[0]||PH.cat[p.cat]} alt=""/>{p.name}</div></td><td>{catOf(p.cat)?.n||'Uncategorised'}</td><td>{rs(p.price)}</td><td>{p.off}%</td><td><input className="admin-stock-input" aria-label={`Stock for ${p.name}`} type="number" min="0" value={p.stock} onChange={e=>setProducts(products.map(x=>x.id===p.id?{...x,stock:Math.max(0,Number(e.target.value))}:x))}/></td><td><button className="admin-delete" onClick={()=>setProducts(products.filter(x=>x.id!==p.id))}>Delete</button></td></tr>)}</tbody></table></div></section></>}{section==='Orders'&&<section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">LOCAL DEMO ORDERS</span><h2>Order management</h2></div></div>{orders.length?<div className="admin-table-wrap"><table><thead><tr><th>Order ID</th><th>Customer</th><th>Date</th><th>Total</th><th>Payment</th><th>Order status</th></tr></thead><tbody>{orders.map(o=><tr key={o.ref}><td>{o.ref}</td><td>{o.cust?.name||'Guest'}<small>{o.cust?.email||o.cust?.mob||''}</small></td><td>Saved in demo</td><td>{rs(o.total||0)}</td><td>{o.pay}</td><td><select className="admin-status-select" value={o.status} onChange={e=>setOrders(orders.map(x=>x.ref===o.ref?{...x,status:e.target.value}:x))}>{['Pending','Processing','Shipped','Delivered','Failed'].map(s=><option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table></div>:<p className="admin-empty">No saved demo orders yet. Orders appear here after a test checkout.</p>}</section>}{section==='Inventory'&&<section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">CATALOG STOCK</span><h2>Inventory</h2></div></div><div className="admin-table-wrap"><table><thead><tr><th>Product</th><th>Category</th><th>Quantity</th><th>Status</th><th>Update</th></tr></thead><tbody>{products.filter(p=>p.stock<=5||section==='Inventory').map(p=><tr key={p.id}><td>{p.name}</td><td>{catOf(p.cat)?.n}</td><td>{p.stock}</td><td>{p.stock<=0?'Out of stock':p.stock<=5?'Low stock':'In stock'}</td><td><input className="admin-stock-input" type="number" min="0" aria-label={`Update ${p.name} stock`} value={p.stock} onChange={e=>setProducts(products.map(x=>x.id===p.id?{...x,stock:Math.max(0,Number(e.target.value))}:x))}/></td></tr>)}</tbody></table></div></section>}{section==='Customers'&&<section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">LOCAL CHECKOUT DATA</span><h2>Customers</h2></div></div><p className="admin-help">Names and contact details below come only from demo orders saved in this browser.</p>{customers.length?<div className="admin-table-wrap"><table><thead><tr><th>Name</th><th>Email or mobile</th><th>Orders</th><th>Status</th></tr></thead><tbody>{customers.map(([key,c])=><tr key={key}><td>{c.name||'Guest'}</td><td>{c.email||c.mob||'Not provided'}</td><td>{orders.filter(o=>(o.cust?.email||o.cust?.mob||o.ref)===key).length}</td><td>Demo record</td></tr>)}</tbody></table></div>:<p className="admin-empty">No customer records in demo orders.</p>}</section>}{section==='Categories'&&<section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">SRI NILA COLLECTIONS</span><h2>Categories</h2></div></div><div className="admin-table-wrap"><table><thead><tr><th>Collection</th><th>Products</th><th>Visibility</th></tr></thead><tbody>{CATS.map(c=><tr key={c.id}><td>{c.n}</td><td>{products.filter(p=>p.cat===c.id).length}</td><td>Visible in demo store</td></tr>)}</tbody></table></div><p className="admin-help">Category definitions are maintained in the local catalog source; category editing requires a connected backend.</p></section>}{section==='Reports and Analytics'&&<section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">DERIVED FROM LOCAL DEMO DATA</span><h2>Reports and analytics</h2></div></div><div className="admin-stats"><article className="admin-stat"><span>Successful demo revenue</span><b>{rs(revenue)}</b></article><article className="admin-stat"><span>Completed or active orders</span><b>{orders.filter(o=>o.status!=='Failed').length}</b></article><article className="admin-stat"><span>Out of stock products</span><b>{products.filter(p=>p.stock<=0).length}</b></article><article className="admin-stat"><span>Categories</span><b>{CATS.length}</b></article></div><p className="admin-help">No date history or backend analytics are available in this frontend demo.</p></section>}{!['Dashboard','Products','Orders','Inventory','Customers','Categories','Reports and Analytics'].includes(section)&&<section className="admin-panel"><span className="eyebrow">FRONTEND DEMO</span><h2>{title}</h2><p className="admin-empty">This section has no connected backend data or management actions in the current demo.</p></section>}</div></section></main>}
const INFO={about:['About Us','Sri Nila Silks is a family-run store in Kovilpatti, serving customers with quality sarees, ethnic wear, accessories and home essentials since 2005.'],contact:['Contact Us','Visit us at 71-B Bungalow Street, opposite John Bosco School, Kovilpatti. Store hours: 9:00 am to 2:00 pm and 3:00 pm to 8:30 pm.'],faq:['Frequently Asked Questions','Orders and payments are simulated in this frontend demo. No real payment is collected.'],ship:['Shipping Information','Delivery estimates and shipping charges are examples for this frontend demo and are not connected to a courier service.'],ret:['Returns and Refunds','Return requests are not processed by this frontend demo. Please contact the store directly for current return information.'],priv:['Privacy Policy','This frontend demo stores sample account, cart and order data in your browser. It is not connected to a customer database.'],terms:['Terms and Conditions','This site is a frontend demo. Product availability, prices and checkout results are sample data.']};
const Info=({k})=>{const{t}=useLanguage();const[title,description]=INFO[k];return <div className="wrap"><div className="box"><h1>{t(title)}</h1><p className="rv">{t(`${title} description`)}</p></div></div>};

function WhatsAppMark({className=''}){return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path d="M20.52 3.48A11.83 11.83 0 0 0 2.44 17.75L1 23l5.37-1.41A11.82 11.82 0 0 0 22 11.83a11.74 11.74 0 0 0-1.48-8.35Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.23 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" fill="currentColor"/></svg>}
function InstagramMark(){return <svg className="footer-brand-mark footer-instagram-mark" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="footerInstagramGradient" x1="3" y1="21" x2="21" y2="3" gradientUnits="userSpaceOnUse"><stop stopColor="#FEDA75"/><stop offset=".32" stopColor="#FA7E1E"/><stop offset=".62" stopColor="#E1306C"/><stop offset="1" stopColor="#833AB4"/></linearGradient></defs><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="url(#footerInstagramGradient)" strokeWidth="2"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="url(#footerInstagramGradient)" strokeWidth="2"/><circle cx="17.7" cy="6.4" r="1.15" fill="#E1306C"/></svg>}
function YouTubeMark(){return <svg className="footer-brand-mark" viewBox="0 0 24 24" aria-hidden="true"><path fill="#FF0000" d="M23.5 6.2a3 3 0 0 0-2.1-2.12C19.55 3.57 12 3.57 12 3.57s-7.55 0-9.4.51A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.12c1.85.51 9.4.51 9.4.51s7.55 0 9.4-.51a3 3 0 0 0 2.1-2.12A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8Z"/><path fill="#faf6f0" d="m9.6 15.5 6.25-3.5L9.6 8.5v7Z"/></svg>}
function FacebookMark(){return <svg className="footer-brand-mark" viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877F2" d="M13.7 21v-8.2h2.76l.41-3.2H13.7V7.56c0-.93.26-1.56 1.59-1.56h1.7V3.14A22.5 22.5 0 0 0 14.51 3c-2.46 0-4.14 1.5-4.14 4.25V9.6H7.6v3.2h2.77V21h3.33Z"/></svg>}

function Footer(){
const{go}=useS();const{t}=useLanguage();
const links=[['Women','cat',{}],['Kids','cat',{cat:'kids-girls-ethnic'}],['Sarees','cat',{cat:'sarees'}],['Salwar Suits','cat',{cat:'salwar'}],['Lehengas','cat',{cat:'lehengas'}],['Kurtis','cat',{cat:'kurtis'}],['Lounge Wear','cat',{cat:'lounge-wear'}],['Handbags','cat',{cat:'handbags'}],['Bottles','cat',{cat:'bottles'}],['Bed Covers','cat',{cat:'bedcovers'}]];
const policies=[['Contact Us','contact'],['Frequently Asked Questions','faq'],['Shipping','ship'],['Returns','ret'],['Privacy Policy','priv'],['Terms and Conditions','terms']];
return <footer className="foot luxury-footer">
  <div className="footer-inner luxury-footer-inner">
    <section className="footer-brand luxury-footer-brand">
      <h2>SRI NILA SILKS</h2>
      <p className="footer-brand-tagline">{t('Symbol of Quality')} <span aria-hidden="true">&middot;</span> 2005 முதல்</p>
      <p className="footer-ledger-line"><MapPin size={16} aria-hidden="true"/><span>71-B Bungalow Street,<br/>opposite John Bosco School,<br/>Kovilpatti</span></p>
      <p className="footer-ledger-line"><Clock3 size={16} aria-hidden="true"/><span>9:00 AM &ndash; 2:00 PM<br/>&amp; 3:00 PM &ndash; 8:30 PM</span></p>
      <div className="footer-quick-actions">
        <a href="/#video-call-shopping" aria-label={t('Explore video call shopping')}><Video size={16} aria-hidden="true"/>{t('Video Call')}</a>
        <a href="https://wa.me/917708812955" target="_blank" rel="noopener noreferrer" aria-label={t('Chat with Sri Nila Silks on WhatsApp')}><span className="footer-action-icon-backing"><WhatsAppMark className="footer-whatsapp-icon"/></span>{t('WhatsApp')}</a>
        <button type="button" aria-label={t('Contact Sri Nila Silks')} onClick={()=>go('info',{k:'contact'})}><Phone size={16} aria-hidden="true"/>{t('Contact')}</button>
      </div>
    </section>
    <section className="footer-shop-column">
      <h3>{t('Shop Collections')}</h3>
      <div className="footer-collection-links">{links.map(([label,route,args])=><button key={label} type="button" onClick={()=>go(route,args)}>{t(label)}</button>)}</div>
    </section>
    <section className="footer-info-column">
      <h3>{t('Customer Information')}</h3>
      <div className="footer-info-links">{policies.map(([label,key])=><button key={key} type="button" onClick={()=>go('info',{k:key})}>{t(label)}</button>)}</div>
    </section>
    <section className="footer-social-column">
      <h3>{t('Follow Sri Nila Silks')}</h3>
      <div className="footer-social-links">
        <a href="https://www.instagram.com/sri_nila_silks" target="_blank" rel="noopener noreferrer" aria-label={t('Follow Sri Nila Silks on Instagram')}><span><InstagramMark/></span>{t('Instagram')}</a>
        <a href="https://www.youtube.com/channel/UChAj4YpTXhtRgZ7RIt3OcIg" target="_blank" rel="noopener noreferrer" aria-label={t('Follow Sri Nila Silks on YouTube')}><span><YouTubeMark/></span>{t('YouTube')}</a>
        <a href="https://www.facebook.com/people/SRI-NILA-SILKS/61567328065241/" target="_blank" rel="noopener noreferrer" aria-label={t('Follow Sri Nila Silks on Facebook')}><span><FacebookMark/></span>{t('Facebook')}</a>
      </div>
    </section>
  </div>
  <div className="footer-bottom luxury-footer-bottom">{t('© 2026 Sri Nila Silks. All Rights Reserved.')}</div>
</footer>}

const routeFromPath=location=>{
const path=decodeURIComponent(location.pathname);const query=new URLSearchParams(location.search);
if(path==='/forgot-password')return{p:'login',forgot:true,redirectTo:'/account'};
if(path==='/login')return{p:'login',redirectTo:query.get('redirectTo')||undefined,wishlistItem:query.get('wishlistItem')||undefined,wishlistAction:query.get('wishlistAction')||undefined};
if(path==='/')return{p:'home'};
if(path==='/collections'||path.startsWith('/collections/')){const slug=path==='/collections'?'all':path.split('/')[2];const aliases={'salwar-suits':'salwar','lehenga':'lehengas','bed-covers':'bedcovers','women-clothing':'women',kurti:'kurtis','silk-sarees':'sarees'};const categoryValue=query.get('category')?.trim().toLowerCase().replace(/[_-]+/g,' ');const categoryAliases={'saree':'sarees','salwar suits':'salwar','suit sets':'salwar','lehenga':'lehengas','kids collection':'kids','women clothing':'women','all collections':'all'};const categoryFromQuery=categoryValue?(categoryAliases[categoryValue]||categoryValue.replace(/\s+/g,'-')):undefined;const requestedBrand=query.get('brand');const oldCollection=BRAND_COLLECTIONS.find(item=>item.slug===requestedBrand);return{p:'cat',cat:categoryFromQuery?(categoryFromQuery==='all'?undefined:categoryFromQuery):slug==='all'?oldCollection?.category:(aliases[slug]||slug),brand:oldCollection?undefined:requestedBrand||undefined,colors:[...query.getAll('color'),...(query.get('colors')||'').split(',').filter(Boolean)],sub:query.get('sub')||undefined,q:query.get('q')||undefined,newOnly:query.has('new'),offers:query.has('offers')}}
if(path.startsWith('/products/'))return{p:'product',id:Number(path.split('/')[2])};
const paths={'/cart':'cart','/wishlist':'wish','/checkout':'checkout','/account':'account','/admin':'admin'};if(paths[path])return{p:paths[path]};
if(path==='/order-result')return{p:'result',ok:query.get('ok')==='1'};
if(path.startsWith('/pages/'))return{p:'info',k:path.split('/')[2]};
return{p:'home'};
};
const pathFromRoute=(p,x={})=>{
if(p==='home')return'/';
if(p==='login'){const query=new URLSearchParams();if(x.redirectTo)query.set('redirectTo',x.redirectTo);if(x.wishlistItem!==undefined)query.set('wishlistItem',String(x.wishlistItem));if(x.wishlistAction)query.set('wishlistAction',x.wishlistAction);return`/login${query.size?'?'+query.toString():''}`;}
if(p==='cat'){const aliases={salwar:'salwar-suits',lehengas:'lehenga',bedcovers:'bed-covers',women:'women-clothing'};const id=x.cat?(aliases[x.cat]||x.cat):'all';const q=new URLSearchParams();if(x.brand)q.set('brand',x.brand);if(x.sub)q.set('sub',x.sub);if(x.q)q.set('q',x.q);if(x.colors?.length)x.colors.forEach(color=>q.append('color',color));if(x.newOnly)q.set('new','1');if(x.offers)q.set('offers','1');const base=x.brand&&!x.cat?'/collections':`/collections/${id}`;return`${base}${q.size?'?'+q.toString():''}`;}
if(p==='product')return`/products/${x.id}`;if(p==='wish')return'/wishlist';if(p==='result')return`/order-result?ok=${x.ok?'1':'0'}`;if(p==='info')return`/pages/${x.k}`;return`/${p}`;
};
function App(){
const location=useLocation();
const navigate=useNavigate();
const route=routeFromPath(location);
const[products,setProducts]=useLS('sns_products3',makeProducts());
useEffect(()=>{
if(localStorage.getItem('sns_catalog_migrated_v6'))return;
setProducts(current=>{
const normalized=current.map(item=>item.cat==='kids-party-wear'?{...item,cat:'kids-girls-party'}:item);
const seed=makeProducts();
let nextId=Math.max(0,...normalized.map(item=>Number(item.id)||0))+1;
const expanded=[...normalized];
for(const category of CATS){
const present=expanded.filter(item=>item.cat===category.id);
const photos=PH.items[category.id]||[];
const target=photos.length?Math.min(12,photos.length):8;
const additions=seed.filter(item=>item.cat===category.id).slice(present.length,target);
for(const item of additions)expanded.push({...item,id:nextId++});
}
return expanded.length!==current.length||normalized.some((item,index)=>item.cat!==current[index]?.cat)?expanded:current;
});
try{localStorage.setItem('sns_catalog_migrated_v6','1')}catch(e){}
},[setProducts]);
const[cart,setCart]=useLS('sns_cart2',[]);
const[wish,setWish]=useLS('sns_wish',[]);
const[checkoutKeys,setCheckoutKeys]=useLS('sns_checkout_keys',null);
const[checkoutSummary,setCheckoutSummary]=useLS('sns_checkout_summary',null);
const[user,setUser]=useLS('sns_user',null);
const[orders,setOrders]=useLS('sns_orders',[]);
const[lastOrder,setLast]=useState(null);
const[cartOpen,setCartOpen]=useState(false);
const[quickView,setQuickView]=useState(null);
const[toast,setToast]=useState(null);
const[loginOpen,setLoginOpen]=useState(false);
const go=(p,x={})=>navigate(pathFromRoute(p,x));
const dismissToast=useCallback(()=>setToast(null),[]);
useEffect(()=>{window.scrollTo(0,0)},[location.pathname,location.search]);
const add=(product,color,size,quantity=1)=>{
if(!product?.stock||(product.sizes?.length&&!size))return false;
const key=[product.id,color||'',size||''].join('|');
setCart(current=>current.find(item=>item.k===key)?current.map(item=>item.k===key?{...item,q:item.q+quantity}:item):[...current,{k:key,p:product,col:color,sz:size,q:quantity}]);
try{
const selected=JSON.parse(localStorage.getItem('sns_cart_selected_v1'));
localStorage.setItem('sns_cart_selected_v1',JSON.stringify([...new Set([...(Array.isArray(selected)?selected:[]),key])]));
}catch(error){
console.error('Unable to persist selected bag items.',error);
}
setCheckoutKeys(null);
setCheckoutSummary(null);
setToast({type:'bag',message:'Added to Bag',messageKey:'Added to Bag',product});
return true;
};
const toggleWish=id=>{
const removed=wish.includes(id);
const product=products.find(item=>item.id===id);
setWish(current=>removed?current.filter(itemId=>itemId!==id):[...current,id]);
setToast({type:'wishlist',message:removed?'Removed from Wishlist':'Saved to Wishlist',messageKey:removed?'Removed from Wishlist':'Saved to Wishlist',product});
};
const requestWishlist=id=>{
if(user){toggleWish(id);return}
go('login',{redirectTo:'/wishlist',wishlistItem:id,wishlistAction:wish.includes(id)?'remove':'add'});
};
const saveToWishlist=ids=>{
if(!ids.length)return;
const uniqueIds=[...new Set(ids)];
setWish(current=>[...new Set([...current,...uniqueIds])]);
setToast({type:'wishlist',message:'Saved to Wishlist',messageKey:'Saved to Wishlist',product:products.find(item=>item.id===uniqueIds[0])});
};
const moveToBag=(product,color,size)=>{
if(!add(product,color,size))return false;
setWish(current=>current.filter(id=>id!==product.id));
return true;
};
const startCheckout=(keys,summary)=>{
setCheckoutKeys(keys);
setCheckoutSummary(summary);
go('checkout');
};
const openLogin=useCallback(()=>setLoginOpen(true),[]);
const closeLogin=useCallback(()=>setLoginOpen(false),[]);
const checkoutCart=route.p==='checkout'&&Array.isArray(checkoutKeys)?cart.filter(item=>checkoutKeys.includes(item.k)):cart;
const placeOrder=(cust,pay,ok,t)=>{
const purchased=route.p==='checkout'&&Array.isArray(checkoutKeys)?cart.filter(item=>checkoutKeys.includes(item.k)):cart;
const order={ref:'SNS-'+Date.now().toString().slice(-8),cust,pay,items:purchased,total:t.total,status:ok?'Pending':'Failed'};
setLast(order);
if(ok){
setOrders(current=>[order,...current]);
setCart(current=>current.filter(item=>!purchased.some(purchasedItem=>purchasedItem.k===item.k)));
setCheckoutKeys(null);
setCheckoutSummary(null);
}
go('result',{ok});
};
const contextValue={go,products,setProducts,cart:checkoutCart,setCart,wish,toggleWish,requestWishlist,saveToWishlist,moveToBag,add,user,setUser,orders,setOrders,placeOrder,lastOrder,setCartOpen,setQuickView,openLogin,startCheckout,checkoutSummary};
const P=route.p;
const product=P==='product'&&products.find(item=>item.id===route.id);
const standaloneAuth=P==='login'||(P==='account'&&!user);
const loginRoute=P==='account'&&!user?{...route,redirectTo:'/account'}:route;
return <Ctx.Provider value={contextValue}>
<Header authPage={standaloneAuth}/>
{P==='home'&&<Home/>}
{P==='cat'&&<Category key={JSON.stringify(route)} r={route}/>}
{P==='product'&&(product?<ProductDetailPage key={route.id} id={route.id} products={products} go={go} add={add} wish={wish} requestWishlist={requestWishlist} setCartOpen={setCartOpen}/>:<Info k="about"/>)}
{P==='cart'&&<Cart/>}
{P==='wish'&&<Wish/>}
{P==='checkout'&&<Checkout/>}
{P==='result'&&<Result r={route}/>}
{standaloneAuth&&<Login r={loginRoute}/>}
{P==='account'&&user&&<Account/>}
{P==='admin'&&<Admin/>}
{P==='info'&&<Info k={route.k}/>}
{!standaloneAuth&&<Footer/>}
{!standaloneAuth&&<CartDrawer open={cartOpen} cart={cart} setCart={setCart} close={()=>setCartOpen(false)} checkout={()=>{setCartOpen(false);go('checkout')}} continueShopping={()=>setCartOpen(false)} go={go} renderImage={p=><Pic p={p}/>} />}
{!standaloneAuth&&<QuickView key={quickView?.id||'none'} product={quickView} close={()=>setQuickView(null)} go={go} add={add} renderImage={p=><Pic p={p}/>} />}
{!standaloneAuth&&<ShopToast toast={toast} dismiss={dismissToast} go={go}/>}
{!standaloneAuth&&loginOpen&&<LoginModal close={closeLogin}/>}
</Ctx.Provider>;
}

export default App;