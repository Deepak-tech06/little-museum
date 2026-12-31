import type { ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
}

export function Button({
  children,
  variant = 'primary',
  className = '',
  ...props
}: ButtonProps) {
  const variantStyles = {
    primary:
      'bg-rose text-cream shadow-[0_8px_20px_-4px_rgba(229,70,111,0.45)] hover:bg-crimson',
    secondary:
      'bg-cream/90 text-ink border border-gold/40 shadow-sm hover:bg-parchment',
    ghost:
      'bg-transparent text-current hover:bg-ink/5',
  }[variant];

  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.08 }}
      className={`inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3 font-heading text-base font-medium tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-50 ${variantStyles} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
