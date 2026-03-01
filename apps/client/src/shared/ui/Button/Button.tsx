'use client';

import { Button as AntButton } from 'antd';
import type { ButtonProps as AntButtonProps } from 'antd';
import styles from './Button.module.scss';

export interface ButtonProps extends Omit<AntButtonProps, 'variant'> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
}

export function Button({ variant = 'primary', className, ...props }: ButtonProps) {
  const variantClass = styles[variant] || '';

  return (
    <AntButton
      className={`${styles.button} ${variantClass} ${className || ''}`}
      {...props}
    />
  );
}
