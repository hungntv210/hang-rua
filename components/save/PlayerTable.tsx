"use client";

import { Fragment, useDeferredValue, useId, useMemo, useState } from "react";

import { StatBadge } from "@/components/save/squad-shared";
import { OVR_ACCURACY } from "@/lib/save/career/ovr-model";
import { ATTRIBUTE_GROUPS, ATTRIBUTE_ORDER } from "@/lib/save/career/schema";
import { GROUP_LABEL, GROUP_ORDER } from "@/lib/fc26/positions";
import { EMPTY_CRITERIA, filterPlayers, type ScoutCriteria } from "@/lib/fc26/scout";
import type { SavePlayer } from "@/lib/save/types";

/** Vị trí trong mảng `attributes`, tra một lần thay vì `indexOf` mỗi ô. */
const ATTR_INDEX = new Map(ATTRIBUTE_ORDER.map((name, i) => [name, i]));

/** Thang màu cho chỉ số thành phần, giữ tương phản >= 4.5:1 trên nền ice. */
function attrColor(value: number): string {
  if (value >= 85) return "font-bold text-win";
  if (value >= 72) return "font-semibold text-royal";
  if (value >= 55) return "text-ink";
  return "text-ink-mute";
}

/** Bảng 31 chỉ số chi tiết của một cầu thủ — đọc thẳng từ save, không suy đoán. */
function PlayerDetail({ player }: { player: SavePlayer }) {
  const groups = ATTRIBUTE_GROUPS.filter((g) =>
    g.group === "Thủ môn" ? player.position === "GK" : player.position !== "GK",
  );

  return (
    <td colSpan={11} className="border-l-4 border-l-royal bg-ice px-4 py-4">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((g) => (
          <div key={g.group}>
            <p className="mb-1.5 font-display text-xs font-extrabold text-ink-soft">
              {g.group}
            </p>
            <ul className="space-y-0.5">
              {g.items.map(([key, label]) => {
                const value = player.attributes[ATTR_INDEX.get(key) ?? -1] ?? 0;
                return (
                  <li key={key} className="flex justify-between gap-4 text-sm">
                    <span className="text-ink-soft">{label}</span>
                    <span className={`tabular-nums ${attrColor(value)}`}>
                      {value || "—"}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <div>
          <p className="mb-1.5 font-display text-xs font-extrabold text-ink-soft">
            Khác
          </p>
          <ul className="space-y-0.5 text-sm">
            <li className="flex justify-between gap-4">
              <span className="text-ink-soft">Kỹ năng</span>
              <span className="tabular-nums text-ink">{player.skillMoves ?? "—"} ★</span>
            </li>
            <li className="flex justify-between gap-4">
              <span className="text-ink-soft">Chân không thuận</span>
              <span className="tabular-nums text-ink">{player.weakFoot ?? "—"} ★</span>
            </li>
            <li className="flex justify-between gap-4">
              <span className="text-ink-soft">Danh tiếng</span>
              <span className="tabular-nums text-ink">
                {player.internationalReputation ?? "—"} ★
              </span>
            </li>
            <li className="flex justify-between gap-4">
              <span className="text-ink-soft">playerId</span>
              <span className="tabular-nums text-ink-mute">{player.playerId}</span>
            </li>
          </ul>
        </div>
      </div>
    </td>
  );
}

type SortKey = "overall" | "potential" | "growth" | "age" | "name";

const SORTS: { id: SortKey; label: string }[] = [
  { id: "potential", label: "Tiềm năng" },
  { id: "overall", label: "Chỉ số" },
  { id: "growth", label: "Còn phát triển" },
  { id: "age", label: "Trẻ nhất" },
  { id: "name", label: "Tên" },
];

/** Số dòng dựng ra mỗi lần. Bảng có hơn 20.000 cầu thủ nên phân trang theo lô. */
const PAGE = 100;

/** Ô số cho một ngưỡng lọc. Để trống nghĩa là KHÔNG lọc, không phải lọc bằng 0. */
function NumberFilter({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | null;
  onChange: (v: number | null) => void;
}) {
  return (
    <label className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
      <span>{label}</span>
      <input
        type="number"
        inputMode="numeric"
        value={value ?? ""}
        onChange={(e) => {
          const raw = e.target.value.trim();
          const n = Number(raw);
          onChange(raw === "" || !Number.isFinite(n) ? null : n);
        }}
        className="focus-ring w-16 rounded-lg border-2 border-ink bg-white px-2 py-1 text-base tabular-nums text-ink sm:text-sm"
      />
    </label>
  );
}

function growth(p: SavePlayer): number {
  if (p.overall === null || p.potential === null) return -1;
  return p.potential - p.overall;
}

/** Nhóm bản ghi đã bỏ qua — báo số lượng thay vì im lặng cắt bớt. */
export interface SkippedGroups {
  /** Icon và hero Ultimate Team: có trong roster game, không thuộc career. */
  icons: number;
  /** Cầu thủ nữ: save chứa cả hai nhánh, career chỉ ở một nhánh. */
  women: number;
}

export function PlayerTable({
  players,
  skipped,
  excludeIds,
}: {
  players: SavePlayer[];
  skipped?: SkippedGroups;
  /** Đội của người chơi — tab Scout loại họ ra, họ đã có tab riêng. */
  excludeIds?: Set<number>;
}) {
  const searchId = useId();
  const [criteria, setCriteria] = useState<ScoutCriteria>(EMPTY_CRITERIA);
  const [sort, setSort] = useState<SortKey>("potential");
  const [visible, setVisible] = useState(PAGE);
  const [openId, setOpenId] = useState<number | null>(null);

  const set = <K extends keyof ScoutCriteria>(key: K, value: ScoutCriteria[K]) => {
    setCriteria((c) => ({ ...c, [key]: value }));
    setVisible(PAGE);
  };

  // Lọc chạy trên hơn 20.000 dòng nên bám thẳng vào ô nhập sẽ giật khi gõ.
  const deferredCriteria = useDeferredValue(criteria);

  const poolCount = useMemo(
    () =>
      excludeIds
        ? players.filter((p) => !excludeIds.has(p.playerId)).length
        : players.length,
    [players, excludeIds],
  );

  const rows = useMemo(() => {
    const filtered = filterPlayers(players, {
      ...deferredCriteria,
      excludeIds: excludeIds ?? null,
    });

    const cmp: Record<SortKey, (a: SavePlayer, b: SavePlayer) => number> = {
      potential: (a, b) => (b.potential ?? -1) - (a.potential ?? -1),
      overall: (a, b) => (b.overall ?? -1) - (a.overall ?? -1),
      growth: (a, b) => growth(b) - growth(a),
      age: (a, b) => (a.age ?? 999) - (b.age ?? 999),
      name: (a, b) => (a.name ?? "").localeCompare(b.name ?? ""),
    };
    return [...filtered].sort(cmp[sort]);
  }, [players, deferredCriteria, excludeIds, sort]);

  const shown = rows.slice(0, visible);
  const unnamed = useMemo(() => players.filter((p) => p.name === null).length, [players]);
  const dropped = (skipped?.icons ?? 0) + (skipped?.women ?? 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-3xl font-extrabold text-ink">
          Scout cầu thủ
        </h2>
        <span className="text-xs tabular-nums text-ink-soft">
          Hiển thị {rows.length.toLocaleString("vi-VN")} / {poolCount.toLocaleString("vi-VN")} cầu thủ
        </span>
      </div>

      <div className="rounded-xl border-2 border-ink/20 bg-sky-100/50 p-3 text-xs leading-relaxed text-ink-soft">
        <p>
          <strong className="text-ink">Bấm vào tên cầu thủ</strong> để mở 31 chỉ số chi tiết đọc từ save. CS tính từ chỉ số thành phần (±1), riêng cột CLB gốc lấy theo dữ liệu đầu mùa.
        </p>
        <details className="mt-1.5">
          <summary className="focus-ring cursor-pointer rounded font-semibold text-ink hover:text-royal">
            Ghi chú nguồn dữ liệu{dropped > 0 ? ` · đã bỏ ${dropped.toLocaleString("vi-VN")} bản ghi ngoài career nam` : ""}
          </summary>
          <p className="mt-1.5">
            CS tái dựng với độ chính xác ±1 ở {(OVR_ACCURACY.withinOne * 100).toFixed(1)}% trường hợp; tiềm năng, ngày sinh, thể hình, vị trí và quốc tịch đọc thẳng từ save.
            {dropped > 0
              ? ` Đã loại ${[
                  skipped?.women ? `${skipped.women.toLocaleString("vi-VN")} cầu thủ nữ` : null,
                  skipped?.icons ? `${skipped.icons.toLocaleString("vi-VN")} icon/hero Ultimate Team` : null,
                ]
                  .filter(Boolean)
                  .join(" và ")}.`
              : ""}
            {unnamed > 0
              ? ` Còn ${unnamed.toLocaleString("vi-VN")} cầu thủ chưa có tên trong kho tên công khai (vẫn đọc đủ chỉ số).`
              : ""}
          </p>
        </details>
      </div>

      <section aria-label="Bộ lọc và sắp xếp Scout" className="plate space-y-3 p-4">
        <div className="flex flex-wrap items-end gap-3">
          <label
            htmlFor={searchId}
            className="flex min-w-[16rem] flex-1 flex-col gap-1 text-xs font-semibold text-ink-soft"
          >
            Tìm theo tên, CLB gốc, quốc tịch, vị trí hoặc ID
            <input
              id={searchId}
              type="search"
              value={criteria.query}
              onChange={(e) => set("query", e.target.value)}
              placeholder="Ví dụ: Saka, Brazil, CM, Real Madrid…"
              className="focus-ring w-full rounded-lg border-2 border-ink bg-ice px-3 py-2 text-base text-ink placeholder:text-ink-mute sm:text-sm"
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

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-ink/15 pt-3 text-sm">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Lọc theo tuyến">
            <span className="text-xs font-semibold text-ink-soft">Tuyến</span>
            {GROUP_ORDER.map((g) => {
              const on = criteria.groups.includes(g);
              return (
                <button
                  key={g}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    set(
                      "groups",
                      on ? criteria.groups.filter((x) => x !== g) : [...criteria.groups, g],
                    )
                  }
                  className={`tab ${on ? "tab-active" : ""}`}
                >
                  {GROUP_LABEL[g].vi}
                </button>
              );
            })}
          </div>

          <NumberFilter label="Tuổi từ" value={criteria.minAge} onChange={(v) => set("minAge", v)} />
          <NumberFilter label="đến" value={criteria.maxAge} onChange={(v) => set("maxAge", v)} />
          <NumberFilter label="CS ≥" value={criteria.minOverall} onChange={(v) => set("minOverall", v)} />
          <NumberFilter label="TN ≥" value={criteria.minPotential} onChange={(v) => set("minPotential", v)} />
          <NumberFilter
            label="Còn tăng ≥"
            value={criteria.minGrowth}
            onChange={(v) => set("minGrowth", v)}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-sm">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink-soft">
            <input
              type="checkbox"
              className="focus-ring h-4 w-4 rounded border-2 border-ink accent-royal"
              checked={criteria.onlyNewgen}
              onChange={(e) => set("onlyNewgen", e.target.checked)}
            />
            Chỉ cầu thủ do career sinh ra
          </label>

          <button
            type="button"
            onClick={() => {
              setCriteria(EMPTY_CRITERIA);
              setVisible(PAGE);
            }}
            className="focus-ring min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-bold text-royal hover:bg-royal-100"
          >
            Xoá lọc
          </button>
        </div>
      </section>

      <div className="max-h-[42rem] overflow-auto rounded-xl border-2 border-ink bg-white shadow-pop-sm">
        <table className="w-full min-w-[54rem] border-collapse text-left text-sm">
          <thead className="sticky top-0 z-10 bg-sky text-ink">
            <tr>
              <th scope="col" className="th-cell px-3">Cầu thủ</th>
              <th
                scope="col"
                className="th-cell"
                title="CLB theo dữ liệu công khai của EA đầu mùa — không phải CLB hiện tại trong career"
              >
                CLB gốc
              </th>
              <th scope="col" className="th-cell">Quốc tịch</th>
              <th scope="col" className="th-cell text-center">VT</th>
              <th scope="col" className="th-cell text-center">Tuổi</th>
              <th scope="col" className="th-cell text-center">CS</th>
              <th scope="col" className="th-cell text-center">TN</th>
              <th scope="col" className="th-cell text-center">+</th>
              <th scope="col" className="th-cell">Ngày sinh</th>
              <th scope="col" className="th-cell text-right">Cao</th>
              <th scope="col" className="th-cell px-3 text-right">Nặng</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((p) => {
              const grow = growth(p);
              const open = openId === p.playerId;
              const detailId = `fc26-player-detail-${p.playerId}`;
              return (
                <Fragment key={p.playerId}>
                  <tr className="border-t border-ink/15 hover:bg-sky-100/70">
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setOpenId(open ? null : p.playerId)}
                          aria-expanded={open}
                          aria-controls={detailId}
                          className="focus-ring inline-flex items-center gap-1.5 rounded py-0.5 text-left font-medium text-ink hover:text-royal"
                        >
                          <span
                            aria-hidden
                            className={`inline-block text-xs text-ink-mute transition-transform duration-150 ${
                              open ? "rotate-90 text-royal" : ""
                            }`}
                          >
                            ▸
                          </span>
                          <span>
                            {p.name ?? (
                              <span className="text-ink-mute">
                                {p.nation ? `Cầu thủ ${p.nation}` : `#${p.playerId}`}
                              </span>
                            )}
                          </span>
                        </button>
                        {p.nameSource === "newgen" ? (
                          <span
                            title="Cầu thủ do Career Mode sinh ra — tên lấy từ chính file save"
                            className="rounded-md border border-aqua bg-aqua-100 px-1.5 py-0.5 text-xs font-bold tabular-nums text-ink"
                          >
                            Newgen
                          </span>
                        ) : null}
                        {p.name === null ? (
                          <span
                            title="Không có trong DB nhúng và cũng không phải cầu thủ do career sinh ra"
                            className="rounded-md border border-lose bg-lose-wash px-1.5 py-0.5 text-xs font-bold text-lose"
                          >
                            Chưa có tên
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-2 py-2 text-xs text-ink-soft">{p.club ?? "—"}</td>
                    <td className="px-2 py-2 text-xs text-ink-soft">{p.nation ?? "—"}</td>
                    <td className="px-2 py-2 text-center text-xs font-semibold text-ink">{p.position}</td>
                    <td className="px-2 py-2 text-center text-xs tabular-nums text-ink-soft">{p.age ?? "—"}</td>
                    <td className="px-2 py-2 text-center">
                      <StatBadge value={p.overall} />
                    </td>
                    <td className="px-2 py-2 text-center">
                      <StatBadge value={p.potential} />
                    </td>
                    <td className="px-2 py-2 text-center text-xs font-semibold tabular-nums text-ink-soft">
                      {grow > 0 ? `+${grow}` : grow === 0 ? "0" : "—"}
                    </td>
                    <td className="whitespace-nowrap px-2 py-2 text-xs tabular-nums text-ink-soft">{p.birthDate ?? "—"}</td>
                    <td className="px-2 py-2 text-right text-xs tabular-nums text-ink-soft">
                      {p.heightCm ? `${p.heightCm}cm` : "—"}
                    </td>
                    <td className="px-3 py-2 text-right text-xs tabular-nums text-ink-soft">
                      {p.weightKg ? `${p.weightKg}kg` : "—"}
                    </td>
                  </tr>
                  {open ? (
                    <tr id={detailId}>
                      <PlayerDetail player={p} />
                    </tr>
                  ) : null}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {visible < rows.length ? (
        <button type="button" onClick={() => setVisible((v) => v + PAGE * 5)} className="tab">
          Hiện thêm {Math.min(PAGE * 5, rows.length - visible)} cầu thủ
        </button>
      ) : null}

      {rows.length === 0 ? (
        <p className="rounded-xl border-2 border-dashed border-ink/40 bg-white py-8 text-center text-sm text-ink-soft">
          Không có cầu thủ nào khớp bộ lọc.
        </p>
      ) : null}
    </div>
  );
}
