"use client";

import { useEffect, useId, useRef } from "react";
import { COLOR_THEMES, type ColorTheme } from "@/utils/theme/themeUtils";

import ThemeOption from "./theme-picker/ThemeOption";
import styles from "./theme-picker/RetiredThemeDialog.module.scss";

const replacementIds = new Set<ColorTheme>(["el", "asherah", "yhwh", "baal", "anat", "gad"]);
const replacements = COLOR_THEMES.filter((theme) => replacementIds.has(theme.id));

interface RetiredThemeDialogProps {
  onSelect: (theme: ColorTheme) => void;
  onDismiss: () => void;
}

export default function RetiredThemeDialog({ onSelect, onDismiss }: RetiredThemeDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      data-lenis-prevent
      className={styles.dialog}
    >
      <h2 id={titleId} className={styles.title}>Choose an updated theme</h2>
      <p id={descriptionId} className={styles.description}>
        Your saved palette has been retired. Choose a new palette to use with your current layout.
      </p>
      <ul className={styles.options}>
        {replacements.map((theme) => (
          <li key={theme.id}>
            <ThemeOption theme={theme} variant="dialog" onSelect={() => onSelect(theme.id)} />
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={onDismiss}
        className={styles.dismiss}
      >
        Choose later
      </button>
    </dialog>
  );
}
