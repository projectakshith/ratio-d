import type { CSSProperties } from "react";
import styles from "./Emoji.module.scss";

interface EmojiProps {
  children: string;
  className?: string;
  label?: string;
  style?: CSSProperties;
}

export default function Emoji({ children, className, label, style }: EmojiProps) {
  return (
    <span
      className={className ? `${styles.emoji} ${className}` : styles.emoji}
      data-emoji
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
      style={style}
    >
      {children}
    </span>
  );
}
