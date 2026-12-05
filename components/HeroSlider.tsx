"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { buttonClass, type ButtonVariant } from "@/components/ui/Button";
import { Scute } from "@/components/Scute";
import { Sticker } from "@/components/ui/Sticker";
import { stepIndex } from "@/lib/slider";

export interface HeroSlide {
  id: string;
  kicker: string;
  title: string;
  body: string;
  href: string;
  cta: string;
  tone: "navy" | "royal" | "aqua";
  ctaVariant?: ButtonVariant;
  /** Hình minh hoạ sản phẩm thật bên phải hero. */
  art: "pitch" | "schedule";
}

const TONE_CLASS: Record<HeroSlide["tone"], string> = {
  navy: "bg-navy text-ice",
  royal: "bg-royal text-ice",
  aqua: "bg-aqua text-ink",
};

const AUTOPLAY_MS = 6000;

/** Minh hoạ mini Save Reader FC 27: sơ đồ 4-3-3 và Coach Rùa. */
function PitchPreview() {
  return (
    <div className="w-full max-w-[290px] rounded-2xl border-2 border-ink bg-ice p-3 text-ink shadow-pop-sm">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-display text-xs font-extrabold text-ink">Sơ đồ 4-3-3 · FC 27</span>
        <span className="rounded-full border border-ink bg-salmon-100 px-2 py-0.5 text-xs font-bold text-ink">
          Minh hoạ
        </span>
      </div>
      <div
        className="space-y-2 rounded-xl border-2 border-ink bg-[#2B7A4B] p-2.5 text-center font-sans text-xs font-extrabold tabular-nums"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(246,251,254,0.08) 0px, rgba(246,251,254,0.08) 18px, transparent 18px, transparent 36px)",
        }}
      >
        <div className="flex justify-around gap-1">
          <span className="rounded-lg border-2 border-ink bg-pos-fw px-2 py-0.5 text-ice shadow-pop-sm">LW 86</span>
          <span className="rounded-lg border-2 border-ink bg-pos-fw px-2 py-0.5 text-ice shadow-pop-sm">ST 88</span>
          <span className="rounded-lg border-2 border-ink bg-pos-fw px-2 py-0.5 text-ice shadow-pop-sm">RW 85</span>
        </div>
        <div className="flex justify-around gap-1">
          <span className="rounded-lg border-2 border-ink bg-pos-mf px-2 py-0.5 text-ink shadow-pop-sm">CM 84</span>
          <span className="rounded-lg border-2 border-ink bg-pos-mf px-2 py-0.5 text-ink shadow-pop-sm">CDM 86</span>
          <span className="rounded-lg border-2 border-ink bg-pos-mf px-2 py-0.5 text-ink shadow-pop-sm">CM 83</span>
        </div>
        <div className="flex justify-center">
          <span className="rounded-lg border-2 border-ink bg-pos-gk px-2.5 py-0.5 text-ink shadow-pop-sm">GK · 89 POT</span>
        </div>
      </div>
      <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-ink-soft">
        <Image
          src="/brand/mascot-coach.webp"
          alt=""
          width={36}
          height={36}
          className="h-9 w-9 shrink-0 object-contain"
        />
        <span>Web Worker · 0 byte rời máy</span>
      </div>
    </div>
  );
}

/** Minh hoạ mini Lịch thi đấu 6 giải + tiến độ vảy mai Mẫu 2. */
function SchedulePreview() {
  return (
    <div className="w-full max-w-[290px] rounded-2xl border-2 border-ink bg-ice p-3 text-ink shadow-pop-sm">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-display text-xs font-extrabold text-ink">Vòng đấu · 6 giải</span>
        <span className="rounded-full border border-ink bg-sky-100 px-2 py-0.5 text-xs font-bold text-ink">
          Minh hoạ
        </span>
      </div>
      <div className="mb-2 flex items-center gap-1.5 rounded-xl border border-ink/25 bg-white px-2.5 py-1.5">
        <Scute state="played" size={16} />
        <Scute state="played" size={16} />
        <Scute state="current" size={16} />
        <Scute state="upcoming" size={16} />
        <Scute state="upcoming" size={16} />
        <span className="ml-1 text-xs font-semibold text-ink-soft">Vảy mai tiến độ</span>
      </div>
      <div className="space-y-1.5 text-xs font-bold text-ink">
        <div className="flex items-center justify-between rounded-xl border-2 border-ink bg-white px-2.5 py-1.5">
          <span>Ngoại hạng · Vòng 28</span>
          <span className="font-sans text-royal">6 giải</span>
        </div>
        <div className="flex items-center justify-between rounded-xl border-2 border-ink bg-white px-2.5 py-1.5">
          <span>Mỗi giải · Lọc nhanh CLB</span>
          <span className="font-sans text-royal">→</span>
        </div>
      </div>
      <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-ink-soft">
        <Image
          src="/brand/mascot-referee.webp"
          alt=""
          width={36}
          height={36}
          className="h-9 w-9 shrink-0 object-contain"
        />
        <span>C1 · Ngoại hạng · La Liga · +3</span>
      </div>
    </div>
  );
}

const ART = { pitch: PitchPreview, schedule: SchedulePreview } as const;

/**
 * Banner trang chủ: track CSS scroll-snap (vuốt được trên điện thoại mà không
 * cần thư viện), chấm điều hướng gắn gọn đáy khung, tự chạy 6 giây.
 *
 * Tự chạy DỪNG khi: rê chuột hoặc focus vào banner, người dùng bấm Tạm dừng,
 * hoặc máy bật giảm chuyển động.
 */
export function HeroSlider({ slides }: { slides: readonly HeroSlide[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduce(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const goTo = useCallback(
    (i: number) => {
      const track = trackRef.current;
      if (!track) return;
      // Đặt chỉ số ngay, không chờ sự kiện `scroll` gắn với khung hình.
      setIndex(i);
      track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? "auto" : "smooth" });
    },
    [reduce],
  );

  const onScroll = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    setIndex(Math.round(track.scrollLeft / track.clientWidth));
  };

  const running = !hovered && !focused && !paused && !reduce && slides.length > 1;
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => goTo(stepIndex(index, slides.length, 1)), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [running, index, slides.length, goTo]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") goTo(stepIndex(index, slides.length, 1));
    else if (e.key === "ArrowLeft") goTo(stepIndex(index, slides.length, -1));
    else return;
    e.preventDefault();
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Nổi bật trong hang"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
      onKeyDown={onKeyDown}
      className="relative"
    >
      <div className="overflow-hidden rounded-3xl border-4 border-ink bg-white shadow-pop">
        <div
          ref={trackRef}
          onScroll={onScroll}
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((slide, i) => {
            const Art = ART[slide.art];
            return (
              <article
                key={slide.id}
                aria-roledescription="slide"
                aria-label={`${i + 1} / ${slides.length}`}
                aria-hidden={i !== index}
                className={`pop-halftone relative grid w-full shrink-0 snap-start grid-cols-1 items-center gap-5 px-5 py-5 sm:px-9 sm:py-6 md:grid-cols-[1.2fr_auto] ${TONE_CLASS[slide.tone]}`}
              >
                <div className="max-w-xl">
                  <Sticker tone="salmon" tilt={-2}>
                    {slide.kicker}
                  </Sticker>
                  <h2 className="mt-3 font-display text-2xl font-extrabold leading-[1.1] sm:text-4xl" data-audit-label>
                    {slide.title}
                  </h2>
                  <p className="mt-2.5 max-w-md text-sm leading-relaxed sm:text-base">{slide.body}</p>
                  <Link
                    href={slide.href}
                    tabIndex={i === index ? 0 : -1}
                    className={`mt-4 ${buttonClass(slide.ctaVariant ?? "salmon")}`}
                  >
                    {slide.cta}
                  </Link>
                </div>
                <div className="flex justify-center md:justify-end">
                  <Art />
                </div>
              </article>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink bg-ice px-3 py-1 text-ink">
          <div className="flex items-center gap-1">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Slide ${i + 1}: ${slide.title}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => goTo(i)}
                className="focus-ring inline-flex h-11 w-11 items-center justify-center rounded-full"
              >
                <span
                  className={`block h-3 rounded-full border-2 border-ink transition-[width,background-color] duration-200 ${
                    i === index ? "w-6 bg-salmon" : "w-3 bg-white hover:bg-sky-100"
                  }`}
                />
              </button>
            ))}
            <span className="ml-1 font-sans text-xs font-bold tabular-nums text-ink-soft">
              {index + 1} / {slides.length}
            </span>
          </div>
          <button
            type="button"
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
            className="focus-ring inline-flex min-h-[44px] items-center rounded-full border-2 border-ink bg-white px-4 py-1.5 font-display text-xs font-extrabold text-ink shadow-pop-sm hover:bg-sky-100"
          >
            {paused ? "Chạy tiếp" : "Tạm dừng"}
          </button>
        </div>
      </div>
    </section>
  );
}
