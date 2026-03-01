'use client';

import { useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Card, Input, Radio, Empty, Spin, Tag } from 'antd';
import type { RadioChangeEvent } from 'antd';
import { SearchOutlined, NodeIndexOutlined } from '@ant-design/icons';
import { useGetRoadmapsQuery, type RoadmapListItem } from '../../src/entities/roadmap';
import { useLocale } from '../../src/shared/hooks';
import styles from './page.module.scss';

const ROADMAP_TYPES = [
  { label: 'All', value: '' },
  { label: 'Frontend', value: 'frontend' },
  { label: 'Backend', value: 'backend' },
  { label: 'DevOps', value: 'devops' },
  { label: 'Mobile', value: 'mobile' },
  { label: 'AI/ML', value: 'ai-ml' },
] as const;

interface RoadmapCardItemProps {
  roadmap: RoadmapListItem;
  locale: 'en' | 'ru';
  onClick: () => void;
}

function RoadmapCardItem({ roadmap, locale, onClick }: RoadmapCardItemProps) {
  const title = locale === 'ru' ? roadmap.titleRu : roadmap.titleEn;
  const description = locale === 'ru' ? roadmap.descriptionRu : roadmap.descriptionEn;

  return (
    <Card className={styles.card} onClick={onClick} hoverable>
      <div className={styles.cardHeader}>
        <h3 className={styles.cardTitle}>{title}</h3>
        <Tag color="blue" className={styles.cardType}>
          {roadmap.type}
        </Tag>
      </div>

      {description && (
        <p className={styles.cardDescription}>{description}</p>
      )}

      <div className={styles.cardStats}>
        <div className={styles.cardStat}>
          <span className={styles.statLabel}>
            <NodeIndexOutlined /> Nodes
          </span>
          <span className={styles.statValue}>{roadmap.nodeCount || roadmap.schema.nodes.length}</span>
        </div>
        <div className={styles.cardStat}>
          <span className={styles.statLabel}>Version</span>
          <span className={styles.statValue}>v{roadmap.version}</span>
        </div>
      </div>

      <div className={styles.cardProgress}>
        <div className={styles.progressHeader}>
          <span className={styles.progressLabel}>Progress</span>
          <span className={styles.progressPercent}>{roadmap.progressPercent || 0}%</span>
        </div>
        <div className={styles.progressBar}>
          <div
            className={styles.progressFill}
            style={{ width: `${roadmap.progressPercent || 0}%` }}
          />
        </div>
      </div>
    </Card>
  );
}

export default function RoadmapsPage() {
  const router = useRouter();
  const { locale, t } = useLocale();

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');

  const { data: roadmaps, isLoading, error } = useGetRoadmapsQuery({
    locale,
    type: typeFilter || undefined,
  });

  const filteredRoadmaps = useMemo(() => {
    if (!roadmaps) return [];

    if (!searchQuery.trim()) return roadmaps;

    const query = searchQuery.toLowerCase().trim();
    return roadmaps.filter((roadmap) => {
      const title = (locale === 'ru' ? roadmap.titleRu : roadmap.titleEn).toLowerCase();
      const description = (locale === 'ru' ? roadmap.descriptionRu : roadmap.descriptionEn)?.toLowerCase() || '';
      return title.includes(query) || description.includes(query);
    });
  }, [roadmaps, searchQuery, locale]);

  const handleRoadmapClick = useCallback(
    (roadmapId: string) => {
      router.push(`/roadmaps/${roadmapId}`);
    },
    [router]
  );

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchQuery(e.target.value);
    },
    []
  );

  const handleTypeChange = useCallback(
    (e: RadioChangeEvent) => {
      setTypeFilter(e.target.value as string);
    },
    []
  );

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>{t('roadmaps.title')}</h1>

        <div className={styles.filters}>
          <Input
            placeholder={t('roadmaps.search')}
            prefix={<SearchOutlined />}
            value={searchQuery}
            onChange={handleSearchChange}
            className={styles.search}
            allowClear
          />

          <Radio.Group
            value={typeFilter}
            onChange={handleTypeChange}
            optionType="button"
            buttonStyle="solid"
            className={styles.typeFilter}
          >
            {ROADMAP_TYPES.map((type) => (
              <Radio.Button key={type.value} value={type.value}>
                {type.label}
              </Radio.Button>
            ))}
          </Radio.Group>
        </div>
      </div>

      <div className={styles.grid}>
        {isLoading ? (
          <div className={styles.loading}>
            <Spin size="large" />
          </div>
        ) : error ? (
          <div className={styles.empty}>
            <Empty description={t('common.error')} />
          </div>
        ) : filteredRoadmaps.length === 0 ? (
          <div className={styles.empty}>
            <Empty
              description={
                searchQuery
                  ? t('roadmaps.noSearchResults')
                  : t('roadmaps.noRoadmaps')
              }
            />
          </div>
        ) : (
          filteredRoadmaps.map((roadmap) => (
            <RoadmapCardItem
              key={roadmap.id}
              roadmap={roadmap}
              locale={locale}
              onClick={() => handleRoadmapClick(roadmap.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}
