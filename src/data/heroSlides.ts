export interface HeroSlide {
  image: string;
  bgHex: string;
  bgRgb: string;
  objectPosition?: string;
  headline: string;
  subheadline: string;
  description: string;
  ctaText: string;
  ctaLink: string;
  alt: string;
  cat: string;
}

export const heroSlides: HeroSlide[] = [
  { image: '/banners/silk-sarees.png?v=12', bgHex: '#230a12', bgRgb: '35, 10, 18', headline: 'WEDDING SEASON HAS BEGUN!', subheadline: 'TIMELESS KANCHIPURAM & PURE SILK', description: 'Handcrafted bridal drapes, heavy lehengas, and timeless wedding saree elegance direct from Sri Nila Silks.', ctaText: 'EXPLORE COLLECTION', ctaLink: '/collections/lehengas', alt: 'South Indian silk saree wedding collection', cat: 'lehengas' },
  { image: '/banners/lehangas.png?v=12', bgHex: '#2a0c16', bgRgb: '42, 12, 22', headline: 'DESIGNER LEHENGAS', subheadline: 'BRIDAL & CELEBRATION EDITS', description: 'Intricate embroidery and graceful flares designed to make your wedding moments unforgettable.', ctaText: 'SHOP LEHENGAS', ctaLink: '/collections/lehengas', alt: 'Sri Nila Silks designer lehengas', cat: 'lehengas' },
  { image: '/banners/festive-kurtis.png?v=12', bgHex: '#141920', bgRgb: '20, 25, 32', headline: 'FESTIVE KURTIS', subheadline: 'CONTEMPORARY ETHNIC STYLE', description: 'Trendy, breathable, and vibrant prints designed for everyday charm and family gatherings.', ctaText: 'EXPLORE KURTIS', ctaLink: '/collections/kurtis', alt: 'Sri Nila Silks festive kurtis', cat: 'kurtis' },
  { image: '/banners/kid.jpeg?v=1', bgHex: '#200c1c', bgRgb: '32, 12, 28', headline: 'KIDS COLLECTION', subheadline: 'LITTLE STARS, TRADITIONAL CHARM', description: 'Soft, vibrant silk pavadais and festive ethnic sets made for comfort and joy.', ctaText: 'SHOP KIDS WEAR', ctaLink: '/collections/kids-girls-ethnic', alt: 'Sri Nila Silks kids traditional wear', cat: 'kids-girls-ethnic' },
  { image: '/banners/bedsheet.webp?v=2', bgHex: '#766582', bgRgb: '118, 101, 130', objectPosition: 'left 56%', headline: 'BED SHEETS COLLECTION', subheadline: 'COMFORT MEETS ELEGANCE', description: 'Transform your bedroom with beautifully designed bedsheets, premium fabrics, and elegant patterns for everyday luxury.', ctaText: 'EXPLORE COLLECTION', ctaLink: '/collections/bedcovers', alt: 'Premium patterned bedsheet collection', cat: 'bedcovers' },
];
