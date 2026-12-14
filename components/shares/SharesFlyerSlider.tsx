"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play, Sparkles } from "lucide-react";

const flyers = [
  {
    src: "/november flyers-02.png",
    alt: "December share offer flyer",
    title: "December Share Offer",
    description: "Buy two shares and get free membership.",
  },
  {
    src: "/november flyers-03.png",
    alt: "December loan offer flyer",
    title: "Shareholder Loan Benefits",
    description: "Explore reduced loan fees for shareholders.",
  },
];

export default function SharesFlyerSlider() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isPausedByUser, setIsPausedByUser] = useState(false);
  const isPaused = isHovered || isPausedByUser;

  useEffect(() => {
    if (isPaused) return;

    const interval = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % flyers.length);
    }, 6000);

    return () => window.clearInterval(interval);
  }, [isPaused]);

  const showSlide = (index: number) => {
    setActiveSlide((index + flyers.length) % flyers.length);
  };

  return (
    <div
      className="rounded-3xl border border-white/20 bg-white/10 p-3 shadow-2xl backdrop-blur-sm sm:p-4"
      aria-label="YPA Wealth Depot offers carousel"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsHovered(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsHovered(false);
        }
      }}
    >
      <div className="mb-3 flex items-center justify-between px-1 text-white">
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-sky-100">
           Member offers
        </span>
        <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold">
          December specials
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl bg-white shadow-xl">
        <div
          className="flex transition-transform duration-700 ease-in-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${activeSlide * 100}%)` }}
          aria-live="polite"
        >
          {flyers.map((flyer, index) => (
            <div
              key={flyer.src}
              className="relative aspect-[4/5] w-full shrink-0"
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${flyers.length}: ${flyer.title}`}
              aria-hidden={activeSlide !== index}
            >
              <Image
                src={flyer.src}
                alt={flyer.alt}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-contain transition-transform duration-700 hover:scale-[1.02]"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 px-1 pt-4 text-white">
        <div className="min-w-0">
          <p className="truncate font-bold">{flyers[activeSlide].title}</p>
          <p className="mt-1 line-clamp-2 text-sm text-blue-100">
            {flyers[activeSlide].description}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => showSlide(activeSlide - 1)}
            aria-label="Previous offer"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/10 transition hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setIsPausedByUser((paused) => !paused)}
            aria-label={isPaused ? "Resume automatic slides" : "Pause automatic slides"}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/10 transition hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {isPaused ? <Play size={17} aria-hidden="true" /> : <Pause size={17} aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={() => showSlide(activeSlide + 1)}
            aria-label="Next offer"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/10 transition hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3 px-1" aria-label="Choose offer">
        <div className="flex flex-1 gap-2">
          {flyers.map((flyer, index) => (
            <button
              key={flyer.src}
              type="button"
              onClick={() => showSlide(index)}
              aria-label={`Show ${flyer.title}`}
              aria-current={activeSlide === index}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                activeSlide === index ? "bg-sky-300" : "bg-white/30 hover:bg-white/60"
              }`}
            />
          ))}
        </div>
        <span className="text-xs font-semibold tabular-nums text-blue-100">
          0{activeSlide + 1} / 0{flyers.length}
        </span>
      </div>
    </div>
  );
}
