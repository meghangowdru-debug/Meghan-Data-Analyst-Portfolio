import type { ReactNode } from "react";

/**
 * A desktop-style application window: title bar with traffic-light buttons,
 * a centred title and an optional slot on the right. Purely presentational:
 * the traffic lights are decorative.
 */
export default function AppWindow({
  title,
  kind = "app",
  extra,
  className,
  children,
}: {
  title: ReactNode;
  kind?: "app" | "terminal" | "editor" | "browser" | "mail";
  extra?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`window window--${kind}${className ? ` ${className}` : ""}`}>
      <div className="window-bar">
        <span className="window-lights" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="window-title">{title}</span>
        <span className="window-extra">{extra}</span>
      </div>
      <div className="window-body">{children}</div>
    </div>
  );
}
