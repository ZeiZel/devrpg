'use client';

import { useState, useMemo, useCallback } from 'react';
import { Collapse, Tag, Tooltip, Modal, Empty, Badge, Segmented } from 'antd';
import {
  CheckCircleFilled,
  ClockCircleOutlined,
  LockOutlined,
  PlayCircleOutlined,
  RightOutlined,
  DownOutlined,
  BranchesOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { useLocale } from '../../../shared/hooks';
import type {
  Roadmap,
  RoadmapNode,
  RoadmapGroup,
  RoadmapModule,
  UserProgress,
  ProgressStatus,
  BranchConfig,
} from '../../../shared/types';
import styles from './RoadmapTree.module.scss';

interface RoadmapTreeProps {
  roadmap: Roadmap;
  progress?: UserProgress[];
  onNodeClick?: (node: RoadmapNode) => void;
  onBranchSelect?: (branchKey: string, option: string) => void;
  selectedBranches?: Record<string, string>;
  /** Whether to show deprecated nodes. Defaults to true. */
  showDeprecated?: boolean;
}

interface NodeWithStatus extends RoadmapNode {
  status: ProgressStatus;
  isLocked: boolean;
}

export function RoadmapTree({
  roadmap,
  progress = [],
  onNodeClick,
  onBranchSelect,
  selectedBranches = {},
  showDeprecated = true,
}: RoadmapTreeProps) {
  const { locale } = useLocale();
  const [expandedGroups, setExpandedGroups] = useState<string[]>([]);
  const [expandedModules, setExpandedModules] = useState<string[]>([]);
  const [selectedNode, setSelectedNode] = useState<RoadmapNode | null>(null);
  const [branchModalVisible, setBranchModalVisible] = useState(false);
  const [activeBranch, setActiveBranch] = useState<BranchConfig | null>(null);

  const { groups, modules, nodes } = roadmap.schema;

  // Get localized text helper
  const getText = useCallback(
    (titleEn: string, titleRu: string) => {
      return locale === 'ru' ? titleRu : titleEn;
    },
    [locale]
  );

  // Build progress map for quick lookup
  const progressMap = useMemo(() => {
    const map = new Map<string, ProgressStatus>();
    progress.forEach((p) => {
      map.set(p.nodeId, p.status);
    });
    return map;
  }, [progress]);

  // Check if a node is locked (dependencies not completed)
  const isNodeLocked = useCallback(
    (node: RoadmapNode): boolean => {
      if (node.dependencies.length === 0) return false;
      return node.dependencies.some((depId) => {
        const depStatus = progressMap.get(depId);
        return depStatus !== 'COMPLETED' && depStatus !== 'SKIPPED';
      });
    },
    [progressMap]
  );

  // Get nodes with computed status
  const nodesWithStatus = useMemo((): NodeWithStatus[] => {
    return nodes.map((node) => ({
      ...node,
      status: progressMap.get(node.id) || 'NOT_STARTED',
      isLocked: isNodeLocked(node),
    }));
  }, [nodes, progressMap, isNodeLocked]);

  // Group nodes by group and module
  const groupedNodes = useMemo(() => {
    const result: Record<string, Record<string, NodeWithStatus[]>> = {};

    // Filter nodes based on selected branches and deprecated visibility
    const filteredNodes = nodesWithStatus.filter((node) => {
      // Filter out deprecated nodes if showDeprecated is false
      if (!showDeprecated && node.isDeprecated) return false;

      if (!node.branchKey) return true;
      const selectedOption = selectedBranches[node.branchKey];
      if (!selectedOption) return true;

      // Find the branch config
      const branchConfig = roadmap.schema.branches?.find(
        (b) => b.key === node.branchKey
      );
      if (!branchConfig) return true;

      // Show node only if it matches selected branch option
      return branchConfig.affectsNodes.includes(node.id)
        ? node.id.includes(selectedOption) || node.branchKey === selectedOption
        : true;
    });

    filteredNodes.forEach((node) => {
      const groupId = node.groupId;
      const moduleId = node.moduleId || '__ungrouped__';

      if (!result[groupId]) {
        result[groupId] = {};
      }
      if (!result[groupId][moduleId]) {
        result[groupId][moduleId] = [];
      }
      result[groupId][moduleId].push(node);
    });

    return result;
  }, [nodesWithStatus, selectedBranches, roadmap.schema.branches, showDeprecated]);

  // Sort groups and modules by order
  const sortedGroups = useMemo(() => {
    return [...groups].sort((a, b) => a.order - b.order);
  }, [groups]);

  const getModulesForGroup = useCallback(
    (groupId: string): RoadmapModule[] => {
      return modules
        .filter((m) => m.groupId === groupId)
        .sort((a, b) => a.order - b.order);
    },
    [modules]
  );

  // Calculate group completion
  const getGroupStats = useCallback(
    (groupId: string) => {
      const groupNodes = nodesWithStatus.filter(
        (n) => n.groupId === groupId && !n.isDeprecated
      );
      const completed = groupNodes.filter(
        (n) => n.status === 'COMPLETED' || n.status === 'SKIPPED'
      ).length;
      return { completed, total: groupNodes.length };
    },
    [nodesWithStatus]
  );

  // Calculate module completion
  const getModuleStats = useCallback(
    (moduleId: string) => {
      const moduleNodes = nodesWithStatus.filter(
        (n) => n.moduleId === moduleId && !n.isDeprecated
      );
      const completed = moduleNodes.filter(
        (n) => n.status === 'COMPLETED' || n.status === 'SKIPPED'
      ).length;
      return { completed, total: moduleNodes.length };
    },
    [nodesWithStatus]
  );

  const handleNodeClick = (node: RoadmapNode) => {
    setSelectedNode(node);
    onNodeClick?.(node);
  };

  const handleBranchClick = (branchConfig: BranchConfig) => {
    setActiveBranch(branchConfig);
    setBranchModalVisible(true);
  };

  const handleBranchOptionSelect = (option: string) => {
    if (activeBranch) {
      onBranchSelect?.(activeBranch.key, option);
    }
    setBranchModalVisible(false);
    setActiveBranch(null);
  };

  const renderStatusIcon = (node: NodeWithStatus) => {
    if (node.isLocked) {
      return <LockOutlined className={styles.iconLocked} />;
    }
    switch (node.status) {
      case 'COMPLETED':
        return <CheckCircleFilled className={styles.iconCompleted} />;
      case 'IN_PROGRESS':
        return <PlayCircleOutlined className={styles.iconInProgress} />;
      case 'SKIPPED':
        return <ClockCircleOutlined className={styles.iconSkipped} />;
      default:
        return <ClockCircleOutlined className={styles.iconNotStarted} />;
    }
  };

  const renderNode = (node: NodeWithStatus) => {
    const title = getText(node.titleEn, node.titleRu);
    const hasTest = !!node.testId;
    const hasBranch = !!node.branchKey;

    const deprecatedTooltip = node.isDeprecated
      ? `Removed in version ${node.deprecatedInVersion ?? 'N/A'}. Your progress is preserved.`
      : '';

    return (
      <div
        key={node.id}
        className={`${styles.node} ${node.isDeprecated ? styles.nodeDeprecated : ''} ${
          node.isLocked ? styles.locked : ''
        } ${styles[`status-${node.status.toLowerCase().replace('_', '-')}`]}`}
        onClick={() => !node.isLocked && !node.isDeprecated && handleNodeClick(node)}
        role="button"
        tabIndex={node.isLocked || node.isDeprecated ? -1 : 0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !node.isLocked && !node.isDeprecated) {
            handleNodeClick(node);
          }
        }}
      >
        <span className={styles.nodeIcon}>{renderStatusIcon(node)}</span>
        <span className={styles.nodeTitle}>
          {title}
          {node.isDeprecated && (
            <Tooltip title={deprecatedTooltip}>
              <Tag className={styles.deprecatedBadge} color="default">
                Deprecated
              </Tag>
            </Tooltip>
          )}
        </span>
        <span className={styles.nodeBadges}>
          {hasTest && (
            <Tooltip title="Has test">
              <Badge status="processing" />
            </Tooltip>
          )}
          {hasBranch && (
            <Tooltip title="Branch point">
              <BranchesOutlined
                className={styles.branchIcon}
                onClick={(e) => {
                  e.stopPropagation();
                  const branch = roadmap.schema.branches?.find(
                    (b) => b.key === node.branchKey
                  );
                  if (branch) handleBranchClick(branch);
                }}
              />
            </Tooltip>
          )}
        </span>
      </div>
    );
  };

  const renderModule = (groupId: string, module: RoadmapModule) => {
    const moduleNodes = groupedNodes[groupId]?.[module.id] || [];
    if (moduleNodes.length === 0) return null;

    const { completed, total } = getModuleStats(module.id);
    const isExpanded = expandedModules.includes(module.id);
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

    return (
      <div key={module.id} className={styles.module}>
        <div
          className={styles.moduleHeader}
          onClick={() => {
            setExpandedModules((prev) =>
              isExpanded
                ? prev.filter((id) => id !== module.id)
                : [...prev, module.id]
            );
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              setExpandedModules((prev) =>
                isExpanded
                  ? prev.filter((id) => id !== module.id)
                  : [...prev, module.id]
              );
            }
          }}
        >
          <span className={styles.moduleIcon}>
            {isExpanded ? <DownOutlined /> : <RightOutlined />}
          </span>
          <span className={styles.moduleTitle}>
            {getText(module.titleEn, module.titleRu)}
          </span>
          <span className={styles.moduleProgress}>
            <Tag
              color={progress === 100 ? 'success' : progress > 0 ? 'processing' : 'default'}
            >
              {completed}/{total}
            </Tag>
          </span>
        </div>
        {isExpanded && (
          <div className={styles.moduleContent}>
            {moduleNodes.map(renderNode)}
          </div>
        )}
      </div>
    );
  };

  const renderUngroupedNodes = (groupId: string) => {
    const ungroupedNodes = groupedNodes[groupId]?.['__ungrouped__'] || [];
    if (ungroupedNodes.length === 0) return null;

    return (
      <div className={styles.ungroupedNodes}>
        {ungroupedNodes.map(renderNode)}
      </div>
    );
  };

  const renderGroup = (group: RoadmapGroup) => {
    const groupModules = getModulesForGroup(group.id);
    const { completed, total } = getGroupStats(group.id);
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      key: group.id,
      label: (
        <div className={styles.groupHeader}>
          <span className={styles.groupTitle}>
            {getText(group.titleEn, group.titleRu)}
          </span>
          <div className={styles.groupProgress}>
            <div
              className={styles.progressBar}
              style={{ '--progress': `${progress}%` } as React.CSSProperties}
            />
            <span className={styles.progressText}>
              {completed}/{total}
            </span>
          </div>
        </div>
      ),
      children: (
        <div className={styles.groupContent}>
          {renderUngroupedNodes(group.id)}
          {groupModules.map((module) => renderModule(group.id, module))}
        </div>
      ),
    };
  };

  if (!roadmap.schema || nodes.length === 0) {
    return (
      <div className={styles.empty}>
        <Empty description="No nodes in this roadmap" />
      </div>
    );
  }

  return (
    <div className={styles.roadmapTree}>
      {roadmap.isDeprecated && (
        <div className={styles.deprecatedBanner}>
          <ExclamationCircleOutlined />
          <span>This roadmap version is deprecated</span>
        </div>
      )}

      <Collapse
        items={sortedGroups.map(renderGroup)}
        activeKey={expandedGroups}
        onChange={(keys) => setExpandedGroups(keys as string[])}
        expandIconPosition="start"
        className={styles.collapse}
        ghost
      />

      <Modal
        title="Select Learning Path"
        open={branchModalVisible}
        onCancel={() => {
          setBranchModalVisible(false);
          setActiveBranch(null);
        }}
        footer={null}
        className={styles.branchModal}
      >
        {activeBranch && (
          <div className={styles.branchOptions}>
            <p className={styles.branchDescription}>
              Choose which path you want to follow. This will filter the nodes
              shown in the roadmap.
            </p>
            <Segmented
              options={activeBranch.options.map((opt) => ({
                label: opt,
                value: opt,
              }))}
              value={selectedBranches[activeBranch.key] || ''}
              onChange={(value) => handleBranchOptionSelect(value as string)}
              block
            />
          </div>
        )}
      </Modal>

      <Modal
        title={selectedNode ? getText(selectedNode.titleEn, selectedNode.titleRu) : ''}
        open={!!selectedNode && !onNodeClick}
        onCancel={() => setSelectedNode(null)}
        footer={null}
        className={styles.nodeModal}
      >
        {selectedNode && (
          <div className={styles.nodeDetails}>
            <p>
              {getText(
                selectedNode.descriptionEn || 'No description available',
                selectedNode.descriptionRu || 'No description available'
              )}
            </p>
            {selectedNode.testId && (
              <Tag color="blue">Has associated test</Tag>
            )}
            {selectedNode.dependencies.length > 0 && (
              <div className={styles.dependencies}>
                <strong>Prerequisites:</strong>
                <ul>
                  {selectedNode.dependencies.map((depId) => {
                    const depNode = nodes.find((n) => n.id === depId);
                    return (
                      <li key={depId}>
                        {depNode
                          ? getText(depNode.titleEn, depNode.titleRu)
                          : depId}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
