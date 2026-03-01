'use client';

import { Card, Tag, Progress, Typography } from 'antd';
import { useRouter } from 'next/navigation';
import type { Roadmap } from '../../../../shared/types';
import styles from './RoadmapCard.module.scss';

const { Title, Text } = Typography;

interface RoadmapCardProps {
  roadmap: Roadmap;
  progress?: { completed: number; total: number };
  locale?: 'en' | 'ru';
}

export function RoadmapCard({ roadmap, progress, locale = 'en' }: RoadmapCardProps) {
  const router = useRouter();
  const title = locale === 'ru' ? roadmap.titleRu : roadmap.titleEn;
  const description = locale === 'ru' ? roadmap.descriptionRu : roadmap.descriptionEn;

  const progressPercent = progress
    ? Math.round((progress.completed / progress.total) * 100)
    : 0;

  const handleClick = () => {
    router.push(`/roadmaps/${roadmap.id}`);
  };

  return (
    <Card
      className={styles.card}
      hoverable
      onClick={handleClick}
    >
      <div className={styles.header}>
        <Title level={4} className={styles.title}>
          {title}
        </Title>
        <Tag color={roadmap.isDeprecated ? 'red' : 'blue'}>
          v{roadmap.version}
        </Tag>
      </div>

      {description && (
        <Text type="secondary" className={styles.description}>
          {description}
        </Text>
      )}

      {progress && (
        <div className={styles.progress}>
          <Progress
            percent={progressPercent}
            size="small"
            status={progressPercent === 100 ? 'success' : 'active'}
          />
          <Text type="secondary">
            {progress.completed} / {progress.total} nodes
          </Text>
        </div>
      )}

      <div className={styles.footer}>
        <Tag>{roadmap.type}</Tag>
        {roadmap.schema.branches?.map((branch) => (
          <Tag key={branch.key} color="purple">
            {branch.key}: {branch.options.join(', ')}
          </Tag>
        ))}
      </div>
    </Card>
  );
}
