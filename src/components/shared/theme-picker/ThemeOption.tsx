import { Check } from "lucide-react";
import type { ReactNode } from "react";
import type { ThemeMeta } from "@/utils/theme/themeUtils";
import styles from "./ThemeOption.module.scss";

export function ThemeSwatches({
  colors,
  variant,
}: {
  colors: ThemeMeta["swatches"];
  variant: "desktop" | "mobile" | "dialog" | "onboarding" | "feature";
}) {
  return (
    <span className={styles.swatches} data-variant={variant} aria-hidden="true">
      {colors.map((color, index) => (
        <span key={index} className={styles.swatch} style={{ backgroundColor: color }} />
      ))}
    </span>
  );
}

export default function ThemeOption({
  theme, variant, selected, onSelect, label = theme.name, description = theme.description,
}: {
  theme: ThemeMeta;
  variant: "desktop" | "mobile" | "dialog";
  selected?: boolean;
  onSelect: () => void;
  label?: string;
  description?: ReactNode;
}) {
  return (
    <button
      type="button"
      className={styles.option}
      data-variant={variant}
      data-theme-surface={variant === "desktop" ? undefined : ""}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <ThemeSwatches colors={theme.swatches} variant={variant} />
      <span className={styles.copy}>
        <span className={styles.name}>{label}</span>
        <span className={styles.description}>{description}</span>
      </span>
      {variant !== "dialog" && <span className={styles.badge}>{theme.isDark ? "dark" : "light"}</span>}
      {selected && (
        <Check aria-hidden="true" className={styles.check} size={variant === "mobile" ? 18 : 15} strokeWidth={3} />
      )}
    </button>
  );
}
