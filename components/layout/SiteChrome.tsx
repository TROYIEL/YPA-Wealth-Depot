"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/layout/Header";
import ScrollToTopButton from "@/components/layout/ScrollToTopButton";

export default function SiteChrome() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return <><Header /><ScrollToTopButton /></>;
}
