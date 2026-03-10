import React from 'react';
import { Row, Col, Statistic } from 'antd';
import { 
  HomeOutlined, 
  CheckCircleOutlined,
  EnvironmentOutlined
} from '@ant-design/icons';

/**
 * GIS 统计摘要组件
 */
export const GISStatistics = ({ statistics, viewMode }) => {
  const { total, idle, occupied, occupancyRate, availableRate } = statistics;

  return (
    <div>
      <Row gutter={[12, 12]}>
        <Col span={12}>
          <div style={{ 
            padding: 8, 
            background: 'rgba(24, 144, 255, 0.1)',
            borderRadius: 6,
            border: '1px solid rgba(24, 144, 255, 0.2)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: 24, fontWeight: 600, color: '#1890ff' }}>
              {total}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
              <HomeOutlined /> 总会议室
            </div>
          </div>
        </Col>

        <Col span={12}>
          <div style={{ 
            padding: 8, 
            background: 'rgba(82, 196, 26, 0.1)',
            borderRadius: 6,
            border: '1px solid rgba(82, 196, 26, 0.2)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: 24, fontWeight: 600, color: '#52c41a' }}>
              {idle}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
              <CheckCircleOutlined /> 空闲
            </div>
          </div>
        </Col>

        <Col span={12}>
          <div style={{ 
            padding: 8, 
            background: 'rgba(255, 77, 79, 0.1)',
            borderRadius: 6,
            border: '1px solid rgba(255, 77, 79, 0.2)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: 24, fontWeight: 600, color: '#ff4d4f' }}>
              {occupied}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
              使用中
            </div>
          </div>
        </Col>

        <Col span={12}>
          <div style={{ 
            padding: 8, 
            background: 'rgba(250, 173, 20, 0.1)',
            borderRadius: 6,
            border: '1px solid rgba(250, 173, 20, 0.2)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: 24, fontWeight: 600, color: '#faad14' }}>
              {occupancyRate}%
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
              占用率
            </div>
          </div>
        </Col>
      </Row>

      {viewMode === 'floor' && (
        <div style={{ 
          marginTop: 12, 
          padding: 12, 
          background: 'var(--hover-bg)',
          borderRadius: 6,
          fontSize: 12,
          color: 'var(--text-secondary)'
        }}>
          <EnvironmentOutlined style={{ marginRight: 6 }} />
          当前楼层视图
        </div>
      )}
    </div>
  );
};
