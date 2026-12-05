import Image from "next/image";

import { HeroSlider, type HeroSlide } from "@/components/HeroSlider";
import { Scute } from "@/components/Scute";
import { Card } from "@/components/ui/Card";
import { Sticker } from "@/components/ui/Sticker";
import { HOME_CARDS } from "@/lib/home-cards";

const SLIDES: readonly HeroSlide[] = [
  {
    id: "save",
    kicker: "Mới có FC 27",
    title: "Thả file save vào, xem đội hình của bạn",
    body: "Sơ đồ ra sân, tiềm năng, hợp đồng, lò trẻ — đọc thẳng từ file Career Mode, ngay trên trình duyệt.",
    href: "/save-reader",
    cta: "Mở Save Reader",
    tone: "navy",
    ctaVariant: "salmon",
    art: "pitch",
  },
  {
    id: "football",
    kicker: "Sáu giải lớn",
    title: "Lịch đá, bảng điểm, sơ đồ cúp — gom một chỗ",
    body: "Sáu giải lớn châu Âu, lọc nhanh theo CLB. Dữ liệu tự làm mới mỗi giờ.",
    href: "/football",
    cta: "Xem lịch đấu",
    tone: "royal",
    ctaVariant: "ghost",
    art: "schedule",
  },
];

const CREW_MEMBERS = [
  { src: "/brand/mascot-coach.webp", label: "Coach Rùa" },
  { src: "/brand/mascot-referee.webp", label: "Còi Vàng" },
  { src: "/brand/mascot-trophy.webp", label: "Rùa Cúp" },
] as const;

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-12 pt-5 sm:pt-6">
      <header className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-display text-2xl font-extrabold leading-none text-ink sm:text-3xl">
          Hang Rùa
        </h1>
        <p className="text-sm text-ink-soft">
          Lịch 6 giải châu Âu &amp; Save Reader EA FC 26/27 ngay trên trình duyệt.
        </p>
      </header>

      <HeroSlider slides={SLIDES} />

      {/* Tiêu đề lệch trái kèm nhãn dán — hàng đầu hiện trên nếp gấp 1280×720. */}
      <div className="mt-8 flex flex-wrap items-end gap-3">
        <h2 className="font-display text-3xl font-extrabold leading-none text-ink sm:text-4xl">
          Trong hang có gì?
        </h2>
        <Sticker tone="aqua" tilt={2}>
          {HOME_CARDS.filter((c) => c.href).length} ngách đang mở
        </Sticker>
      </div>

      <ul className="mt-5 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {HOME_CARDS.map((card) => (
          <li key={card.id} className={card.size === "lg" ? "col-span-2" : ""}>
            <Card
              tone={card.tone}
              title={card.title}
              href={card.href}
              size={card.size}
              meta={card.meta}
              dashed={!card.href}
              showArrow={Boolean(card.href)}
              art={
                card.mascot ? (
                  <Image
                    src={card.mascot}
                    alt=""
                    width={72}
                    height={72}
                    className="h-14 w-14 shrink-0 object-contain sm:h-16 sm:w-16"
                  />
                ) : (
                  <Scute state="upcoming" size={28} />
                )
              }
              corner={card.isNew ? <Sticker>NEW!</Sticker> : undefined}
            >
              {card.blurb}
            </Card>
          </li>
        ))}
      </ul>

      {/* Dải Biệt đội Rùa: giữ trọn tranh sticker bo tròn/viền sạch không bị cắt. */}
      <section
        aria-label="Kame và Biệt đội Rùa"
        className="mt-10 flex flex-col gap-5 rounded-3xl border-4 border-ink bg-sky-100 p-5 shadow-pop sm:flex-row sm:items-center sm:gap-6 sm:p-7"
      >
        <Image
          src="/brand/mascot-kame.webp"
          alt="Kame, đội trưởng Biệt đội Rùa của Hang Rùa"
          width={128}
          height={128}
          className="h-28 w-28 shrink-0 self-start object-contain sm:h-32 sm:w-32 sm:self-center"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-2xl font-extrabold leading-none text-ink">
              Kame &amp; Biệt đội Rùa
            </h2>
            <Sticker tone="salmon" tilt={-2}>
              4 thành viên
            </Sticker>
          </div>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-base">
            Kame giữ hang, Coach Rùa soi đội hình FC, Còi Vàng theo lịch 6 giải, Rùa Cúp canh bảng điểm &amp; C1.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          {CREW_MEMBERS.map((member) => (
            <figure
              key={member.label}
              className="flex flex-col items-center rounded-2xl border-2 border-ink bg-white px-3 py-2 shadow-pop-sm"
            >
              <Image
                src={member.src}
                alt=""
                width={56}
                height={56}
                className="h-14 w-14 object-contain"
              />
              <figcaption className="mt-1 font-display text-xs font-extrabold text-ink">
                {member.label}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink/15 pt-4 text-xs text-ink-mute">
        <span>Hang Rùa · Đọc save EA FC 100% trên trình duyệt</span>
        <span>Dữ liệu bóng đá từ football-data.org</span>
      </footer>
    </main>
  );
}
