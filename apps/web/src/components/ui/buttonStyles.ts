export type ButtonVariant = 'primary' | 'secondary' | 'light' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-espresso text-cream hover:bg-roast',
  secondary: 'border border-espresso/25 bg-transparent text-espresso hover:bg-espresso/5',
  light: 'bg-foam text-espresso hover:bg-white',
  ghost: 'text-espresso hover:bg-espresso/5',
  danger: 'bg-red-800 text-white hover:bg-red-900',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-1.5 text-xs',
  md: 'px-5 py-2.5 text-xs',
  lg: 'px-6 py-3 text-sm',
};

/** Kelas tombol dipakai bersama oleh <Button> dan <LinkButton> agar tampilannya identik. */
export function buttonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  extra = '',
) {
  return `inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-wide whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${extra}`;
}
