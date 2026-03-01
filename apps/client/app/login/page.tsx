'use client';

import Link from 'next/link';
import { LoginForm } from '../../src/features/auth';
import styles from './page.module.scss';

export default function LoginPage() {
  return (
    <div className={styles.container}>
      <LoginForm />
      <p className={styles.link}>
        Don't have an account? <Link href="/register">Register</Link>
      </p>
    </div>
  );
}
