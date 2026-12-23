import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import styles from './Button.module.css';

type ButtonProps = ComponentProps<'button'> & {
  /** Render the child element (for example a link) with button styles. */
  asChild?: boolean;
  variant?: 'primary' | 'secondary';
};

export function Button({
  asChild = false,
  variant = 'primary',
  className,
  type = 'button',
  ...props
}: Readonly<ButtonProps>) {
  const Component = asChild ? Slot.Root : 'button';
  return (
    <Component
      className={[styles['button'], styles[variant], className].filter(Boolean).join(' ')}
      {...(asChild ? {} : { type })}
      {...props}
    />
  );
}
