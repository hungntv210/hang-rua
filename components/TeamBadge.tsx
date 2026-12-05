import type { TeamRef } from "@/lib/types";

interface Props {
  team: Pick<TeamRef, "id" | "name" | "logo">;
  /** Đảo chiều để đội khách nằm bên phải. */
  align?: "left" | "right";
  size?: number;
  bold?: boolean;
}

export function TeamBadge({
  team,
  align = "left",
  size = 22,
  bold = false,
}: Props) {
  return (
    <span
      className={`flex min-w-0 items-center gap-2 ${
        align === "right" ? "flex-row-reverse text-right" : ""
      }`}
    >
      {team.logo ? (
        // Huy hiệu từ football-data.org — dùng <img> để khỏi phải cấu hình
        // image optimizer của Next cho domain ngoài.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={team.logo}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          className="shrink-0 object-contain"
          style={{ width: size, height: size }}
        />
      ) : null}
      <span className={`truncate text-ink ${bold ? "font-semibold" : "font-medium"}`}>
        {team.name}
      </span>
    </span>
  );
}
