'use client';

import { Layout, Menu, Button, Dropdown, Avatar, Space, Switch } from 'antd';
import {
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
  MenuOutlined,
  GlobalOutlined,
  BulbOutlined,
} from '@ant-design/icons';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLogoutMutation } from '../../../shared/api';
import { useAppDispatch, useAppSelector, useLocale, useTheme } from '../../../shared/hooks';
import { clearUser, selectIsAuthenticated, selectUser } from '../../../features/auth/model/authSlice';
import type { Locale } from '../../../shared/config/i18n';
import styles from './Header.module.scss';

const { Header: AntHeader } = Layout;

export function Header() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const user = useAppSelector(selectUser);
  const [logout] = useLogoutMutation();
  const { locale, setLocale, t } = useLocale();
  const { mode, toggleMode } = useTheme();

  const handleLogout = async () => {
    try {
      await logout().unwrap();
      dispatch(clearUser());
      router.push('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleLocaleChange = (newLocale: Locale) => {
    setLocale(newLocale);
  };

  const navItems = [
    { key: 'home', label: <Link href="/">{t('nav.home')}</Link> },
    { key: 'roadmaps', label: <Link href="/roadmaps">{t('nav.roadmaps')}</Link> },
    { key: 'tests', label: <Link href="/tests">{t('nav.tests')}</Link> },
    { key: 'posts', label: <Link href="/posts">{t('nav.posts')}</Link> },
    ...(isAuthenticated
      ? [{ key: 'chat', label: <Link href="/chat">{t('nav.chat')}</Link> }]
      : []),
  ];

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: <Link href="/profile">{t('profile.title')}</Link>,
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: <Link href="/settings">{t('profile.settings')}</Link>,
    },
    { type: 'divider' as const },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: t('auth.logout'),
      danger: true,
      onClick: handleLogout,
    },
  ];

  const localeMenuItems = [
    {
      key: 'en',
      label: 'English',
      onClick: () => handleLocaleChange('en'),
    },
    {
      key: 'ru',
      label: 'Русский',
      onClick: () => handleLocaleChange('ru'),
    },
  ];

  return (
    <AntHeader className={styles.header}>
      <div className={styles.container}>
        <Link href="/" className={styles.logo}>
          DevRPG
        </Link>

        <Menu
          mode="horizontal"
          items={navItems}
          className={styles.nav}
          selectable={false}
        />

        <div className={styles.actions}>
          <Dropdown menu={{ items: localeMenuItems }} placement="bottom">
            <Button type="text" icon={<GlobalOutlined />}>
              {locale.toUpperCase()}
            </Button>
          </Dropdown>

          <Switch
            checkedChildren={<BulbOutlined />}
            unCheckedChildren={<BulbOutlined />}
            checked={mode === 'dark'}
            onChange={toggleMode}
          />

          {isAuthenticated && user ? (
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Space className={styles.user}>
                <Avatar
                  src={user.avatarUrl}
                  icon={!user.avatarUrl && <UserOutlined />}
                  size="small"
                />
                <span className={styles.username}>{user.displayName}</span>
                <span className={styles.level}>Lvl {user.level}</span>
              </Space>
            </Dropdown>
          ) : (
            <Space>
              <Button type="text" onClick={() => router.push('/login')}>
                {t('auth.login')}
              </Button>
              <Button type="primary" onClick={() => router.push('/register')}>
                {t('auth.register')}
              </Button>
            </Space>
          )}
        </div>
      </div>
    </AntHeader>
  );
}
