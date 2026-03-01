'use client';

import { useCallback, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Spin, Empty, Button, message } from 'antd';
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  PlayCircleOutlined,
  ExperimentOutlined,
} from '@ant-design/icons';
import {
  useGetRoadmapQuery,
  useGetRoadmapNodeQuery,
  useGetRoadmapProgressQuery,
  useUpdateNodeStatusMutation,
} from '../../../../../src/entities/roadmap';
import { NodeDetail } from '../../../../../src/features/roadmap-progress';
import { useLocale } from '../../../../../src/shared/hooks';
import type { RoadmapNode, UserProgress } from '../../../../../src/shared/types';
import styles from './page.module.scss';

export default function NodeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { locale, t } = useLocale();
  const [messageApi, contextHolder] = message.useMessage();

  const roadmapId = params.id as string;
  const nodeId = params.nodeId as string;

  const { data: roadmap, isLoading: isLoadingRoadmap } = useGetRoadmapQuery(roadmapId);
  const { data: nodeData, isLoading: isLoadingNode } = useGetRoadmapNodeQuery({
    roadmapId,
    nodeId,
  });
  const { data: progress = [] } = useGetRoadmapProgressQuery(roadmapId);
  const [updateNodeStatus, { isLoading: isUpdating }] = useUpdateNodeStatusMutation();

  // Get the node from roadmap schema (fallback if API doesn't return)
  const node = useMemo((): RoadmapNode | null => {
    if (nodeData) return nodeData;
    if (!roadmap) return null;
    return roadmap.schema.nodes.find((n) => n.id === nodeId) || null;
  }, [nodeData, roadmap, nodeId]);

  // Get node progress
  const nodeProgress = useMemo((): UserProgress | undefined => {
    return progress.find((p) => p.nodeId === nodeId);
  }, [progress, nodeId]);

  // Get dependency nodes
  const dependencyNodes = useMemo((): RoadmapNode[] => {
    if (!node || !roadmap) return [];
    return node.dependencies
      .map((depId) => roadmap.schema.nodes.find((n) => n.id === depId))
      .filter((n): n is RoadmapNode => n !== undefined);
  }, [node, roadmap]);

  const handleMarkComplete = useCallback(async () => {
    try {
      await updateNodeStatus({
        roadmapId,
        nodeId,
        status: 'COMPLETED',
      }).unwrap();
      messageApi.success(t('roadmaps.markedComplete'));
    } catch (error) {
      messageApi.error(t('common.error'));
    }
  }, [updateNodeStatus, roadmapId, nodeId, messageApi, t]);

  const handleStartLearning = useCallback(async () => {
    try {
      await updateNodeStatus({
        roadmapId,
        nodeId,
        status: 'IN_PROGRESS',
      }).unwrap();
      messageApi.success(t('roadmaps.startedLearning'));
    } catch (error) {
      messageApi.error(t('common.error'));
    }
  }, [updateNodeStatus, roadmapId, nodeId, messageApi, t]);

  const handleTakeTest = useCallback(() => {
    if (node?.testId) {
      router.push(`/tests/${node.testId}`);
    }
  }, [router, node]);

  const handleDependencyClick = useCallback(
    (depNodeId: string) => {
      router.push(`/roadmaps/${roadmapId}/nodes/${depNodeId}`);
    },
    [router, roadmapId]
  );

  const isLoading = isLoadingRoadmap || isLoadingNode;

  if (isLoading) {
    return (
      <div className={styles.loading}>
        <Spin size="large" />
      </div>
    );
  }

  if (!node || !roadmap) {
    return (
      <div className={styles.error}>
        <Empty description={t('roadmaps.nodeNotFound')} />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {contextHolder}

      {/* Back navigation */}
      <Link href={`/roadmaps/${roadmapId}`} className={styles.backLink}>
        <ArrowLeftOutlined />
        {t('roadmaps.backToRoadmap')}
      </Link>

      {/* Node Detail Component */}
      <div className={styles.nodeDetail}>
        <NodeDetail
          node={node}
          progress={nodeProgress}
          locale={locale}
          dependencyNodes={dependencyNodes}
          onMarkComplete={handleMarkComplete}
          onStartLearning={handleStartLearning}
          onTakeTest={node.testId ? handleTakeTest : undefined}
        />
      </div>

      {/* Action Buttons */}
      <div className={styles.actions}>
        {nodeProgress?.status !== 'COMPLETED' && nodeProgress?.status !== 'SKIPPED' && (
          <>
            {nodeProgress?.status !== 'IN_PROGRESS' && (
              <Button
                type="primary"
                icon={<PlayCircleOutlined />}
                onClick={handleStartLearning}
                loading={isUpdating}
                className={styles.actionButton}
              >
                {t('roadmaps.startLearning')}
              </Button>
            )}
            <Button
              type={nodeProgress?.status === 'IN_PROGRESS' ? 'primary' : 'default'}
              icon={<CheckCircleOutlined />}
              onClick={handleMarkComplete}
              loading={isUpdating}
              className={styles.actionButton}
            >
              {t('roadmaps.markComplete')}
            </Button>
          </>
        )}

        {node.testId && (
          <Button
            icon={<ExperimentOutlined />}
            onClick={handleTakeTest}
            className={styles.actionButton}
          >
            {t('roadmaps.takeTest')}
          </Button>
        )}
      </div>
    </div>
  );
}
