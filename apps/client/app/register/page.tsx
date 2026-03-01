'use client';

import Link from 'next/link';
import { RegisterForm } from '../../src/features/auth';
import styles from './page.module.scss';

export default function RegisterPage() {
  return (
    <div className={styles.container}>
      <RegisterForm />
      <p className={styles.link}>
        Already have an account? <Link href="/login">Login</Link>
      </p>
    </div>
  );
}
