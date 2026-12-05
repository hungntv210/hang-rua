import { CompetitionTabs } from "@/components/CompetitionTabs";
import { LeagueFixturesView } from "@/components/views/LeagueFixturesView";
import {
  COMPETITIONS,
  DEFAULT_FIXTURES_SLUG,
  getCompetitionBySlug,
} from "@/lib/config";

// ISR 1 gio - xem REVALIDATE.fixtures trong lib/config.ts.
// KHONG doi sang `export const dynamic = "force-dynamic"`: Next 14 se ep fetch
// sang no-store va dot het quota 100 request/ngay cua goi free.
export const revalidate = 3600;

export const metadata = {
  title: "Lịch thi đấu",
};

export default function FootballSchedulePage() {
  const competition = getCompetitionBySlug(DEFAULT_FIXTURES_SLUG);

  if (!competition) {
    throw new Error(
      `DEFAULT_FIXTURES_SLUG "${DEFAULT_FIXTURES_SLUG}" khong co trong COMPETITIONS.`,
    );
  }

  return (
    <div className="space-y-6">
      <CompetitionTabs
        competitions={COMPETITIONS}
        basePath="/football/league"
        activeSlug={competition.slug}
      />
      <LeagueFixturesView competition={competition} />
    </div>
  );
}
