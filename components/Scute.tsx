export type ScuteState = "played" | "current" | "upcoming";

/**
 * Đốt vảy trên mai rùa — dấu mốc của một vòng đấu trên sống mai.
 *
 * Hình lấy từ chủ thể (vảy mai rùa là hình lục giác) nhưng mã hoá thông tin
 * thật: nhìn dọc sống mai là đọc được tiến độ mùa giải.
 *
 *   tô đặc        -> vòng đã đá xong
 *   viền anh đào  -> vòng hiện tại (màu này chỉ mang nghĩa "đang diễn ra")
 *   để rỗng       -> vòng phía trước
 */
export function Scute({
  state,
  size = 18,
}: {
  state: ScuteState;
  size?: number;
}) {
  const points = "12,1 22,7 22,19 12,25 2,19 2,7";
  const height = Math.round((size * 26) / 24);

  if (state === "played") {
    return (
      <svg viewBox="0 0 24 26" width={size} height={height} aria-hidden>
        <polygon
          points={points}
          className="fill-royal stroke-ink"
          strokeWidth="1.5"
        />
      </svg>
    );
  }

  if (state === "current") {
    return (
      <svg viewBox="0 0 24 26" width={size} height={height} aria-hidden>
        <polygon
          points={points}
          className="fill-salmon stroke-ink"
          strokeWidth="2.2"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 26" width={size} height={height} aria-hidden>
      <polygon
        points={points}
        className="fill-ice stroke-ink-mute"
        strokeWidth="1.8"
      />
    </svg>
  );
}
