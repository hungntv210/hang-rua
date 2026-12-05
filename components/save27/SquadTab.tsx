"use client";

import { useMemo } from "react";

import { Notice } from "@/components/Notice";
import { Pitch } from "@/components/save/Pitch";
import type { Lineup } from "@/lib/fc26/lineup";
import type { Fc27Career } from "@/lib/fc27/read";
import type { SavePlayer } from "@/lib/save/types";

import { Fc27Table, TableNotes } from "./Fc27Table";

interface Props {
  career: Fc27Career;
  lineup: Lineup | null;
  players: SavePlayer[];
  byId: Map<number, SavePlayer>;
  jerseyOf: Map<number, number>;
}

/** Thủ môn → hậu vệ (trái sang phải) → tiền vệ → tiền đạo. Vị trí lạ xếp cuối. */
const POSITION_ORDER = ["GK", "LB", "LWB", "CB", "RB", "RWB", "CDM", "CM", "LM", "RM", "CAM", "LW", "RW", "CF", "ST"];
const rank = (p: SavePlayer) => {
  const i = POSITION_ORDER.indexOf(p.position ?? "");
  return i < 0 ? POSITION_ORDER.length : i;
};

export function SquadTab({ career, lineup, players, byId, jerseyOf }: Props) {
  // Những người KHÔNG đá chính — 11 người đá chính đã nằm trên sân.
  const bench = useMemo(() => {
    const starters = new Set(lineup?.slots.map((s) => s.playerId) ?? []);
    return career.squad
      .filter((l) => !starters.has(l.playerId))
      .map((l) => byId.get(l.playerId))
      .filter((p): p is SavePlayer => Boolean(p))
      .sort((a, b) => rank(a) - rank(b) || (b.overall ?? 0) - (a.overall ?? 0));
  }, [career.squad, byId, lineup]);
  const captain = career.lineup?.captainId ? byId.get(career.lineup.captainId) : null;

  // Không có CLB thì không có gì để hiện; lỗi riêng phần sơ đồ thì vẫn hiện cả đội.
  if (!career.club) {
    return (
      <Notice tone="error" title="Không đọc được đội hình">
        {career.errors.squad ?? "Không xác định được CLB người chơi."}
      </Notice>
    );
  }

  return (
    <div className="space-y-4">
      {career.errors.squad ? (
        <Notice tone="error" title="Không đọc được sơ đồ đội hình ra sân">
          {career.errors.squad} Danh sách cả đội bên dưới vẫn đọc đúng.
        </Notice>
      ) : null}
      {career.warnings.squad?.map((w) => (
        <Notice key={w} title="Cần lưu ý">
          {w}
        </Notice>
      ))}
      <h2 className="font-display text-2xl font-extrabold text-ink">
        {career.club?.name}
        {lineup ? ` · ${lineup.formationName}` : ""}
        <span className="ml-2 font-sans text-xs font-medium text-ink-soft">
          {lineup ? `team sheet “${lineup.sheetName}”` : ""}
          {captain ? ` · đội trưởng ${captain.name}` : ""}
          {" · đội hình thật đọc thẳng từ save"}
        </span>
      </h2>
      <div className={`grid grid-cols-1 gap-6 ${lineup ? "lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]" : ""}`}>
        {lineup ? (
          <div className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
            <Pitch lineup={lineup} players={players} jerseyOf={jerseyOf} maxWidth={620} />
          </div>
        ) : null}
        <div className="space-y-2">
          <h3 className="font-display text-base font-extrabold text-ink">
            {lineup ? "Còn lại trong đội" : "Cả đội"} ({bench.length})
          </h3>
          <Fc27Table players={bench} jerseyOf={jerseyOf} maxHeight="none" empty="Không có cầu thủ nào ngoài đội hình ra sân." />
          <TableNotes />
        </div>
      </div>
    </div>
  );
}
