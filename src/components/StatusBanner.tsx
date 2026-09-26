import type { ReactNode } from "react";

type StatusBannerProps = {
  tone: "info" | "warning" | "error";
  children: ReactNode;
};

export function StatusBanner({ tone, children }: StatusBannerProps) {
  return <p className={`status status-${tone}`} role={tone === "error" ? "alert" : "status"}>{children}</p>;
}
