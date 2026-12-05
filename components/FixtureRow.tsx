import { TeamBadge } from "@/components/TeamBadge";
import { isFinished, isLive, scoreOrKickoff, statusLabel } from "@/lib/format";
import type { Fixture } from "@/lib/types";

interface Props {
  fixture: Fixture;
  /** Hiện tên giải trong dòng phụ — dùng cho lịch của một đội đá nhiều giải. */
  showLeague?: boolean;
  /** Hiện tên vòng trong dòng phụ — tắt khi đã nhóm sẵn theo vòng. */
  showRound?: boolean;
  /** Hiện ngày trong dòng phụ — bật khi danh sách không nhóm theo ngày. */
  showDate?: boolean;
  dateLabel?: string;
}

/**
 * Một ô trận đấu gọn cho lưới 2 cột (Mẫu 2).
 */
export function FixtureRow({
  fixture,
  showLeague = false,
  showRound = false,
  showDate = false,
  dateLabel,
}: Props) {
  const live = isLive(fixture);
  const finished = isFinished(fixture);
  const status = statusLabel(fixture);

  const leftParts: string[] = [];
  if (showDate && dateLabel) leftParts.push(dateLabel);
  if (showLeague && fixture.league.name) leftParts.push(fixture.league.name);
  if (showRound && fixture.league.round) leftParts.push(fixture.league.round);

  return (
    <li className="border-b border-ink/15 px-3.5 py-2.5 last:border-b-0 hover:bg-sky-100/50 sm:odd:border-r sm:odd:border-ink/15 sm:[&:nth-last-child(2):nth-child(odd)]:border-b-0">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <TeamBadge team={fixture.teams.home} size={20} />

        <span
          className={`min-w-[3.25rem] rounded-full px-2 py-0.5 text-center font-display text-xs font-extrabold tabular-nums ${
            live
              ? "border-2 border-ink bg-salmon text-ink"
              : finished
                ? "border-2 border-ink bg-royal-100 text-ink"
                : "border border-ink/30 bg-ice font-bold text-ink"
          }`}
        >
          {scoreOrKickoff(fixture)}
        </span>

        <TeamBadge team={fixture.teams.away} align="right" size={20} />
      </div>

      <div className="mt-1 flex items-center justify-between gap-2 text-xs text-ink-soft">
        <span className="min-w-0 truncate">
          {leftParts.length > 0 ? leftParts.join(" · ") : "\u00A0"}
        </span>
        <span
          className={
            live
              ? "shrink-0 font-bold text-ink underline decoration-salmon decoration-[3px] underline-offset-2"
              : "shrink-0"
          }
        >
          {status}
        </span>
      </div>
    </li>
  );
}
