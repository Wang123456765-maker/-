import React from 'react';
import { Row, Col, Statistic, Progress } from 'antd';
import { 
  HomeOutlined, 
  CheckCircleOutlined, 
  ClockCircleOutlined, 
  WarningOutlined,
  ToolOutlined,
  StopOutlined
} from '@ant-design/icons';

/**
 * 统计概览组件
 */
export const StatisticsSummary = ({ statistics }) => {
  const { total, occupied, idle, upcoming, maintenance, fault, anomaly, occupancyRate, availableRate } = statistics;

  return (
    <div>
      {/* 占用率进度条 */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          marginBottom: 8,
          fontSize: 13,
          fontWeight: 500
        }}>
          <span>整体占用率</span>
          <span style={{ color: 'var(--brand-primary)' }}>{occupancyRate}%</span>
        </div>
        <Progress 
          percent={occupancyRate} 
          strokeColor={{
            '0%': '#52c41a',
            '50%': '#faad14',
            '100%': '#ff4d4f',
          }}
          showInfo={false}
        />
      </div>

      {/* 可用率进度条 */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          marginBottom: 8,
          fontSize: 13,
          fontWeight: 500
        }}>
          <span>可用率</span>
          <span style={{ color: '#52c41a' }}>{availableRate}%</span>
        </div>
        <Progress 
          percent={availableRate} 
          strokeColor="#52c41a"
          showInfo={false}
        />
      </div>

      {/* 统计数据 */}
      <Row gutter={[12, 12]}>
        <Col span={12}>
          <div style={{ 
            padding: 12, 
            background: 'rgba(82, 196, 26, 0.1)',
            borderRadius: 6,
            border: '1px solid rgba(82, 196, 26, 0.2)'
          }}>
            <Statistic
              title="空闲"
              value={idle}
              suffix={`/ ${total}`}
              prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ fontSize: 20, color: '#52c41a' }}
            />
          </div>
        </Col>

        <Col span={12}>
          <div style={{ 
            padding: 12, 
            background: 'rgba(255, 77, 79, 0.1)',
            borderRadius: 6,
            border: '1px solid rgba(255, 77, 79, 0.2)'
          }}>
            <Statistic
              title="使用中"
              value={occupied}
              suffix={`/ ${total}`}
              prefix={<HomeOutlined style={{ color: '#ff4d4f' }} />}
              valueStyle={{ fontSize: 20, color: '#ff4d4f' }}
            />
          </div>
        </Col>

        <Col span={12}>
          <div style={{ 
            padding: 12, 
            background: 'rgba(250, 173, 20, 0.1)',
            borderRadius: 6,
            border: '1px solid rgba(250, 173, 20, 0.2)'
          }}>
            <Statistic
              title="即将使用"
              value={upcoming}
              suffix={`/ ${total}`}
              prefix={<ClockCircleOutlined style={{ color: '#faad14' }} />}
              valueStyle={{ fontSize: 20, color: '#faad14' }}
            />
          </div>
        </Col>

        <Col span={12}>
          <div style={{ 
            padding: 12, 
            background: 'rgba(140, 140, 140, 0.1)',
            borderRadius: 6,
            border: '1px solid rgba(140, 140, 140, 0.2)'
          }}>
            <Statistic
              title="维护中"
              value={maintenance}
              suffix={`/ ${total}`}
              prefix={<ToolOutlined style={{ color: '#8c8c8c' }} />}
              valueStyle={{ fontSize: 20, color: '#8c8c8c' }}
            />
          </div>
        </Col>

        <Col span={12}>
          <div style={{ 
            padding: 12, 
            background: fault > 0 ? 'rgba(217, 45, 32, 0.1)' : 'rgba(0, 0, 0, 0.02)',
            borderRadius: 6,
            border: fault > 0 ? '1px solid rgba(217, 45, 32, 0.2)' : '1px solid rgba(0, 0, 0, 0.06)'
          }}>
            <Statistic
              title="故障"
              value={fault}
              suffix={`/ ${total}`}
              prefix={<StopOutlined style={{ color: fault > 0 ? '#d92d20' : '#8c8c8c' }} />}
              valueStyle={{ fontSize: 20, color: fault > 0 ? '#d92d20' : '#8c8c8c' }}
            />
          </div>
        </Col>

        <Col span={12}>
          <div style={{ 
            padding: 12, 
            background: anomaly > 0 ? 'rgba(255, 77, 79, 0.1)' : 'rgba(0, 0, 0, 0.02)',
            borderRadius: 6,
            border: anomaly > 0 ? '1px solid rgba(255, 77, 79, 0.2)' : '1px solid rgba(0, 0, 0, 0.06)'
          }}>
            <Statistic
              title="异常"
              value={anomaly}
              suffix={`/ ${total}`}
              prefix={<WarningOutlined style={{ color: anomaly > 0 ? '#ff4d4f' : '#8c8c8c' }} />}
              valueStyle={{ fontSize: 20, color: anomaly > 0 ? '#ff4d4f' : '#8c8c8c' }}
            />
          </div>
        </Col>
      </Row>
    </div>
  );
};