import Link from "next/link";

import { CARD_TOP_CLASS, type CardTone } from "./tones";

interface CardProps {
  tone: CardTone;
  title: string;
  href?: string;
  size?: "sm" | "lg";
  headingLevel?: "h2" | "h3";
  meta?: string;
  art?: React.ReactNode;
  dashed?: boolean;
  showArrow?: boolean;
  children?: React.ReactNode;
  /** Nhãn đặt góc trên phải của đầu thẻ (vd. Sticker NEW). */
  corner?: React.ReactNode;
}

/**
 * Thẻ hai tầng: đầu pastel đơn sắc có chấm bi + tiêu đề đậm, thân trắng. Có
 * `href` thì cả thẻ là một link và có phản hồi nhấn như nút. Thẻ `dashed`
 * tách biệt trực quan cho mục chưa mở.
 */
export function Card({
  tone,
  title,
  href,
  size = "sm",
  headingLevel = "h3",
  meta,
  art,
  dashed = false,
  showArrow = false,
  children,
  corner,
}: CardProps) {
  const Heading = headingLevel;

  if (dashed) {
    return (
      <div
        data-audit-box
        className="flex h-full flex-col justify-between rounded-2xl border-2 border-dashed border-ink/60 bg-ice p-4"
      >
        <div className="flex items-start justify-between gap-3">
          {art ? <span className="shrink-0">{art}</span> : null}
          {meta ? (
            <span className="rounded-full border border-ink/40 bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-ink-soft">
              {meta}
            </span>
          ) : null}
        </div>
        <div className="mt-3">
          <Heading data-audit-label className="font-display text-lg font-extrabold leading-tight text-ink sm:text-xl">
            {title}
          </Heading>
          {children ? (
            <div className="mt-1 text-sm leading-relaxed text-ink-mute">{children}</div>
          ) : null}
        </div>
      </div>
    );
  }

  const base =
    "group relative flex h-full flex-col overflow-hidden rounded-2xl border-2 border-ink bg-white shadow-pop";
  const hasRichHeader = Boolean(art || meta);
  const topHeight = hasRichHeader
    ? size === "lg"
      ? "min-h-[6.5rem]"
      : "min-h-[5.5rem]"
    : size === "lg"
      ? "min-h-[9rem]"
      : "min-h-[6rem]";

  const body = (
    <>
      <div
        className={`pop-halftone relative flex ${
          hasRichHeader ? "items-center gap-3" : "items-end"
        } p-4 ${children ? "" : "flex-1"} ${CARD_TOP_CLASS[tone]} ${topHeight}`}
      >
        {art ? <span className="shrink-0">{art}</span> : null}
        <div className="min-w-0 flex-1">
          {meta ? (
            <span className="mb-1 inline-block rounded-full border border-ink bg-white px-2.5 py-0.5 text-xs font-bold text-ink">
              {meta}
            </span>
          ) : null}
          <Heading data-audit-label className="font-display text-xl font-extrabold leading-tight text-ink sm:text-2xl">
            {title}
          </Heading>
        </div>
        {corner ? <span className="absolute right-3 top-3">{corner}</span> : null}
      </div>
      {children ? (
        <div
          className={`flex-1 border-t-2 border-ink p-4 text-sm leading-relaxed text-ink-soft ${
            href ? "group-hover:bg-sky-100/40" : ""
          } ${showArrow && href ? "flex items-end justify-between gap-3" : ""}`}
        >
          <div className="min-w-0">{children}</div>
          {showArrow && href ? (
            <span
              aria-hidden
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-ice font-display text-sm font-extrabold text-ink shadow-pop-sm"
            >
              →
            </span>
          ) : null}
        </div>
      ) : null}
    </>
  );

  if (!href) return <div data-audit-box className={base}>{body}</div>;
  return (
    <Link
      data-audit-box
      href={href}
      className={`${base} focus-ring transition-[background-color,transform] duration-150 active:translate-x-1 active:translate-y-1 active:shadow-pop-press`}
    >
      {body}
    </Link>
  );
}
