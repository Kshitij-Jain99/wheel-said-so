import { type ButtonHTMLAttributes, type PropsWithChildren, memo } from 'react';

type ControlButtonProps = PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    label: string;
  }
>;

export const ControlButton = memo(function ControlButton({
  children,
  label,
  className = '',
  ...props
}: ControlButtonProps) {
  return (
    <button
      aria-label={label}
      title={label}
      className={`rounded-md border border-slate-200 bg-slate-100 px-3 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-300 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-slate-100 dark:border-white/10 dark:bg-white/10 dark:text-zinc-100 dark:hover:bg-white/15 dark:disabled:hover:bg-white/10 ${className}`}
      type="button"
      {...props}
    >
      {children}
    </button>
  );
});

