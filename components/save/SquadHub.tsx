"use client";

import { useMemo } from "react";

import { Pitch } from "@/components/save/Pitch";
import { SquadList } from "@/components/save/SquadList";
import { JerseyTag, PlayerAvatar, StatBadge, displayName } from "@/components/save/squad-shared";
import type { Lineup } from "@/lib/fc26/lineup";
import type { SavePlayer } from "@/lib/save/types";

/**
 * Trang đội hình: sơ đồ sân bên trái, danh sách theo nhóm vị trí bên phải.
 *
 * ─── VÌ SAO HAI CỘT LỆCH NHAU ───────────────────────────────────────────────
 *
 * Sân có tỉ lệ cố định 3/4 nên chiều cao của nó do chiều rộng quyết định, còn
 * danh sách bên phải thì cao theo số cầu thủ. Ép hai bên bằng nhau sẽ hoặc bóp
 * sân lại, hoặc chừa một khoảng trống lớn dưới nó. Nên cột trái `sticky` và tự
 * dừng lại khi cuộn — người xem giữ được sơ đồ trong tầm mắt trong lúc dò danh
 * sách, đúng việc mà hai khối này sinh ra để làm cùng nhau.
 *
 * Ngưỡng chia cột là 1280px chứ không phải 1024px, và đây là số đo. Sân chiếm
 * 480px; ở 1100px màn hình, phần còn lại chỉ đủ ~500px cho một bảng cần tối
 * thiểu 520px, nên bảng phải cuộn ngang và người xem chỉ thấy cột tên với cột
 * CS. Xếp chồng ở quãng đó thì bảng được trọn bề ngang trang.
 */

interface Props {
  lineup: Lineup;
  /** Mọi cầu thủ đọc được từ save. */
  players: SavePlayer[];
  /** Số áo — chỉ có khi người dùng nạp bản export career. */
  jerseyOf?: Map<number, number>;
  /** Lương mỗi tuần — cùng nguồn với số áo. */
  wageOf?: Map<number, number>;
  /** Tên CLB nhận ra từ roster gốc. `null` với CLB người chơi tự tạo. */
  clubName?: string | null;
}

export function SquadHub({ lineup, players, jerseyOf, wageOf, clubName }: Props) {
  const byId = useMemo(() => {
    const m = new Map<number, SavePlayer>();
    for (const p of players) m.set(p.playerId, p);
    return m;
  }, [players]);

  const starterIds = useMemo(
    () => new Set(lineup.slots.map((s) => s.playerId)),
    [lineup],
  );

  /** Toàn đội, theo thứ tự chỉ số. */
  const squad = useMemo(
    () =>
      lineup.squadIds
        .map((id) => byId.get(id))
        .filter((p): p is SavePlayer => !!p),
    [lineup, byId],
  );

  /**
   * Cả đội trừ 11 người được xếp đá chính.
   *
   * KHÔNG phải danh sách đăng ký trận. Bản trước lấy băng ghế từ bảng team sheet
   * nướng sẵn nên nó đúng là danh sách đăng ký — nhưng của một career tại một
   * thời điểm, không phải của save đang mở. Save không lưu được ai ngồi ghế dự
   * bị, nên chỗ này giờ nói đúng thứ nó biết: những người còn lại của đội.
   */
  const bench = useMemo(
    () =>
      lineup.benchIds
        .filter((id) => !starterIds.has(id))
        .map((id) => byId.get(id))
        .filter((p): p is SavePlayer => !!p),
    [lineup, byId, starterIds],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 className="font-display text-3xl font-extrabold text-ink">
          {clubName ? `${clubName} · ${lineup.formationName}` : lineup.formationName}
        </h2>
        <span className="text-xs tabular-nums text-ink-mute">
          {squad.length} cầu thủ đọc từ save ·{" "}
          {lineup.source === "export" ? (
            <span className="font-semibold text-win">
              đội hình thật{lineup.sheetName ? ` · ${lineup.sheetName}` : ""}
            </span>
          ) : lineup.formationIsReal ? (
            <>
              <span className="font-semibold text-win">sơ đồ thật</span>
              {" · xếp người là gợi ý"}
            </>
          ) : (
            "đội hình gợi ý"
          )}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,480px)_minmax(0,1fr)] xl:gap-8">
        {/* KHỐI TRÁI ───────────────────────────────────────────────────── */}
        <div className="space-y-4 xl:sticky xl:top-[calc(var(--header-h)+1.5rem)] xl:self-start">
          <Pitch lineup={lineup} players={players} jerseyOf={jerseyOf} />

          <section>
            <div className="mb-2 flex items-baseline gap-2">
              <h3 className="font-display text-base font-extrabold text-ink">
                Còn lại trong đội
              </h3>
              <span className="text-xs tabular-nums text-ink-mute">
                Dự bị & dự phòng · {bench.length}
              </span>
            </div>

            {bench.length === 0 ? (
              /* Ô trống có LỜI GIẢI THÍCH, không phải một khung rỗng. */
              <p className="rounded-md border-2 border-dashed border-ink/40 px-3 py-5 text-center text-xs leading-relaxed text-ink-mute">
                Đội chỉ có đúng 11 cầu thủ trong save, không còn ai ngoài đội hình.
              </p>
            ) : (
              <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
                {bench.map((p) => (
                  <li
                    key={p.playerId}
                    className="flex items-center gap-2 rounded-xl border-2 border-ink bg-white px-2 py-1.5"
                  >
                    <PlayerAvatar position={p.position} size={30} />
                    <span className="min-w-0 flex-1 truncate text-[12px] text-ink" title={displayName(p)}>
                      <JerseyTag jersey={jerseyOf?.get(p.playerId)} />
                      {displayName(p)}
                    </span>
                    <StatBadge value={p.overall} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* KHỐI PHẢI ───────────────────────────────────────────────────── */}
        <div className="min-w-0 space-y-4">
          <SquadList
            squad={squad}
            starterIds={starterIds}
            jerseyOf={jerseyOf}
            wageOf={wageOf}
            isRealLineup={lineup.source === "export"}
          />

          <div className="rounded-xl border-2 border-ink/20 bg-sky-100/50 p-3 text-xs leading-relaxed text-ink-soft">
            <p>
              <strong className="text-ink">Dữ liệu đọc thẳng từ save:</strong> danh sách đội, tuổi, vị trí sở trường và hạn hợp đồng.{" "}
              <strong className="text-ink">Giá trị & CS:</strong> ước tính (±1 ở CS); chạm hoặc đưa chuột vào từng ô trên sân để xem người thay thế.
            </p>
            <details className="mt-1.5">
              <summary className="focus-ring cursor-pointer rounded font-semibold text-ink hover:text-royal">
                Chi tiết nguồn dữ liệu & cách xếp đội hình
              </summary>
              <p className="mt-1.5">
                {lineup.source === "export" ? (
                  <>
                    11 suất đá chính là đội hình thật đọc từ bản export career khớp với save; số áo và lương cũng lấy từ đó.{" "}
                  </>
                ) : lineup.formationIsReal ? (
                  <>
                    Sơ đồ {lineup.formationName} đọc thẳng từ team sheet trong save; riêng 11 vị trí xuất phát vẫn là gợi ý theo sở trường và chỉ số.{" "}
                  </>
                ) : (
                  <>
                    Save không lưu vị trí từng người trong 11 suất đá chính, nên trang tự gợi ý sơ đồ mạnh nhất theo vị trí sở trường và chỉ số.{" "}
                  </>
                )}
                Vòng cam quanh avatar là đá lệch tuyến, vòng đỏ là trái vị trí hẳn. Giá trị chuyển nhượng được ước tính theo CS, TN và tuổi.
              </p>
            </details>
          </div>
        </div>
      </div>
    </div>
  );
}
