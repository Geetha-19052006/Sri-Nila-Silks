import React, { useState } from 'react';
import { Heart, ShoppingBag, Star, X, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Product } from '../types';

interface ProductCardProps { product: Product; variant?: 'grid' | 'list'; }
const formatPrice=(price:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(price);

export default function ProductCard({product,variant='grid'}:ProductCardProps){
 const{state,dispatch,isInWishlist}=useApp();const[quickOpen,setQuickOpen]=useState(false);const saved=isInWishlist(product.id);const discount=product.originalPrice>product.price?Math.round((1-product.price/product.originalPrice)*100):0;
 const toggleWish=()=>{if(saved)dispatch({type:'REMOVE_FROM_WISHLIST',payload:product.id});else dispatch({type:'ADD_TO_WISHLIST',payload:product});};
 const addToBag=()=>dispatch({type:'ADD_TO_CART',payload:{product,quantity:1,color:product.colors[0],size:product.sizes[0]}});
 const image=<img src={product.image} alt={product.name} loading="lazy" className="product-photo" onError={event=>{event.currentTarget.onerror=null;event.currentTarget.src='/assets/image-1.jpg';}}/>;
 return <>
  <article className={'product-card group '+(variant==='list'?'flex gap-4 p-3 sm:p-5':'')}>
   <div className={'relative overflow-hidden bg-[#f5f5f6] '+(variant==='list'?'w-28 shrink-0 sm:w-40':'')}>
    <Link to={'/product/'+product.id} aria-label={'View '+product.name}>{image}</Link>
    {discount>0&&<span className="absolute left-2 top-2 bg-white px-2 py-1 text-[9px] font-bold tracking-wide text-[#b24b5f]">{discount}% OFF</span>}
    <button type="button" onClick={toggleWish} className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#ff3f6c]" aria-label={saved?'Remove '+product.name+' from wishlist':'Add '+product.name+' to wishlist'}><Heart size={16} fill={saved?'currentColor':'none'}/></button>
    <button type="button" className="quick-view" onClick={()=>setQuickOpen(true)}>Quick view</button>
   </div>
   <div className={'min-w-0 p-3 '+(variant==='list'?'flex-1':'')}><span className="text-[9px] font-bold tracking-[.12em] text-[#9a765c]">SRI NILA SILKS</span><Link to={'/product/'+product.id} className="mt-1 block line-clamp-2 text-sm font-semibold leading-5 text-[#282c3f] hover:text-[#ff3f6c]">{product.name}</Link><p className="mt-1 text-[11px] text-[#777]">{product.subcategory}</p><div className="mt-2 flex flex-wrap items-center gap-2"><b className="text-sm text-[#282c3f]">{formatPrice(product.price)}</b>{discount>0&&<><s className="text-[11px] text-[#999]">{formatPrice(product.originalPrice)}</s><span className="text-[10px] font-semibold text-[#b24b5f]">{discount}% off</span></>}{product.reviewCount>0&&<span className="ml-auto inline-flex items-center gap-1 text-[10px] text-[#535766]"><Star size={12} className="fill-[#b49a6a] text-[#b49a6a]"/>{product.rating.toFixed(1)}</span>}</div><button type="button" onClick={addToBag} disabled={!product.inStock} className="mt-3 inline-flex w-full items-center justify-center gap-2 border border-[#ff3f6c] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#ff3f6c] transition-colors hover:bg-[#ff3f6c] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"><ShoppingBag size={14}/>{product.inStock?'Add to bag':'Out of stock'}</button></div>
  </article>
  {quickOpen&&<div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#282c3f]/55 p-3" onMouseDown={event=>event.target===event.currentTarget&&setQuickOpen(false)}><section role="dialog" aria-modal="true" aria-label={'Quick view: '+product.name} className="relative grid max-h-[92vh] w-full max-w-3xl overflow-auto bg-white md:grid-cols-2"><button type="button" className="absolute right-3 top-3 z-10 bg-white p-2" aria-label="Close quick view" onClick={()=>setQuickOpen(false)}><X size={18}/></button><div className="max-h-[380px] overflow-hidden bg-[#f5f5f6]">{image}</div><div className="p-6"><span className="eyebrow">QUICK VIEW</span><h2 className="mt-2 font-serif text-2xl font-semibold">{product.name}</h2><p className="mt-2 text-xs text-[#535766]">{product.description}</p><div className="mt-4 flex items-center gap-2"><b>{formatPrice(product.price)}</b>{discount>0&&<><s className="text-xs text-[#999]">{formatPrice(product.originalPrice)}</s><span className="text-xs text-[#b24b5f]">{discount}% off</span></>}</div><p className="mt-4 text-xs text-[#535766]">{product.colors.length?'Colours: '+product.colors.join(', '):''}{product.sizes.length?' / Sizes: '+product.sizes.join(', '):''}</p><button type="button" onClick={()=>{addToBag();setQuickOpen(false)}} disabled={!product.inStock} className="btn-primary mt-5 w-full"><ShoppingBag size={15}/>Add to bag</button><Link onClick={()=>setQuickOpen(false)} to={'/product/'+product.id} className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#535766] hover:text-[#ff3f6c]">View details<ArrowUpRight size={13}/></Link></div></section></div>}
 </>;
}