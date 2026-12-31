export interface HeroSlide {
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  objectPosition: string;
  collectionPath: string;
}

export const heroSlides: HeroSlide[] = [
  { eyebrow: 'SILK SAREES', title: 'WEDDING SEASON HAS BEGUN!', description: 'Handcrafted bridal drapes, heavy lehengas, and timeless wedding saree elegance direct from Sri Nila Silks.', image: '/banners/silk-sarees.png?v=11', alt: 'South Indian silk saree wedding collection', objectPosition: '74% 18%', collectionPath: '/category/women?subcategory=sarees' },
  { eyebrow: 'SALWAR SUITS', title: 'SALWAR COLLECTION', description: 'Comfortable Anarkalis, straight suits, and festive sets tailored with intricate embroidery.', image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1600&q=80', alt: 'Sri Nila Silks salwar suits collection', objectPosition: '74% 18%', collectionPath: '/category/women?subcategory=salwar-suits' },
  { eyebrow: 'DESIGNER LEHENGAS', title: 'DESIGNER LEHENGAS', description: 'Intricate embroidery and graceful flares designed to make your wedding moments unforgettable.', image: '/banners/lehangas.png?v=11', alt: 'Sri Nila Silks designer lehengas', objectPosition: '74% 18%', collectionPath: '/category/women?subcategory=lehengas' },
  { eyebrow: 'FESTIVE KURTIS', title: 'FESTIVE KURTIS', description: 'Trendy, breathable, and vibrant prints designed for everyday charm and family gatherings.', image: '/banners/festive-kurtis.png?v=11', alt: 'Sri Nila Silks festive kurtis', objectPosition: '74% 18%', collectionPath: '/category/women?subcategory=kurtis' },
  { eyebrow: 'KIDS COLLECTION', title: 'KIDS COLLECTION', description: 'Soft, vibrant silk pavadais and festive ethnic sets made for comfort and joy.', image: '/banners/kids.png?v=11', alt: 'Sri Nila Silks kids traditional wear', objectPosition: '74% 18%', collectionPath: '/category/kids' },
];