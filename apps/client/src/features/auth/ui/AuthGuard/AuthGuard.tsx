'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Spin } from 'antd';
import { useGetProfileQuery } from '../../../../shared/api';
import { useAppDispatch, useAppSelector } from '../../../../shared/hooks';
import { setUser, selectIsAuthenticated, selectUser } from '../../model/authSlice';
import styles from './AuthGuard.module.scss';

interface AuthGuardProps {
  children: ReactNode;
  requireAuth?: boolean;
  requireRole?: 'USER' | 'MANAGER' | 'ADMIN';
  redirectTo?: string;
}

export function AuthGuard({
  children,
  requireAuth = true,
  requireRole,
  redirectTo = '/login',
}: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const user = useAppSelector(selectUser);

  const { data: profile, isLoading, error } = useGetProfileQuery(undefined, {
    skip: isAuthenticated && !!user,
  });

  useEffect(() => {
    if (profile && !isAuthenticated) {
      dispatch(setUser(profile as any));
    }
  }, [profile, isAuthenticated, dispatch]);

  useEffect(() => {
    if (!isLoading && !profile && error && requireAuth) {
      router.replace(`${redirectTo}?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isLoading, profile, error, requireAuth, router, redirectTo, pathname]);

  useEffect(() => {
    if (requireRole && user && user.role !== requireRole) {
      // Check role hierarchy: ADMIN > MANAGER > USER
      const roleHierarchy = { USER: 1, MANAGER: 2, ADMIN: 3 };
      const requiredLevel = roleHierarchy[requireRole];
      const userLevel = roleHierarchy[user.role as keyof typeof roleHierarchy] || 0;

      if (userLevel < requiredLevel) {
        router.replace('/unauthorized');
      }
    }
  }, [requireRole, user, router]);

  if (isLoading) {
    return (
      <div className={styles.loading}>
        <Spin size="large" />
      </div>
    );
  }

  if (requireAuth && !isAuthenticated && !profile) {
    return (
      <div className={styles.loading}>
        <Spin size="large" />
      </div>
    );
  }

  return <>{children}</>;
}
