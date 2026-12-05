/**
 * Lưới thẻ trang chủ. Thay cho `lib/modules.ts` cũ: thay vì ba "mục" chung
 * chung, mỗi thẻ trỏ thẳng vào một thứ dùng được.
 *
 * Tone xen kẽ để không có hai thẻ liền kề cùng màu (kiểm ở `npm run check:ui`);
 * `size: "lg"` chiếm hai cột trên desktop — nhịp to/nhỏ có chủ đích.
 */
export type HomeCardTone = "sky" | "aqua" | "royal" | "salmon";

export interface HomeCard {
  id: string;
  title: string;
  blurb: string;
  meta: string;
  href?: string;
  tone: HomeCardTone;
  size: "sm" | "lg";
  isNew?: boolean;
  mascot?: string;
}

export const HOME_CARDS: readonly HomeCard[] = [
  {
    id: "fc27",
    title: "Save Reader FC 27",
    blurb: "Thả file save vào, xem đội hình thật, sơ đồ, lò trẻ, cầu thủ cho mượn. Không byte nào rời khỏi máy bạn.",
    meta: "Offline · Worker",
    href: "/save-reader/fc27",
    tone: "salmon",
    size: "lg",
    isNew: true,
    mascot: "/brand/mascot-coach.webp",
  },
  {
    id: "schedule",
    title: "Lịch thi đấu",
    blurb: "Sáu giải lớn, từng vòng đấu, lọc nhanh theo CLB.",
    meta: "6 giải · Theo vòng",
    href: "/football",
    tone: "royal",
    size: "sm",
    mascot: "/brand/mascot-referee.webp",
  },
  {
    id: "standings",
    title: "Bảng xếp hạng",
    blurb: "Sáu giải, ai đang leo, ai đang tụt.",
    meta: "6 giải · Điểm số",
    href: "/football/standings",
    tone: "aqua",
    size: "sm",
    mascot: "/brand/mascot-trophy.webp",
  },
  {
    id: "cup",
    title: "Sơ đồ cúp",
    blurb: "Nhánh đấu loại trực tiếp.",
    meta: "C1 · Loại trực tiếp",
    href: "/football/bracket",
    tone: "sky",
    size: "sm",
    mascot: "/brand/mascot-trophy.webp",
  },
  {
    id: "fc26",
    title: "Save Reader FC 26",
    blurb: "Đội hình gợi ý, cầu thủ trẻ và scout từ save FC 26.",
    meta: "Save + CSV",
    href: "/save-reader/fc26",
    tone: "aqua",
    size: "lg",
    mascot: "/brand/mascot-coach.webp",
  },
  {
    id: "soon",
    title: "Sắp có",
    blurb: "Rùa đang đào thêm một ngách mới.",
    meta: "Đang đào",
    tone: "royal",
    size: "sm",
  },
];
