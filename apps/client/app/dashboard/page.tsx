'use client';

import { Row, Col, Card, Typography, Progress, Statistic } from 'antd';
import { TrophyOutlined, BookOutlined, CheckCircleOutlined, FireOutlined } from '@ant-design/icons';
import { AuthGuard } from '../../src/features/auth';
import { useAppSelector } from '../../src/shared/hooks';
import { selectUser } from '../../src/features/auth/model/authSlice';
import styles from './page.module.scss';

const { Title, Text } = Typography;

export default function DashboardPage() {
  const user = useAppSelector(selectUser);

  const levelProgress = user ? (user.xp % 1000) / 10 : 0;

  return (
    <AuthGuard>
      <div className={styles.container}>
        <Title level={2}>Welcome back, {user?.displayName || 'User'}!</Title>

        <Row gutter={[24, 24]}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Level"
                value={user?.level || 1}
                prefix={<TrophyOutlined />}
              />
              <Progress percent={levelProgress} showInfo={false} strokeColor="#1890ff" />
              <Text type="secondary">{user?.xp || 0} XP</Text>
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Roadmaps Started"
                value={0}
                prefix={<BookOutlined />}
              />
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Nodes Completed"
                value={0}
                prefix={<CheckCircleOutlined />}
              />
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Current Streak"
                value={0}
                suffix="days"
                prefix={<FireOutlined />}
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={[24, 24]} className={styles.section}>
          <Col xs={24} lg={16}>
            <Card title="Recent Activity">
              <Text type="secondary">No recent activity. Start learning!</Text>
            </Card>
          </Col>

          <Col xs={24} lg={8}>
            <Card title="Achievements">
              <Text type="secondary">Complete roadmap nodes to earn achievements.</Text>
            </Card>
          </Col>
        </Row>
      </div>
    </AuthGuard>
  );
}
