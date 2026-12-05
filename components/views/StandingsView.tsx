import { ErrorNotice, Notice } from "@/components/Notice";
import { StandingsTable } from "@/components/StandingsTable";
import type { Competition } from "@/lib/config";
import { getStandings } from "@/lib/football-data";
import type { LeagueStandings } from "@/lib/types";

/** 1 request / chu kỳ revalidate. */
export async function StandingsView({
  competition,
}: {
  competition: Competition;
}) {
  let data: LeagueStandings | null;

  try {
    data = await getStandings(competition.code);
  } catch (error) {
    return (
      <section className="space-y-4">
        <h1 className="section-title">{competition.name}</h1>
        <ErrorNotice error={error} />
      </section>
    );
  }

  const groups = data?.league.standings ?? [];

  if (groups.length === 0) {
    return (
      <section className="space-y-4">
        <h1 className="section-title">{competition.name}</h1>
        <Notice title={`Chưa có bảng xếp hạng cho ${competition.name}`}>
          Giải này có thể chưa khởi tranh, hoặc là giải cúp không có vòng bảng.
        </Notice>
      </section>
    );
  }

  const multipleGroups = groups.length > 1;

  return (
    <section className="space-y-4">
      <div className="flex items-baseline gap-3">
        <h1 className="section-title">{competition.name}</h1>
        <span aria-hidden className="h-1 flex-1 rounded-full bg-ink" />
        <span className="eyebrow">Bảng xếp hạng</span>
      </div>

      {groups.map((rows, index) => (
        <div key={rows[0]?.group || index} className="space-y-2">
          {multipleGroups ? (
            <h2 className="text-sm font-semibold text-ink-soft">
              {rows[0]?.group || `Bảng ${index + 1}`}
            </h2>
          ) : null}
          <StandingsTable rows={rows} />
        </div>
      ))}
    </section>
  );
}
