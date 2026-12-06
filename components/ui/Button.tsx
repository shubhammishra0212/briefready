import { forwardRef, type ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost";
type Size = "md" | "lg";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap select-none transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45";

const SIZES: Record<Size, string> = {
  md: "min-h-11 px-4 text-[15px]",
  lg: "min-h-[52px] px-6 text-[16px]",
};

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-ink text-bg hover:bg-[color-mix(in_oklab,var(--ink)_86%,var(--bg))] active:bg-[color-mix(in_oklab,var(--ink)_78%,var(--bg))]",
  secondary: "bg-surface text-ink border border-line-strong hover:bg-paper active:bg-line",
  ghost: "bg-transparent text-ink hover:bg-paper active:bg-line",
};

/** The same look for links (next/link or <a>) that act as buttons. */
export function buttonClass(variant: Variant = "secondary", size: Size = "md", extra = "") {
  return `${BASE} ${SIZES[size]} ${VARIANTS[variant]} ${extra}`;
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "secondary", size = "md", className = "", type = "button", ...rest },
  ref,
) {
  return (
    <button ref={ref} type={type} className={buttonClass(variant, size, className)} {...rest} />
  );
});

/** Small square icon button (still a 44px touch target). */
export const IconButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { label: string }
>(function IconButton({ label, className = "", type = "button", ...rest }, ref) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={`inline-flex size-11 items-center justify-center rounded-full text-muted hover:bg-paper hover:text-ink disabled:opacity-40 ${className}`}
      {...rest}
    />
  );
});
