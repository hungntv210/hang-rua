"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { GROUP_LABEL, GROUP_ORDER, type PositionGroup } from "@/lib/fc26/positions";
import { EMPTY_CRITERIA, filterPlayers, type ScoutCriteria } from "@/lib/fc26/scout";
import { Notice } from "@/components/Notice";
import type { Fc27Career } from "@/lib/fc27/read";
import type { SavePlayer } from "@/lib/save/types";

import { Fc27Table, POT_NOTE, TableNotes } from "./Fc27Table";

const PAGE = 100;

type SortKey = "potential" | "overall" | "growth" | "age" | "name";

const SORTS: { id: SortKey; label: string }[] = [
  { id: "potential", label: "POT cao" },
  { id: "overall", label: "OVR cao" },
  { id: "growth", label: "Còn tăng" },
  { id: "age", label: "Trẻ nhất" },
  { id: "name", label: "Tên" },
];

const toNum = (v: string): number | null =>
  v.trim() === "" || Number.isNaN(Number(v)) ? null : Number(v);

function growth(p: SavePlayer): number {
  if (p.overall === null || p.potential === null) return -1;
  return p.potential - p.overall;
}

/** `players` đã được lọc bằng `scoutPool`: không có người của CLB bạn. */
export function ScoutTab({ players, career }: { players: SavePlayer[]; career: Fc27Career }) {
  const [c, setC] = useState<ScoutCriteria>(EMPTY_CRITERIA);
  const [sort, setSort] = useState<SortKey>("potential");
  const [visible, setVisible] = useState(PAGE);

  const deferred = useDeferredValue(c);

  const update = <K extends keyof ScoutCriteria>(key: K, value: ScoutCriteria[K]) => {
    setC((prev) => ({ ...prev, [key]: value }));
    setVisible(PAGE);
  };

  const result = useMemo(() => {
    const filtered = filterPlayers(players, deferred);
    const cmp: Record<SortKey, (a: SavePlayer, b: SavePlayer) => number> = {
      potential: (a, b) => (b.potential ?? -1) - (a.potential ?? -1),
      overall: (a, b) => (b.overall ?? -1) - (a.overall ?? -1),
      growth: (a, b) => growth(b) - growth(a),
      age: (a, b) => (a.age ?? 999) - (b.age ?? 999),
      name: (a, b) => (a.name ?? "").localeCompare(b.name ?? ""),
    };
    return [...filtered].sort(cmp[sort]);
  }, [players, deferred, sort]);

  const num = (
    key: "minAge" | "maxAge" | "minOverall" | "minPotential" | "minGrowth",
    label: string,
    title?: string,
  ) => (
    <label className="flex flex-col gap-1 text-xs font-semibold text-ink-soft" title={title}>
      <span>{label}</span>
      <input
        type="number"
        inputMode="numeric"
        className="focus-ring w-20 rounded-xl border-2 border-ink bg-ice px-2 py-1 text-base tabular-nums text-ink sm:text-sm"
        value={c[key] ?? ""}
        onChange={(e) => update(key, toNum(e.target.value))}
      />
    </label>
  );

  const toggle = (g: PositionGroup) =>
    update("groups", c.groups.includes(g) ? c.groups.filter((x) => x !== g) : [...c.groups, g]);

  if (career.errors.scout) {
    return (
      <Notice tone="error" title="Không đọc được danh sách cầu thủ">
        {career.errors.scout}
      </Notice>
    );
  }

  return (
    <div className="space-y-4">
      {career.warnings.scout?.map((w) => (
        <Notice key={w} title="Cần lưu ý">
          {w}
        </Notice>
      ))}

      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-3xl font-extrabold text-ink">
          Scout cầu thủ
        </h2>
        <span className="text-xs tabular-nums text-ink-soft">
          {result.length.toLocaleString("vi-VN")} / {players.length.toLocaleString("vi-VN")} cầu thủ
          {career.club ? " ngoài CLB của bạn" : ""}
        </span>
      </div>

      <section aria-label="Bộ lọc Scout FC 27" className="plate space-y-3 p-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex w-full flex-col gap-1 text-xs font-semibold text-ink-soft sm:w-auto sm:min-w-[16rem] sm:flex-1">
            <span>Tìm (tên, CLB, quốc tịch, vị trí, ID)</span>
            <input
              type="search"
              className="focus-ring w-full rounded-xl border-2 border-ink bg-ice px-3 py-2 text-base text-ink placeholder:text-ink-mute sm:text-sm"
              placeholder="Ví dụ: Yamal, Spain, RW…"
              value={c.query}
              onChange={(e) => update("query", e.target.value)}
            />
          </label>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Sắp xếp kết quả">
            {SORTS.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={sort === s.id}
                onClick={() => {
                  setSort(s.id);
                  setVisible(PAGE);
                }}
                className={`tab ${sort === s.id ? "tab-active" : ""}`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3 border-t border-ink/15 pt-3">
          {num("minAge", "Tuổi từ")}
          {num("maxAge", "đến")}
          {num("minOverall", "OVR ≥")}
          {num("minPotential", "POT ≥", POT_NOTE)}
          {num("minGrowth", "POT − OVR ≥", POT_NOTE)}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Lọc theo tuyến">
            {GROUP_ORDER.map((g) => (
              <button
                key={g}
                type="button"
                className={`tab ${c.groups.includes(g) ? "tab-active" : ""}`}
                aria-pressed={c.groups.includes(g)}
                onClick={() => toggle(g)}
              >
                {GROUP_LABEL[g].vi}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setC(EMPTY_CRITERIA);
              setVisible(PAGE);
            }}
            className="focus-ring ml-auto min-h-[38px] rounded-lg px-2.5 py-1 text-xs font-bold text-royal hover:bg-royal-100"
          >
            Xoá lọc
          </button>
        </div>
      </section>

      <p className="text-xs text-ink-soft">
        Đang hiển thị {Math.min(visible, result.length).toLocaleString("vi-VN")} /{" "}
        {result.length.toLocaleString("vi-VN")} cầu thủ khớp. Cột CLB là CLB hiện tại trong save.
      </p>

      <Fc27Table
        players={result.slice(0, visible)}
        empty="Không cầu thủ nào khớp bộ lọc."
        maxHeight="36rem"
        extra={[{ label: "CLB", render: (p) => p.club ?? "–" }]}
      />

      {visible < result.length ? (
        <button type="button" onClick={() => setVisible((v) => v + 200)} className="tab">
          Hiện thêm {Math.min(200, result.length - visible)} cầu thủ
        </button>
      ) : null}

      <TableNotes />
    </div>
  );
}
