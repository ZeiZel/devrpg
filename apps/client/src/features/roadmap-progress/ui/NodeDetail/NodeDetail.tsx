'use client';

import { Card, Tag, Button, Typography, Alert, List } from 'antd';
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  PlayCircleOutlined,
  StopOutlined,
  ExperimentOutlined,
  WarningOutlined,
  LinkOutlined,
} from '@ant-design/icons';
import type { RoadmapNode, UserProgress, ProgressStatus } from '../../../../shared/types';
import styles from './NodeDetail.module.scss';

const { Title, Text, Paragraph } = Typography;

interface NodeDetailProps {
  node: RoadmapNode;
  progress?: UserProgress;
  locale: 'en' | 'ru';
  dependencyNodes?: RoadmapNode[];
  onMarkComplete?: () => void;
  onStartLearning?: () => void;
  onTakeTest?: () => void;
}

const STATUS_CONFIG: Record<
  ProgressStatus,
  { color: string; icon: React.ReactNode; labelEn: string; labelRu: string }
> = {
  NOT_STARTED: {
    color: 'default',
    icon: <StopOutlined />,
    labelEn: 'Not Started',
    labelRu: 'Не начато',
  },
  IN_PROGRESS: {
    color: 'processing',
    icon: <ClockCircleOutlined />,
    labelEn: 'In Progress',
    labelRu: 'В процессе',
  },
  COMPLETED: {
    color: 'success',
    icon: <CheckCircleOutlined />,
    labelEn: 'Completed',
    labelRu: 'Завершено',
  },
  SKIPPED: {
    color: 'warning',
    icon: <StopOutlined />,
    labelEn: 'Skipped',
    labelRu: 'Пропущено',
  },
};

const LABELS = {
  en: {
    markComplete: 'Mark as Complete',
    startLearning: 'Start Learning',
    takeTest: 'Take Test',
    dependencies: 'Dependencies',
    dependenciesHint: 'Complete these nodes first:',
    noDependencies: 'No dependencies',
    deprecatedTitle: 'Deprecated Node',
    deprecatedMessage:
      'This node has been deprecated and may be removed in future versions. Consider skipping it or checking for updated content.',
    completedAt: 'Completed at',
  },
  ru: {
    markComplete: 'Отметить как завершённое',
    startLearning: 'Начать обучение',
    takeTest: 'Пройти тест',
    dependencies: 'Зависимости',
    dependenciesHint: 'Сначала завершите эти темы:',
    noDependencies: 'Нет зависимостей',
    deprecatedTitle: 'Устаревшая тема',
    deprecatedMessage:
      'Эта тема устарела и может быть удалена в будущих версиях. Рассмотрите возможность её пропуска или поиска обновлённого контента.',
    completedAt: 'Завершено',
  },
};

export function NodeDetail({
  node,
  progress,
  locale,
  dependencyNodes = [],
  onMarkComplete,
  onStartLearning,
  onTakeTest,
}: NodeDetailProps) {
  const labels = LABELS[locale];
  const title = locale === 'ru' ? node.titleRu : node.titleEn;
  const description = locale === 'ru' ? node.descriptionRu : node.descriptionEn;

  const status = progress?.status ?? 'NOT_STARTED';
  const statusConfig = STATUS_CONFIG[status];

  const isNotStarted = status === 'NOT_STARTED';
  const isCompleted = status === 'COMPLETED';
  const showStartButton = isNotStarted && onStartLearning;
  const showCompleteButton = !isCompleted && status !== 'SKIPPED' && onMarkComplete;
  const showTestButton = node.testId && onTakeTest;

  const formatCompletedDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(locale === 'ru' ? 'ru-RU' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <Card className={styles.card}>
      {node.isDeprecated && (
        <Alert
          className={styles.deprecatedAlert}
          type="warning"
          showIcon
          icon={<WarningOutlined />}
          message={labels.deprecatedTitle}
          description={labels.deprecatedMessage}
        />
      )}

      <div className={styles.header}>
        <Title level={3} className={styles.title}>
          {title}
        </Title>
        <Tag
          color={statusConfig.color}
          icon={statusConfig.icon}
          className={styles.statusTag}
        >
          {locale === 'ru' ? statusConfig.labelRu : statusConfig.labelEn}
        </Tag>
      </div>

      {description && (
        <Paragraph className={styles.description}>{description}</Paragraph>
      )}

      {progress?.completedAt && (
        <Text type="secondary" className={styles.completedDate}>
          {labels.completedAt}: {formatCompletedDate(progress.completedAt)}
        </Text>
      )}

      <div className={styles.dependencies}>
        <Title level={5} className={styles.sectionTitle}>
          <LinkOutlined /> {labels.dependencies}
        </Title>
        {dependencyNodes.length > 0 ? (
          <>
            <Text type="secondary" className={styles.dependenciesHint}>
              {labels.dependenciesHint}
            </Text>
            <List
              className={styles.dependencyList}
              size="small"
              dataSource={dependencyNodes}
              renderItem={(depNode) => (
                <List.Item className={styles.dependencyItem}>
                  <Text>{locale === 'ru' ? depNode.titleRu : depNode.titleEn}</Text>
                </List.Item>
              )}
            />
          </>
        ) : (
          <Text type="secondary">{labels.noDependencies}</Text>
        )}
      </div>

      <div className={styles.actions}>
        {showStartButton && (
          <Button
            type="primary"
            icon={<PlayCircleOutlined />}
            onClick={onStartLearning}
            className={styles.actionButton}
          >
            {labels.startLearning}
          </Button>
        )}

        {showCompleteButton && (
          <Button
            type={isNotStarted ? 'default' : 'primary'}
            icon={<CheckCircleOutlined />}
            onClick={onMarkComplete}
            className={styles.actionButton}
          >
            {labels.markComplete}
          </Button>
        )}

        {showTestButton && (
          <Button
            icon={<ExperimentOutlined />}
            onClick={onTakeTest}
            className={styles.actionButton}
          >
            {labels.takeTest}
          </Button>
        )}
      </div>
    </Card>
  );
}
