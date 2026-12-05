"use client";

import { useEffect, useId, useMemo, useState } from "react";

import { FAVORITES_STORAGE_PREFIX } from "@/lib/config";
import type { ClubOption } from "@/lib/types";

interface Props {
  /** Slug giải — mỗi giải có danh sách CLB yêu thích riêng. */
  competitionSlug: string;
  clubs: ClubOption[];
  /** Nhận lại danh sách id đã chọn; rỗng nghĩa là không lọc. */
  onChange: (selectedIds: number[]) => void;
}

/**
 * Bộ chọn CLB tinh gọn theo Mẫu 2: mặc định thu thành một thanh gọn với nút
 * `Lọc CLB (N)` và các chip đội đang chọn; bấm mở khay để tìm nhanh theo tên.
 * Vẫn lưu vào localStorage riêng cho từng giải.
 */
export function ClubFilter({ competitionSlug, clubs, onChange }: Props) {
  const storageKey = `${FAVORITES_STORAGE_PREFIX}${competitionSlug}`;
  const drawerId = useId();
  const searchId = useId();
  const [selected, setSelected] = useState<number[]>([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const clubById = useMemo(
    () => new Map(clubs.map((club) => [club.id, club])),
    [clubs],
  );

  // Đọc localStorage sau khi mount, không đọc lúc render đầu để tránh hydration mismatch.
  useEffect(() => {
    const validIds = new Set(clubs.map((c) => c.id));
    let restored: number[] = [];
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          restored = parsed.filter(
            (v): v is number => typeof v === "number" && validIds.has(v),
          );
        }
      }
    } catch {
      // localStorage bị chặn hoặc hỏng — bỏ qua, coi như chưa chọn CLB nào.
    }
    setSelected(restored);
    setReady(true);
    onChange(restored);
    // Chỉ chạy khi đổi giải hoặc danh sách CLB hợp lệ đổi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  function toggle(id: number) {
    const next = selected.includes(id)
      ? selected.filter((v) => v !== id)
      : [...selected, id];
    setSelected(next);
    onChange(next);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Không lưu được thì vẫn cho lọc trong phiên này.
    }
  }

  function clearAll() {
    setSelected([]);
    onChange([]);
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // bỏ qua
    }
  }

  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const selectedClubs = useMemo(
    () =>
      selected
        .map((id) => clubById.get(id))
        .filter((club): club is ClubOption => !!club),
    [selected, clubById],
  );

  const filteredClubs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clubs;
    return clubs.filter((c) => c.name.toLowerCase().includes(q));
  }, [clubs, query]);

  if (clubs.length === 0) return null;

  return (
    <section aria-label="Bộ lọc câu lạc bộ" className="plate p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={drawerId}
            onClick={() => setOpen((v) => !v)}
            className="focus-ring inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-ink bg-sky-100 px-4 py-2 font-display text-sm font-extrabold text-ink shadow-pop-sm transition-[background-color,transform] duration-150 hover:bg-sky active:translate-x-0.5 active:translate-y-0.5 active:shadow-pop-press"
          >
            <span>Lọc CLB ({clubs.length})</span>
            <span aria-hidden className="text-xs">
              {open ? "▲" : "▼"}
            </span>
          </button>

          {ready && selectedClubs.length > 0 ? (
            selectedClubs.map((club) => (
              <button
                key={club.id}
                type="button"
                onClick={() => toggle(club.id)}
                aria-label={`Bỏ lọc ${club.name}`}
                className="focus-ring inline-flex min-h-[36px] items-center gap-1.5 rounded-full border-2 border-ink bg-royal px-2.5 py-1 text-xs font-bold text-ice shadow-pop-sm hover:bg-navy active:translate-x-0.5 active:translate-y-0.5 active:shadow-pop-press"
              >
                {club.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={club.logo}
                    alt=""
                    width={16}
                    height={16}
                    loading="lazy"
                    className="h-4 w-4 shrink-0 object-contain"
                  />
                ) : null}
                <span className="max-w-[9rem] truncate">{club.name}</span>
                <span aria-hidden className="ml-0.5 font-extrabold">
                  ×
                </span>
              </button>
            ))
          ) : (
            <span className="text-xs text-ink-soft">Đang hiện cả giải</span>
          )}
        </div>

        {ready && selectedClubs.length > 0 ? (
          <button
            type="button"
            onClick={clearAll}
            className="focus-ring min-h-[38px] rounded-lg px-2.5 py-1 text-xs font-bold text-royal hover:bg-royal-100"
          >
            Bỏ lọc ({selectedClubs.length})
          </button>
        ) : null}
      </div>

      {open ? (
        <div
          id={drawerId}
          className="mt-3 space-y-3 border-t-2 border-ink/15 pt-3"
        >
          <label
            htmlFor={searchId}
            className="flex flex-col gap-1 text-xs font-semibold text-ink-soft"
          >
            Tìm nhanh câu lạc bộ
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nhập tên đội (vd. Chelsea, Bayern…)"
              className="focus-ring w-full max-w-sm rounded-lg border-2 border-ink bg-ice px-3 py-2 text-base text-ink placeholder:text-ink-mute sm:text-sm"
            />
          </label>

          {filteredClubs.length === 0 ? (
            <p className="text-xs text-ink-soft">
              Không có câu lạc bộ nào khớp &ldquo;{query.trim()}&rdquo;.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {filteredClubs.map((club) => {
                const active = selectedSet.has(club.id);
                return (
                  <button
                    key={club.id}
                    type="button"
                    onClick={() => toggle(club.id)}
                    aria-pressed={active}
                    className={`focus-ring inline-flex min-h-[36px] items-center gap-1.5 rounded-full border-2 border-ink px-2.5 py-1 text-xs font-semibold ${
                      active
                        ? "bg-royal text-ice hover:bg-navy"
                        : "bg-white text-ink hover:bg-sky-100"
                    }`}
                  >
                    {club.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={club.logo}
                        alt=""
                        width={16}
                        height={16}
                        loading="lazy"
                        className="h-4 w-4 shrink-0 object-contain"
                      />
                    ) : null}
                    <span className="max-w-[9rem] truncate">{club.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
