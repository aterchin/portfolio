import {
  CircleAlert,
  CircleCheck,
  Info,
  TriangleAlert,
  FaceExpressionless,
  type LucideIcon,
} from "lucide-react";
import styles from "./Aside.module.css";

// Union type restricts variant to exactly these five strings —
// MDX will typecheck if you pass an invalid value in a .tsx file,
// but in .mdx files it's just a string at authoring time.
export type AsideVariant = "info" | "success" | "warning" | "error" | "snark";

export interface AsideProps {
  variant?: AsideVariant;
  title?: string;
  children: React.ReactNode;
}

const variantIcons: Record<AsideVariant, LucideIcon> = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  error: CircleAlert,
  snark: FaceExpressionless,
};

const variantTitles: Record<AsideVariant, string> = {
  info: "Info",
  success: "Success",
  warning: "Warning",
  error: "Error",
  snark: "Yes No Maybe",
};

export function Aside({
  variant = "info",
  title,
  children,
}: AsideProps) {
  const Icon = variantIcons[variant];
  const resolvedTitle = title ?? variantTitles[variant];

  return (
    <aside
      className={`${styles.aside} ${styles[variant]}`}
      role="note"
      aria-label={resolvedTitle}
    >
      <div className={styles.wrapper}>
        <span className={styles.badge} aria-hidden="true">
          <Icon size={32} strokeWidth={1.5} className={styles.icon} />
        </span>
        <span className={styles.label}>{resolvedTitle}</span>
      </div>
      <div className={styles.content}>
        <div className={styles.body}>{children}</div>
      </div>
    </aside>
  );
}
