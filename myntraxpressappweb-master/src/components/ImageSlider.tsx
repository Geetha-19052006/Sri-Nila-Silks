import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { heroSlides } from './heroSlides';

export default function ImageSlider() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const navigate = useNavigate();
  const slideCount = heroSlides.length;

  useEffect(() => {
    if (paused) return undefined;
    const timer = window.setInterval(() => {
      setCurrent(index => (index + 1) % slideCount);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [paused, slideCount]);

  const move = (step: number) => {
    setCurrent(index => (index + step + slideCount) % slideCount);
  };

  return (
    <section
      className="hero-carousel relative isolate h-[78vh] min-h-[540px] max-h-[820px] w-full overflow-hidden bg-[#211a1b]"
      aria-label="Sri Nila Silks women and kids collections"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false);
      }}
    >
      <div
        className="hero-carousel-track absolute inset-0 flex h-full w-[500%]"
        style={{ transform: `translate3d(-${current * 20}%, 0, 0)` }}
      >
        {heroSlides.map((slide, index) => (
          <div className="relative h-full w-1/5 shrink-0 overflow-hidden" key={slide.eyebrow}>
            <img
              src={slide.image}
              alt={slide.alt}
              className={`hero-carousel-image absolute inset-0 h-full w-full object-cover ${index === current ? 'is-active' : ''}`}
              style={{ objectPosition: slide.objectPosition }}
            />
          </div>
        ))}
      </div>

      <div className="hero-carousel-shade pointer-events-none absolute inset-0" />

      <div className="relative z-10 mx-auto flex h-full w-full max-w-[1440px] items-center px-5 pb-24 pt-10 sm:px-8 md:px-14 lg:px-20">
        <div className="hero-carousel-copy max-w-[680px]" key={current}>
          <span className="block text-[10px] font-semibold tracking-[.24em] text-[#E6C7A3] sm:text-xs">
            SRI NILA SILKS <span className="mx-1.5 opacity-70">|</span> SINCE 2005
          </span>
          <p className="mt-5 text-[10px] font-semibold tracking-[.2em] text-white/80 sm:text-xs">{heroSlides[current].eyebrow}</p>
          <h1 className="mt-3 max-w-[650px] font-serif text-[2.65rem] font-medium leading-[1.02] text-[#FAF6F0] sm:text-6xl md:text-7xl lg:text-[5.25rem]">
            {heroSlides[current].title}
          </h1>
          <p className="mt-5 max-w-lg text-sm leading-6 text-[#FAF6F0]/90 sm:text-base sm:leading-7">
            {heroSlides[current].description}
          </p>
          <div className="mt-7 flex flex-wrap gap-3 sm:mt-9">
            <button
              type="button"
              onClick={() => navigate(heroSlides[current].collectionPath)}
              className="inline-flex min-h-12 items-center justify-center gap-2 bg-[#D84B72] px-5 py-3 text-[10px] font-bold tracking-[.13em] text-white transition-colors hover:bg-[#bd3e62] sm:px-7 sm:text-xs"
            >
              SHOP COLLECTION <ArrowUpRight size={15} />
            </button>
            <button
              type="button"
              onClick={() => navigate('/products')}
              className="inline-flex min-h-12 items-center justify-center gap-2 border border-[#E6C7A3]/80 bg-black/10 px-5 py-3 text-[10px] font-bold tracking-[.13em] text-[#FAF6F0] transition-colors hover:bg-[#FAF6F0]/10 sm:px-7 sm:text-xs"
            >
              EXPLORE MORE
            </button>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-5 z-20 flex max-w-[calc(100%-130px)] items-center gap-3 sm:bottom-9 sm:left-8 md:left-14 lg:left-20">
        <span className="min-w-[62px] font-mono text-[11px] tracking-[.08em] text-[#FAF6F0]" aria-live="polite">
          {String(current + 1).padStart(2, '0')} / {String(slideCount).padStart(2, '0')}
        </span>
        <div className="flex items-center gap-1.5 sm:gap-2" aria-label="Choose hero slide">
          {heroSlides.map((slide, index) => (
            <button
              type="button"
              key={slide.eyebrow}
              className={`hero-progress ${index === current ? 'is-active' : ''} ${index < current ? 'is-complete' : ''}`}
              onClick={() => setCurrent(index)}
              aria-label={`Show ${slide.eyebrow.toLowerCase()} slide`}
              aria-current={index === current ? 'step' : undefined}
            >
              <span
                className="hero-progress-fill"
                style={{ animationPlayState: paused ? 'paused' : 'running' }}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="absolute bottom-5 right-5 z-20 flex gap-2 sm:bottom-8 sm:right-8 md:right-14 lg:right-20">
        <button
          type="button"
          onClick={() => move(-1)}
          className="hero-carousel-arrow"
          aria-label="Previous slide"
        >
          <ArrowLeft size={18} />
        </button>
        <button
          type="button"
          onClick={() => move(1)}
          className="hero-carousel-arrow"
          aria-label="Next slide"
        >
          <ArrowRight size={18} />
        </button>
      </div>
    </section>
  );
}
