'use client';

import { useState, useCallback, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Spin, Empty, Tag, Segmented } from 'antd';
import { BranchesOutlined, CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { useGetRoadmapQuery, useGetRoadmapProgressQuery } from '../../../src/entities/roadmap';
import { RoadmapTree } from '../../../src/widgets/roadmap-tree';
import { useLocale } from '../../../src/shared/hooks';
import type { RoadmapNode } from '../../../src/shared/types';
import styles from './page.module.scss';

export default function RoadmapDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { locale, t } = useLocale();

  const roadmapId = params.id as string;

  const [selectedBranches, setSelectedBranches] = useState<Record<string, string>>({});

  const { data: roadmap, isLoading, error } = useGetRoadmapQuery(roadmapId);
  const { data: progress = [] } = useGetRoadmapProgressQuery(roadmapId);

  // Calculate progress stats
  const progressStats = useMemo(() => {
    if (!roadmap) {
      return { completed: 0, inProgress: 0, total: 0, percent: 0 };
    }

    const nodes = roadmap.schema.nodes.filter((n) => !n.isDeprecated);
    const total = nodes.length;
    const completed = progress.filter((p) => p.status === 'COMPLETED').length;
    const inProgress = progress.filter((p) => p.status === 'IN_PROGRESS').length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { completed, inProgress, total, percent };
  }, [roadmap, progress]);

  const handleNodeClick = useCallback(
    (node: RoadmapNode) => {
      router.push(`/roadmaps/${roadmapId}/nodes/${node.id}`);
    },
    [router, roadmapId]
  );

  const handleBranchSelect = useCallback((branchKey: string, option: string) => {
    setSelectedBranches((prev) => ({
      ...prev,
      [branchKey]: option,
    }));
  }, []);

  if (isLoading) {
    return (
      <div className={styles.loading}>
        <Spin size="large" />
      </div>
    );
  }

  if (error || !roadmap) {
    return (
      <div className={styles.error}>
        <Empty description={t('roadmaps.notFound')} />
      </div>
    );
  }

  const title = locale === 'ru' ? roadmap.titleRu : roadmap.titleEn;
  const description = locale === 'ru' ? roadmap.descriptionRu : roadmap.descriptionEn;
  const hasBranches = roadmap.schema.branches && roadmap.schema.branches.length > 0;

  return (
    <div className={styles.page}>
      {/* Header Section */}
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <div className={styles.titleGroup}>
            <h1 className={styles.title}>{title}</h1>
            <span className={styles.version}>
              {t('roadmaps.version')} {roadmap.version}
            </span>
          </div>

          <div className={styles.badges}>
            <Tag color="blue">{roadmap.type}</Tag>
            {roadmap.isDeprecated && <Tag color="red">{t('common.deprecated')}</Tag>}
            {!roadmap.isPublished && <Tag color="orange">{t('common.draft')}</Tag>}
          </div>
        </div>

        {description && <p className={styles.description}>{description}</p>}
      </header>

      {/* Stats Section */}
      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statValue}>{progressStats.total}</span>
          <span className={styles.statLabel}>{t('roadmaps.totalNodes')}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>{progressStats.completed}</span>
          <span className={styles.statLabel}>{t('roadmaps.completed')}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>{progressStats.inProgress}</span>
          <span className={styles.statLabel}>{t('roadmaps.inProgress')}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>{roadmap.schema.groups.length}</span>
          <span className={styles.statLabel}>{t('roadmaps.groups')}</span>
        </div>
      </div>

      {/* Progress Overview */}
      <div className={styles.progressOverview}>
        <div className={styles.progressHeader}>
          <h3 className={styles.progressTitle}>{t('roadmaps.overallProgress')}</h3>
          <span className={styles.progressPercent}>{progressStats.percent}%</span>
        </div>
        <div className={styles.progressBar}>
          <div
            className={styles.progressFill}
            style={{ width: `${progressStats.percent}%` }}
          />
        </div>
        <div className={styles.progressDetails}>
          <span>
            <CheckCircleOutlined /> {progressStats.completed} {t('roadmaps.completed')}
          </span>
          <span>
            <ClockCircleOutlined /> {progressStats.inProgress} {t('roadmaps.inProgress')}
          </span>
        </div>
      </div>

      {/* Branch Selector */}
      {hasBranches && (
        <div className={styles.branchSection}>
          <h3 className={styles.branchTitle}>
            <BranchesOutlined />
            {t('roadmaps.selectPath')}
          </h3>
          <div className={styles.branchOptions}>
            {roadmap.schema.branches?.map((branch) => (
              <Segmented
                key={branch.key}
                options={[
                  { label: t('roadmaps.all'), value: '' },
                  ...branch.options.map((opt) => ({ label: opt, value: opt })),
                ]}
                value={selectedBranches[branch.key] || ''}
                onChange={(value) => handleBranchSelect(branch.key, value as string)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Roadmap Tree */}
      <section className={styles.treeSection}>
        <h2 className={styles.treeSectionTitle}>{t('roadmaps.learningPath')}</h2>
        <RoadmapTree
          roadmap={roadmap}
          progress={progress}
          onNodeClick={handleNodeClick}
          onBranchSelect={handleBranchSelect}
          selectedBranches={selectedBranches}
        />
      </section>
    </div>
  );
}
