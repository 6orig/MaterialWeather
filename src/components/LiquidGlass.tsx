import type { ReactNode, CSSProperties } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Apply the interactive lift + extra refraction on hover (liquid themes). */
  pressable?: boolean;
  as?: "div" | "button" | "section";
  onClick?: () => void;
}

/**
 * Glass surface. The look is driven entirely by the active theme:
 *  - liquid themes render Apple-style translucent material with specular
 *    edges, a moving refraction sheen, and a lift-on-interaction.
 *  - tonal themes render Material 3 surfaces.
 */
export default function LiquidGlass({
  children,
  className = "",
  style,
  pressable = false,
  as = "div",
  onClick,
}: Props) {
  const Tag = as as any;
  const cls = `glass ${pressable ? "glass-pressable" : ""} ${className}`.trim();
  return (
    <Tag
      className={cls}
      style={style}
      onClick={onClick}
      {...(onClick ? { role: "button", tabIndex: 0 } : {})}
    >
      {children}
    </Tag>
  );
}
