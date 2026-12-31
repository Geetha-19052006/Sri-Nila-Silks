import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useParams } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { AppProvider } from './context/AppContext';
import Header from './components/Header';
import LandingPage from './pages/LandingPage';
import ProductListing from './pages/ProductListing';
import ProductDetails from './pages/ProductDetails';
import Deals from './pages/Deals';
import NewArrivals from './pages/NewArrivals';
import Trending from './pages/Trending';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import Profile from './pages/Profile';
import Checkout from './pages/Checkout';
import Admin from './pages/Admin';
import { Product, Category } from './types';
import productsData from './data/products.json';
import expandedCatalogData from './data/expandedCatalog.json';
import categoriesData from './data/categories.json';

const loadProducts = (): Product[] => {
  if (typeof window !== 'undefined') {
    try { const saved = window.localStorage.getItem('sri-nila-products-v1'); if (saved) return JSON.parse(saved) as Product[]; } catch { /* use catalog defaults */ }
  }
  return [...productsData, ...expandedCatalogData] as Product[];
};

function StoreFooter() {
  return <footer className="mt-16 bg-[#282c3f] text-white"><div className="mx-auto grid max-w-[1440px] gap-9 px-5 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:px-8"><section><img src="/assets/image-109.png" alt="Sri Nila Silks" className="mb-4 h-12 w-12 object-contain"/><h2 className="font-serif text-xl tracking-widest">SRI NILA SILKS</h2><p className="mt-3 max-w-xs text-sm leading-6 text-white/70">Thoughtful sarees, ethnic wear and everyday finds from Kovilpatti.</p></section><section><h3 className="footer-heading">Shop collections</h3><Link to="/category/women?subcategory=sarees">Sarees</Link><Link to="/category/women?subcategory=salwar-suits">Salwar Suits</Link><Link to="/category/women?subcategory=lehengas">Lehengas</Link><Link to="/category/kids">Kids Collection</Link><Link to="/category/home-lifestyle">Home and Lifestyle</Link></section><section><h3 className="footer-heading">About Sri Nila</h3><Link to="/pages/about">Our Story</Link><Link to="/pages/contact">Contact Us</Link><h3 className="footer-heading mt-5">Customer care</h3><Link to="/pages/contact">Contact Us</Link><Link to="/pages/shipping">Shipping Information</Link><Link to="/pages/returns">Returns</Link><Link to="/pages/privacy">Privacy Policy</Link><Link to="/pages/terms">Terms and Conditions</Link></section><section><h3 className="footer-heading">Visit our store</h3><p>71-B Bungalow Street<br/>Opposite John Bosco School<br/>Kovilpatti, Tamil Nadu</p><p className="mt-3 text-white/70">Instagram: sri_nila_silks</p><a href="https://www.instagram.com/sri_nila_silks" target="_blank" rel="noreferrer" className="footer-social">Follow Sri Nila Silks<ArrowUpRight size={14}/></a></section></div><div className="border-t border-white/15 px-5 py-4 text-center text-xs text-white/60">Copyright 2026 Sri Nila Silks. Frontend demonstration.</div></footer>;
}

function InfoPage() {
  const { slug = 'contact' } = useParams();
  const details: Record<string,{title:string;copy:string}> = {
    about:{title:'Our Story',copy:'Sri Nila Silks is a fashion destination in Kovilpatti, Tamil Nadu, bringing together sarees, ethnic wear and thoughtful everyday finds for celebrations and daily life.'},
    contact:{title:'Contact Sri Nila Silks',copy:'Visit us at 71-B Bungalow Street, opposite John Bosco School, Kovilpatti, Tamil Nadu. Store hours and direct contact details can be confirmed with the shop.'},
    shipping:{title:'Shipping Information',copy:'This frontend demonstration does not connect to a courier or create real shipments. Delivery information will be added when store fulfilment is connected.'},
    returns:{title:'Returns',copy:'Return requests are not processed by this frontend demonstration. Please contact Sri Nila Silks directly for current store policy.'},
    privacy:{title:'Privacy Policy',copy:'This frontend demonstration stores cart, wishlist, profile and catalog data in this browser only. It is not connected to a customer database.'},
    terms:{title:'Terms and Conditions',copy:'Prices, stock and checkout are sample data for a frontend demonstration. No payment is collected.'}
  };
  const page=details[slug]||details.contact;
  return <main className="mx-auto min-h-[45vh] max-w-3xl px-5 py-16"><span className="eyebrow">SRI NILA SILKS</span><h1 className="section-title">{page.title}</h1><p className="mt-5 leading-7 text-[#535766]">{page.copy}</p></main>;
}

function AppContent() {
  const [products,setProducts]=useState<Product[]>(loadProducts);
  const [categories]=useState<Category[]>(categoriesData as Category[]);
  useEffect(()=>{try{window.localStorage.setItem('sri-nila-products-v1',JSON.stringify(products));}catch{ /* browser storage may be disabled */ }},[products]);
  return <Router><div className="min-h-screen bg-white"><Header categories={categories}/><div className="store-route-content"><Routes><Route path="/" element={<LandingPage products={products} categories={categories}/>} /><Route path="/products" element={<ProductListing products={products} categories={categories}/>} /><Route path="/product/:productId" element={<ProductDetails products={products}/>} /><Route path="/deals" element={<Deals products={products}/>} /><Route path="/new-arrivals" element={<NewArrivals products={products}/>} /><Route path="/trending" element={<Trending products={products}/>} /><Route path="/cart" element={<Cart/>} /><Route path="/wishlist" element={<Wishlist/>} /><Route path="/profile" element={<Profile/>} /><Route path="/checkout" element={<Checkout/>} /><Route path="/admin" element={<Admin products={products} setProducts={setProducts} categories={categories}/>} /><Route path="/category/:categorySlug" element={<ProductListing products={products} categories={categories}/>} /><Route path="/search" element={<ProductListing products={products} categories={categories}/>} /><Route path="/pages/:slug" element={<InfoPage/>} /><Route path="*" element={<Navigate to="/" replace/>}/></Routes></div><StoreFooter/></div></Router>;
}

export default function App() { return <AppProvider><AppContent/></AppProvider>; }
