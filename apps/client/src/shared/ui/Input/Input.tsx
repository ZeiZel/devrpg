'use client';

import { Input as AntInput } from 'antd';
import type { InputProps as AntInputProps } from 'antd';
import type { PasswordProps } from 'antd/es/input';
import styles from './Input.module.scss';

export interface InputProps extends AntInputProps {}

export function Input({ className, ...props }: InputProps) {
  return (
    <AntInput
      className={`${styles.input} ${className || ''}`}
      {...props}
    />
  );
}

export function PasswordInput({ className, ...props }: PasswordProps) {
  return (
    <AntInput.Password
      className={`${styles.input} ${className || ''}`}
      {...props}
    />
  );
}
