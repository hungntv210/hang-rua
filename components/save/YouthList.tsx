"use client";

import {
  PlayerAvatar,
  StatBadge,
  contractLabel,
  displayName,
  JerseyTag,
  toneOf,
} from "@/components/save/squad-shared";
import type { YouthFilterStats } from "@/lib/fc26/youth";
import type { SavePlayer } from "@/lib/save/types";

/**
 * Danh sách cầu thủ trẻ do career sinh ra.
 *
 * ─── CỘT CHÍNH LÀ KHOẢNG PHÁT TRIỂN, KHÔNG PHẢI CHỈ SỐ ──────────────────────
 *
 * Chỉ số hiện tại của một cậu bé 14 tuổi gần như không nói gì. Câu hỏi duy nhất
 * đáng hỏi với nhóm này là "ai đáng giữ", và câu trả lời nằm ở khoảng cách giữa
 * tiềm năng và chỉ số hiện tại. Nên bảng sắp theo tiềm năng và cột `+n` được
 * tô màu, chứ không phải cột CS.
 *
 * ─── PHẢI NÓI RÕ ĐÂY LÀ SUY LUẬN ────────────────────────────────────────────
 *
 * Save chứa toàn bộ roster của game và CLB máy cũng sinh cầu thủ trẻ. Không có
 * cách nào chắc chắn biết ai thuộc học viện của người dùng — bảng nói được điều
 * đó chỉ có trong bản export Lua. Danh sách này lọc theo "do career sinh ra,
 * tuổi học viện, chưa lên đội một", và phần chú thích nói đúng như vậy.
 */

interface Props {
  players: SavePlayer[];
  stats: YouthFilterStats;
  /** Số áo nếu nhận ra được CLB. Cầu thủ trẻ hiếm khi có. */
  jerseyOf?: Map<number, number>;
  /**
   * Danh sách đến từ đâu. Hai chế độ cho hai mức tin cậy rất khác nhau, và
   * người xem không có cách nào tự biết mình đang ở chế độ nào — nên bảng
   * phải nói ra.
   */
  source: "bang" | "suy-luan";
}

export function YouthList({ players, stats, jerseyOf, source }: Props) {
  if (players.length === 0) {
    return (
      <div className="space-y-3">
        <p className="rounded-md border-2 border-dashed border-ink/40 px-4 py-6 text-center text-sm leading-relaxed text-ink-soft">
          Không tìm thấy cầu thủ trẻ nào do career sinh ra trong file save này.
          <br />
          <span className="text-xs text-ink-mute">
            Career mới thường chưa có lứa nào — game sinh cầu thủ học viện sau vài
            tháng trong game.
          </span>
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 className="font-display text-3xl font-extrabold text-ink">
          {players.length} cầu thủ trẻ
        </h2>
        <span className="text-xs text-ink-mute">
          {source === "bang"
            ? "Học viện + đang scout · đọc từ save · sắp theo tiềm năng"
            : "Suy luận từ mọi CLB · sắp theo tiềm năng"}
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl border-2 border-ink bg-white">
        <table className="w-full min-w-[560px] border-collapse text-left">
          <thead>
            <tr className="sticky top-0 z-10 bg-sky text-ink">
              <th scope="col" className="th-cell w-full">
                Cầu thủ
              </th>
              <th scope="col" className="th-cell text-center">
                Tuổi
              </th>
              <th scope="col" className="th-cell text-center" title="Chỉ số tổng hiện tại (tính)">
                CS
              </th>
              <th scope="col" className="th-cell text-center" title="Tiềm năng">
                TN
              </th>
              <th
                scope="col"
                className="th-cell text-center"
                title="Còn tăng được bao nhiêu — thứ đáng quan tâm nhất ở cầu thủ trẻ"
              >
                Còn tăng
              </th>
              <th scope="col" className="th-cell whitespace-nowrap">
                Hết HĐ
              </th>
            </tr>
          </thead>
          <tbody>
            {players.map((p) => {
              const growth =
                p.overall !== null && p.potential !== null ? p.potential - p.overall : null;
              return (
                <tr
                  key={p.playerId}
                  className="border-t border-ink/15 hover:bg-sky-100"
                >
                  <td className="px-2 py-1.5">
                    <div className="flex items-center gap-2">
                      <PlayerAvatar position={p.position} size={32} />
                      <span className="min-w-0">
                        <span
                          className={`block truncate text-[13px] leading-tight ${
                            p.name ? "text-ink" : "text-ink-mute"
                          }`}
                        >
                          <JerseyTag jersey={jerseyOf?.get(p.playerId)} />
                          {displayName(p)}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1.5 tabular-nums text-[10px] leading-none text-ink-mute">
                          {p.nation ? <span>{p.nation}</span> : null}
                          {p.heightCm ? <span>{p.heightCm}cm</span> : null}
                        </span>
                      </span>
                    </div>
                  </td>
                  <td className="px-2 py-1.5 text-center tabular-nums text-xs text-ink-soft">
                    {p.age ?? "—"}
                  </td>
                  <td className="px-2 py-1.5 text-center">
                    <StatBadge value={p.overall} />
                  </td>
                  <td className="px-2 py-1.5 text-center">
                    <StatBadge value={p.potential} />
                  </td>
                  <td className="px-2 py-1.5 text-center">
                    <StatBadge
                      value={growth}
                      tone={toneOf(growth === null ? null : 60 + growth * 2)}
                      title="Tiềm năng trừ chỉ số hiện tại"
                    />
                  </td>
                  <td className="whitespace-nowrap px-2 py-1.5 tabular-nums text-xs text-ink-soft">
                    {contractLabel(p.contractUntil)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="rounded-xl border-2 border-ink/20 bg-sky-100/50 p-3 text-xs leading-relaxed text-ink-soft">
        {source === "bang" ? (
          <>
            <p>
              <strong className="text-ink">Đọc từ bảng học viện trong save:</strong> gồm cả cầu thủ đã ký lẫn đang scout (bảng chưa tách riêng được hai nhóm).
            </p>
            <details className="mt-1.5">
              <summary className="focus-ring cursor-pointer rounded font-semibold text-ink hover:text-royal">
                Chi tiết cách lọc từ {stats.careerCreated} bản ghi
              </summary>
              <p className="mt-1.5">
                Tiềm năng và hạn hợp đồng đọc thẳng từ save; CS tính từ 31 chỉ số thành phần (sai số ±1).
                {stats.inSenior > 0 || stats.tooOld > 0 || stats.implausible > 0
                  ? ` Đã bỏ ${[
                      stats.inSenior > 0 ? `${stats.inSenior} đã lên đội một` : null,
                      stats.tooOld > 0 ? `${stats.tooOld} ngoài tuổi học viện` : null,
                      stats.implausible > 0 ? `${stats.implausible} bản ghi lỗi` : null,
                    ]
                      .filter(Boolean)
                      .join(", ")}.`
                  : ""}
              </p>
            </details>
          </>
        ) : (
          <>
            <p>
              <strong className="text-ink">Danh sách suy luận:</strong> chưa tìm thấy bảng học viện riêng nên có thể gồm cầu thủ trẻ của các CLB khác trong save.
            </p>
            <details className="mt-1.5">
              <summary className="focus-ring cursor-pointer rounded font-semibold text-ink hover:text-royal">
                Chi tiết tiêu chí suy luận
              </summary>
              <p className="mt-1.5">
                Lọc theo cầu thủ do career sinh ra (không có trong roster xuất xưởng), tuổi 14–21 và chưa nằm trong đội một. Từ {stats.careerCreated} bản ghi đã loại {stats.inSenior} lên đội một, {stats.tooOld} ngoài dải tuổi và {stats.implausible} bản ghi không hợp lý.
              </p>
            </details>
          </>
        )}
      </div>
    </div>
  );
}
