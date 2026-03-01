'use client';

import { useCallback } from 'react';
import { Card, Typography } from 'antd';
import {
  CodeOutlined,
  ExperimentOutlined,
  ThunderboltOutlined,
  Html5Outlined,
  FileTextOutlined,
  ApiOutlined,
} from '@ant-design/icons';
import { useLocale } from '../../../../shared/hooks';
import type { Locale } from '../../../../shared/types';
import styles from './BranchSelector.module.scss';

const { Text, Title } = Typography;

export interface BranchConfig {
  key: string;
  title: { en: string; ru: string };
  description?: { en: string; ru: string };
  options: string[];
}

interface BranchSelectorProps {
  roadmapId: string;
  branches: BranchConfig[];
  selectedBranches: Record<string, string>;
  onSelect: (branchKey: string, option: string) => void;
}

// Icon mapping for common technology options
const OPTION_ICONS: Record<string, React.ReactNode> = {
  react: <CodeOutlined />,
  vue: <ThunderboltOutlined />,
  angular: <ExperimentOutlined />,
  typescript: <FileTextOutlined />,
  javascript: <Html5Outlined />,
  svelte: <ThunderboltOutlined />,
  nextjs: <CodeOutlined />,
  nuxt: <ThunderboltOutlined />,
  nodejs: <ApiOutlined />,
  deno: <ThunderboltOutlined />,
  bun: <ThunderboltOutlined />,
};

// Emoji fallback for options without icons
const OPTION_EMOJIS: Record<string, string> = {
  react: '\u269b\ufe0f',
  vue: '\ud83d\udfe2',
  angular: '\ud83d\udd3a',
  typescript: '\ud83d\udcd8',
  javascript: '\ud83d\udcd9',
  svelte: '\ud83d\udd36',
  nextjs: '\u25b2',
  nuxt: '\ud83d\udfe2',
  nodejs: '\ud83d\udfe9',
  deno: '\ud83e\udd95',
  bun: '\ud83e\udd6a',
};

// Labels for display names
const OPTION_LABELS: Record<string, { en: string; ru: string }> = {
  react: { en: 'React', ru: 'React' },
  vue: { en: 'Vue', ru: 'Vue' },
  angular: { en: 'Angular', ru: 'Angular' },
  typescript: { en: 'TypeScript', ru: 'TypeScript' },
  javascript: { en: 'JavaScript', ru: 'JavaScript' },
  svelte: { en: 'Svelte', ru: 'Svelte' },
  nextjs: { en: 'Next.js', ru: 'Next.js' },
  nuxt: { en: 'Nuxt', ru: 'Nuxt' },
  nodejs: { en: 'Node.js', ru: 'Node.js' },
  deno: { en: 'Deno', ru: 'Deno' },
  bun: { en: 'Bun', ru: 'Bun' },
};

const LABELS = {
  en: {
    selectPath: 'Select your learning path',
    selected: 'Selected',
    clickToSelect: 'Click to select',
  },
  ru: {
    selectPath: '\u0412\u044b\u0431\u0435\u0440\u0438\u0442\u0435 \u043f\u0443\u0442\u044c \u043e\u0431\u0443\u0447\u0435\u043d\u0438\u044f',
    selected: '\u0412\u044b\u0431\u0440\u0430\u043d\u043e',
    clickToSelect: '\u041d\u0430\u0436\u043c\u0438\u0442\u0435 \u0434\u043b\u044f \u0432\u044b\u0431\u043e\u0440\u0430',
  },
};

export function BranchSelector({
  roadmapId,
  branches,
  selectedBranches,
  onSelect,
}: BranchSelectorProps) {
  const { locale } = useLocale();
  const labels = LABELS[locale];

  const getText = useCallback(
    (text: { en: string; ru: string } | undefined, fallback: string): string => {
      if (!text) return fallback;
      return locale === 'ru' ? text.ru : text.en;
    },
    [locale]
  );

  const getOptionIcon = useCallback((option: string): React.ReactNode => {
    const normalizedOption = option.toLowerCase();
    return OPTION_ICONS[normalizedOption] || <CodeOutlined />;
  }, []);

  const getOptionEmoji = useCallback((option: string): string => {
    const normalizedOption = option.toLowerCase();
    return OPTION_EMOJIS[normalizedOption] || '\ud83d\udcbb';
  }, []);

  const getOptionLabel = useCallback(
    (option: string, locale: Locale): string => {
      const normalizedOption = option.toLowerCase();
      const label = OPTION_LABELS[normalizedOption];
      if (label) {
        return locale === 'ru' ? label.ru : label.en;
      }
      // Capitalize first letter if no predefined label
      return option.charAt(0).toUpperCase() + option.slice(1);
    },
    []
  );

  const handleOptionSelect = useCallback(
    (branchKey: string, option: string) => {
      onSelect(branchKey, option);
    },
    [onSelect]
  );

  const renderOptionCard = useCallback(
    (branchKey: string, option: string, isSelected: boolean) => {
      const optionLabel = getOptionLabel(option, locale);
      const emoji = getOptionEmoji(option);
      const icon = getOptionIcon(option);

      return (
        <div
          key={`${branchKey}-${option}`}
          className={`${styles.optionCard} ${isSelected ? styles.selected : ''}`}
          onClick={() => handleOptionSelect(branchKey, option)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOptionSelect(branchKey, option);
            }
          }}
          aria-pressed={isSelected}
          aria-label={`${optionLabel} ${isSelected ? labels.selected : labels.clickToSelect}`}
        >
          <div className={styles.optionIcon}>
            <span className={styles.emoji}>{emoji}</span>
            <span className={styles.iconFallback}>{icon}</span>
          </div>
          <Text className={styles.optionLabel}>{optionLabel}</Text>
          {isSelected && (
            <div className={styles.selectedBadge}>
              <Text className={styles.selectedText}>{labels.selected}</Text>
            </div>
          )}
        </div>
      );
    },
    [locale, getOptionLabel, getOptionEmoji, getOptionIcon, handleOptionSelect, labels]
  );

  const renderBranch = useCallback(
    (branch: BranchConfig) => {
      const title = getText(branch.title, branch.key);
      const description = getText(branch.description, '');
      const selectedOption = selectedBranches[branch.key];

      return (
        <Card key={branch.key} className={styles.branchCard}>
          <div className={styles.branchHeader}>
            <Title level={5} className={styles.branchTitle}>
              {title}
            </Title>
            {description && (
              <Text type="secondary" className={styles.branchDescription}>
                {description}
              </Text>
            )}
          </div>
          <div className={styles.optionsGrid}>
            {branch.options.map((option) =>
              renderOptionCard(branch.key, option, selectedOption === option)
            )}
          </div>
        </Card>
      );
    },
    [getText, selectedBranches, renderOptionCard]
  );

  if (branches.length === 0) {
    return null;
  }

  return (
    <div className={styles.branchSelector} data-roadmap-id={roadmapId}>
      <div className={styles.selectorHeader}>
        <Title level={4} className={styles.selectorTitle}>
          {labels.selectPath}
        </Title>
      </div>
      <div className={styles.branchList}>
        {branches.map(renderBranch)}
      </div>
    </div>
  );
}
