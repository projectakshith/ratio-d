"use client";

import { useEffect, useId, useRef } from "react";
import { COLOR_THEMES, type ColorTheme } from "@/utils/theme/themeUtils";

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
      className="m-auto max-h-[85dvh] w-[calc(100%_-_2rem)] max-w-md overflow-y-auto rounded-3xl border border-theme-border bg-theme-bg p-6 text-theme-text shadow-2xl backdrop:bg-black/70"
    >
      <h2 id={titleId} className="text-xl font-bold">Choose an updated theme</h2>
      <p id={descriptionId} className="mt-2 text-sm">
        Your saved palette has been retired. Choose a new palette to use with your current layout.
      </p>
      <ul className="mt-5 space-y-2">
        {replacements.map(({ id, name, description, swatches }) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => onSelect(id)}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-theme-border bg-theme-surface px-4 py-3 text-left hover:border-theme-highlight focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:[outline-color:var(--theme-highlight)]"
            >
              <span>
                <span className="block font-bold">{name}</span>
                <span className="block text-sm">{description}</span>
              </span>
              <span aria-hidden="true" className="flex shrink-0 gap-1">
                {swatches.map((color) => (
                  <span key={color} className="h-4 w-4 rounded-full border border-theme-border" style={{ backgroundColor: color }} />
                ))}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={onDismiss}
        className="mt-4 rounded-lg px-2 py-2 text-sm font-semibold underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:[outline-color:var(--theme-highlight)]"
      >
        Choose later
      </button>
    </dialog>
  );
}
