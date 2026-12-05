"use client";

import { LazyMotion } from "framer-motion";

const loadFeatures = () => import("framer-motion").then((res) => res.domMax);

/**
 * Nạp Framer Motion theo kiểu tách nhỏ và trì hoãn (async).
 *
 * `LazyMotion` với hàm `loadFeatures` giúp trang công cộng như trang chủ hay
 * Football không phải tải phần runtime `domMax` trong First Load JS ban đầu;
 * các trang có `TabBar` (`layoutId` / `AnimatePresence`) mới kích hoạt nạp chunk
 * này. Mọi component con phải dùng `m.*` thay cho `motion.*`.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      {children}
    </LazyMotion>
  );
}
