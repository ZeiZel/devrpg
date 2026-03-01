'use client';

import { Avatar, Card, Progress, Typography } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import type { User } from '../../../../shared/types';
import styles from './UserCard.module.scss';

const { Title, Text } = Typography;

interface UserCardProps {
  user: User;
  showProgress?: boolean;
}

export function UserCard({ user, showProgress = true }: UserCardProps) {
  const levelProgress = (user.xp % 1000) / 10; // Assuming 1000 XP per level

  return (
    <Card className={styles.card}>
      <div className={styles.header}>
        <Avatar
          size={64}
          src={user.avatarUrl}
          icon={!user.avatarUrl && <UserOutlined />}
        />
        <div className={styles.info}>
          <Title level={4} className={styles.name}>
            {user.displayName}
          </Title>
          <Text type="secondary">{user.email}</Text>
        </div>
      </div>

      {showProgress && (
        <div className={styles.stats}>
          <div className={styles.level}>
            <Text strong>Level {user.level}</Text>
            <Progress
              percent={levelProgress}
              size="small"
              showInfo={false}
              strokeColor="#1890ff"
            />
            <Text type="secondary">{user.xp} XP</Text>
          </div>
        </div>
      )}
    </Card>
  );
}
