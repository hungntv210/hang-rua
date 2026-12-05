import Link from "next/link";

import type { Competition } from "@/lib/config";

interface Props {
  competitions: Competition[];
  activeSlug?: string;
  /** Tiền tố đường dẫn, ví dụ "/football/standings". */
  basePath: string;
}

export function CompetitionTabs({
  competitions,
  activeSlug,
  basePath,
}: Props) {
  return (
    <nav
      aria-label="Chọn giải đấu"
      className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {competitions.map((competition) => {
        const active = competition.slug === activeSlug;
        return (
          <Link
            key={competition.slug}
            href={`${basePath}/${competition.slug}`}
            aria-current={active ? "page" : undefined}
            className={`tab ${active ? "tab-active" : ""}`}
          >
            {competition.name}
          </Link>
        );
      })}
    </nav>
  );
}
