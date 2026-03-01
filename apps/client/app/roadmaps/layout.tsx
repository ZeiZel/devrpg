'use client';

import { useState, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Breadcrumb, Button, Spin, Tag } from 'antd';
import { MenuOutlined, CloseOutlined, HomeOutlined } from '@ant-design/icons';
import { useGetRoadmapsQuery } from '../../src/entities/roadmap';
import { useLocale } from '../../src/shared/hooks';
import styles from './layout.module.scss';

interface RoadmapsLayoutProps {
  children: React.ReactNode;
}

export default function RoadmapsLayout({ children }: RoadmapsLayoutProps) {
  const pathname = usePathname();
  const { locale, t } = useLocale();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { data: roadmaps, isLoading } = useGetRoadmapsQuery({ locale });

  const toggleSidebar = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  // Parse pathname to build breadcrumbs
  const buildBreadcrumbs = () => {
    const segments = pathname.split('/').filter(Boolean);
    const items = [
      {
        key: 'home',
        title: (
          <Link href="/">
            <HomeOutlined />
          </Link>
        ),
      },
      {
        key: 'roadmaps',
        title: <Link href="/roadmaps">{t('nav.roadmaps')}</Link>,
      },
    ];

    // If we have a roadmap ID
    if (segments.length > 1 && segments[1] !== 'nodes') {
      const roadmapId = segments[1];
      const roadmap = roadmaps?.find((r) => r.id === roadmapId);
      const roadmapTitle = roadmap
        ? locale === 'ru'
          ? roadmap.titleRu
          : roadmap.titleEn
        : roadmapId;

      items.push({
        key: 'roadmap',
        title: <Link href={`/roadmaps/${roadmapId}`}>{roadmapTitle}</Link>,
      });

      // If we have nodes in the path
      if (segments.includes('nodes') && segments.length > 3) {
        const nodeId = segments[segments.indexOf('nodes') + 1];
        items.push({
          key: 'node',
          title: <span>{t('roadmaps.nodeDetail')}</span>,
        });
      }
    }

    return items;
  };

  const isActive = (roadmapId: string) => {
    return pathname.includes(`/roadmaps/${roadmapId}`);
  };

  return (
    <div className={styles.layout}>
      {/* Mobile overlay */}
      <div
        className={`${styles.overlay} ${sidebarOpen ? styles.overlayVisible : ''}`}
        onClick={closeSidebar}
      />

      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarVisible : ''}`}>
        <div className={styles.sidebarHeader}>
          <h2 className={styles.sidebarTitle}>{t('roadmaps.title')}</h2>
          <Button
            type="text"
            icon={<CloseOutlined />}
            onClick={closeSidebar}
            className={styles.closeButton}
            aria-label="Close sidebar"
          />
        </div>

        {isLoading ? (
          <div className={styles.loading}>
            <Spin />
          </div>
        ) : (
          <nav className={styles.roadmapList}>
            {roadmaps?.map((roadmap) => {
              const title = locale === 'ru' ? roadmap.titleRu : roadmap.titleEn;
              return (
                <Link
                  key={roadmap.id}
                  href={`/roadmaps/${roadmap.id}`}
                  className={`${styles.roadmapItem} ${isActive(roadmap.id) ? styles.active : ''}`}
                  onClick={closeSidebar}
                >
                  <span className={styles.roadmapItemTitle}>{title}</span>
                  <div className={styles.roadmapItemMeta}>
                    <Tag color="blue">{roadmap.type}</Tag>
                    <span>{roadmap.progressPercent}%</span>
                  </div>
                </Link>
              );
            })}
          </nav>
        )}
      </aside>

      {/* Main content */}
      <main className={styles.main}>
        <div className={styles.mobileHeader}>
          <Button
            type="text"
            icon={<MenuOutlined />}
            onClick={toggleSidebar}
            className={styles.menuButton}
            aria-label="Open sidebar"
          />
        </div>

        <Breadcrumb items={buildBreadcrumbs()} className={styles.breadcrumb} />

        {children}
      </main>
    </div>
  );
}
