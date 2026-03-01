'use client';

import { Row, Col, Typography, Spin, Empty } from 'antd';
import { useGetRoadmapsQuery } from '../../src/entities/roadmap';
import { RoadmapCard } from '../../src/entities/roadmap';
import { useLocale } from '../../src/shared/hooks';
import styles from './page.module.scss';

const { Title } = Typography;

export default function RoadmapsPage() {
  const { locale, t } = useLocale();
  const { data: roadmaps, isLoading, error } = useGetRoadmapsQuery({ locale });

  if (isLoading) {
    return (
      <div className={styles.loading}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <Title level={2}>{t('roadmaps.title')}</Title>

      {error ? (
        <Empty description={t('common.error')} />
      ) : !roadmaps?.length ? (
        <Empty description="No roadmaps available" />
      ) : (
        <Row gutter={[24, 24]}>
          {roadmaps.map((roadmap) => (
            <Col key={roadmap.id} xs={24} sm={12} lg={8}>
              <RoadmapCard roadmap={roadmap} locale={locale} />
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
}
