import clsx from "clsx";
import { type HTMLAttributes } from "react";

export function PastelCard({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx(
        "rounded-3xl bg-white/85 backdrop-blur-md p-6 shadow-soft",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
