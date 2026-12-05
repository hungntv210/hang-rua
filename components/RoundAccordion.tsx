"use client";

import { useMemo, useState } from "react";

import { FixtureRow } from "@/components/FixtureRow";
import { Scute, type ScuteState } from "@/components/Scute";
import { formatDayMonth, formatRoundRange, type RoundGroup } from "@/lib/format";

function scuteState(round: RoundGroup): ScuteState {
  if (round.current) return "current";
  if (round.complete) return "played";
  return "upcoming";
}

function shortRoundTick(label: string, index: number): string {
  const numMatch = label.match(/^Vòng\s+(\d+)$/i);
  if (numMatch) return numMatch[1];
  const lower = label.toLowerCase();
  if (lower.includes("league stage")) return "LS";
  if (lower.includes("group stage")) return "GS";
  if (lower.includes("play-off")) return "PO";
  if (lower.includes("round of 16")) return "1/8";
  if (lower.includes("quarter")) return "TK";
  if (lower.includes("semi")) return "BK";
  if (lower.includes("3rd place")) return "3";
  if (lower === "final") return "CK";
  return String(index + 1);
}

function RoundSummary({
  round,
  isOpen,
  onToggle,
}: {
  round: RoundGroup;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const total = round.fixtures.length;

  return (
    <summary
      onClick={(e) => {
        e.preventDefault();
        onToggle();
      }}
      className="focus-ring flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 hover:bg-sky-100/60 [&::-webkit-details-marker]:hidden"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-display text-lg font-extrabold tracking-tight text-ink">
            {round.label}
          </span>
          {round.current ? (
            <span className="rounded-md border-2 border-ink bg-salmon px-2 py-0.5 text-xs font-extrabold text-ink">
              {round.live ? "Đang diễn ra" : "Vòng hiện tại"}
            </span>
          ) : null}
        </div>

        <p className="mt-0.5 text-xs text-ink-soft">
          {total} trận
          <span aria-hidden className="mx-1.5 text-ink-mute">
            ·
          </span>
          {formatRoundRange(round)}
          {round.playedCount > 0 && !round.complete ? (
            <>
              <span aria-hidden className="mx-1.5 text-ink-mute">
                ·
              </span>
              đã đá {round.playedCount}/{total}
            </>
          ) : null}
        </p>
      </div>

      {/* Mũi tên xoay khi mở — <details> giữ class `group`. */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
        className={`h-4 w-4 shrink-0 text-ink-mute transition-transform duration-150 ${
          isOpen ? "rotate-90" : ""
        }`}
      >
        <path
          d="M9 5l7 7-7 7"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </summary>
  );
}

interface Props {
  rounds: RoundGroup[];
  /** Hiện tên giải trong từng dòng — tắt khi cả trang chỉ có một giải. */
  showLeague?: boolean;
  /** Tự mở các vòng khi đang lọc theo CLB. */
  forceExpand?: boolean;
}

const SCUTE_WINDOW = 11;

/**
 * Sống mai tinh gọn (Mẫu 2): dải tiến độ đốt vảy trên đầu + đường sống mai
 * bên trái các vòng đấu + lưới 2 cột trận đấu trên desktop.
 */
export function RoundAccordion({
  rounds,
  showLeague = false,
  forceExpand = false,
}: Props) {
  const [mode, setMode] = useState<"default" | "all">("default");
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});

  const visibleScutes = useMemo(() => {
    if (rounds.length <= SCUTE_WINDOW) {
      return rounds.map((round, index) => ({ round, index }));
    }
    const currentIdx = Math.max(
      0,
      rounds.findIndex((r) => r.current),
    );
    const half = Math.floor(SCUTE_WINDOW / 2);
    const start = Math.max(
      0,
      Math.min(currentIdx - half, rounds.length - SCUTE_WINDOW),
    );
    return rounds
      .slice(start, start + SCUTE_WINDOW)
      .map((round, offset) => ({ round, index: start + offset }));
  }, [rounds]);

  if (rounds.length === 0) return null;

  function isRoundOpen(round: RoundGroup): boolean {
    if (round.key in overrides) return overrides[round.key];
    return mode === "all" || forceExpand || round.current;
  }

  function jumpToRound(round: RoundGroup, idx: number) {
    setOverrides((prev) => ({ ...prev, [round.key]: true }));
    const el = document.getElementById(`round-item-${idx}`);
    if (!el) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <div className="space-y-4">
      {rounds.length > 1 ? (
        <div className="plate flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-3 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <span className="shrink-0 font-display text-sm font-extrabold text-ink">
              Tiến độ vòng đấu
            </span>
            <div className="flex items-center gap-1" role="group" aria-label="Nhảy nhanh tới vòng đấu">
              {visibleScutes.map(({ round, index }) => (
                <button
                  key={round.key}
                  type="button"
                  title={round.label}
                  aria-label={`Mở ${round.label}`}
                  onClick={() => jumpToRound(round, index)}
                  className="focus-ring inline-flex min-h-[38px] min-w-[30px] flex-col items-center justify-center gap-0.5 rounded-md px-1 hover:bg-sky-100"
                >
                  <Scute state={scuteState(round)} size={18} />
                  <span
                    className={`text-xs font-bold tabular-nums leading-none ${
                      round.current ? "text-ink" : "text-ink-mute"
                    }`}
                  >
                    {shortRoundTick(round.label, index)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            aria-pressed={mode === "all"}
            onClick={() => {
              setOverrides({});
              setMode((prev) => (prev === "all" ? "default" : "all"));
            }}
            className="focus-ring min-h-[38px] shrink-0 rounded-full border-2 border-ink bg-ice px-3 py-1 text-xs font-bold text-ink shadow-pop-sm hover:bg-sky-100 active:translate-x-0.5 active:translate-y-0.5 active:shadow-pop-press"
          >
            {mode === "all"
              ? "Chỉ mở vòng hiện tại"
              : `Mở tất cả (${rounds.length})`}
          </button>
        </div>
      ) : null}

      <div className="relative pl-9">
        {/* Đường gờ sống mai dọc bên trái (tâm ở 17px, khớp tâm đốt vảy 36 - 29 + 10 = 17px). */}
        <span
          aria-hidden
          className="absolute bottom-5 left-4 top-5 w-0.5 bg-ink"
        />

        <ol className="space-y-3">
          {rounds.map((round, index) => {
            const isOpen = isRoundOpen(round);
            return (
              <li
                key={round.key}
                id={`round-item-${index}`}
                className="relative scroll-mt-[calc(var(--header-h)+1rem)]"
              >
                {/* Nền trùng màu trang để che đoạn gờ chạy phía sau đốt vảy. */}
                <span
                  aria-hidden
                  className="absolute -left-[29px] top-3.5 flex w-5 justify-center bg-ice py-0.5"
                >
                  <Scute state={scuteState(round)} size={18} />
                </span>

                <details
                  open={isOpen}
                  className={`group plate overflow-hidden ${
                    round.current ? "border-l-[6px] border-l-salmon" : ""
                  }`}
                >
                  <RoundSummary
                    round={round}
                    isOpen={isOpen}
                    onToggle={() =>
                      setOverrides((prev) => ({
                        ...prev,
                        [round.key]: !isOpen,
                      }))
                    }
                  />

                  <ul className="grid grid-cols-1 border-t-2 border-ink sm:grid-cols-2">
                    {round.fixtures.map((fixture) => (
                      <FixtureRow
                        key={fixture.fixture.id}
                        fixture={fixture}
                        showLeague={showLeague}
                        showDate
                        dateLabel={formatDayMonth(fixture.fixture.date)}
                      />
                    ))}
                  </ul>
                </details>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
