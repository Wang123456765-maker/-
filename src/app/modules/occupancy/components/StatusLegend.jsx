import React from 'react';
import { Card, Space, Tag } from 'antd';
import { 
  CheckCircleOutlined, 
  CloseCircleOutlined, 
  ClockCircleOutlined,
  ToolOutlined,
  StopOutlined,
  WarningOutlined 
} from '@ant-design/icons';

/**
 * 状态图例组件
 * 展示所有可能的会议室状态
 */
export const StatusLegend = ({ compact = false }) => {
  const statusList = [
    { 
      key: 'idle', 
      label: '空闲', 
      color: '#52c41a', 
      icon: <CheckCircleOutlined />,
      description: '会议室可用，可立即预订'
    },
    { 
      key: 'occupied', 
      label: '使用中', 
      color: '#ff4d4f', 
      icon: <CloseCircleOutlined />,
      description: '会议正在进行中'
    },
    { 
      key: 'upcoming', 
      label: '即将使用', 
      color: '#faad14', 
      icon: <ClockCircleOutlined />,
      description: '即将有会议开始'
    },
    { 
      key: 'maintenance', 
      label: '维护中', 
      color: '#8c8c8c', 
      icon: <ToolOutlined />,
      description: '正在维护，暂时不可用'
    },
    { 
      key: 'fault', 
      label: '故障', 
      color: '#d92d20', 
      icon: <StopOutlined />,
      description: '设备故障，需要维修'
    },
  ];

  if (compact) {
    return (
      <Space wrap>
        {statusList.map(status => (
          <div key={status.key} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div 
              style={{ 
                width: 10, 
                height: 10, 
                borderRadius: '50%', 
                background: status.color 
              }} 
            />
            <span style={{ fontSize: 12 }}>{status.label}</span>
          </div>
        ))}
      </Space>
    );
  }

  return (
    <Card title="📊 状态说明" size="small">
      <Space direction="vertical" style={{ width: '100%' }} size="middle">
        {statusList.map(status => (
          <div key={status.key} style={{ 
            padding: 12, 
            background: `${status.color}10`,
            borderRadius: 6,
            border: `1px solid ${status.color}30`
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ color: status.color, fontSize: 16 }}>
                {status.icon}
              </span>
              <Tag color={status.color} style={{ margin: 0 }}>
                {status.label}
              </Tag>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginLeft: 24 }}>
              {status.description}
            </div>
          </div>
        ))}
      </Space>

      <div style={{ 
        marginTop: 16, 
        padding: 12, 
        background: 'var(--hover-bg)',
        borderRadius: 6,
        fontSize: 12,
        color: 'var(--text-secondary)'
      }}>
        <WarningOutlined style={{ marginRight: 6, color: '#faad14' }} />
        提示：维护中和故障状态的会议室无法预订
      </div>
    </Card>
  );
};
