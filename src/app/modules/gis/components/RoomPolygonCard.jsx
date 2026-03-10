import React from 'react';
import { Card, Button, Space, Tag, Descriptions } from 'antd';
import { 
  CloseOutlined,
  EnvironmentOutlined,
  TeamOutlined,
  ToolOutlined
} from '@ant-design/icons';
import { motion } from 'motion/react';

/**
 * 会议室多边形详情卡片（GIS版本）
 */
export const RoomPolygonCard = ({ room, onClose }) => {
  if (!room) return null;

  // 状态配置
  const statusConfig = {
    idle: { text: '空闲', color: 'success' },
    occupied: { text: '使用中', color: 'error' },
    upcoming: { text: '即将使用', color: 'warning' },
    maintenance: { text: '维护中', color: 'default' },
    fault: { text: '故障', color: 'error' },
  };

  const currentStatus = statusConfig[room.status] || { text: '未知', color: 'default' };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      style={{
        position: 'absolute',
        top: 80,
        right: 16,
        width: 320,
        zIndex: 100
      }}
    >
      <Card
        title={
          <Space>
            <EnvironmentOutlined />
            <span>{room.name}</span>
          </Space>
        }
        extra={
          <Button
            type="text"
            size="small"
            icon={<CloseOutlined />}
            onClick={onClose}
          />
        }
        size="small"
        style={{
          boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
        }}
      >
        {/* 状态标签 */}
        <div style={{ marginBottom: 16 }}>
          <Tag color={currentStatus.color} style={{ fontSize: 14, padding: '4px 12px' }}>
            {currentStatus.text}
          </Tag>
          {room.hasAnomaly && (
            <Tag color="error" style={{ marginLeft: 8 }}>
              ⚠️ 异常
            </Tag>
          )}
        </div>

        {/* 详细信息 */}
        <Descriptions column={1} size="small">
          <Descriptions.Item label="编号">
            {room.number}
          </Descriptions.Item>
          <Descriptions.Item label="楼层">
            {room.floor} 楼
          </Descriptions.Item>
          <Descriptions.Item label={<><TeamOutlined /> 容量</>}>
            {room.capacity} 人
          </Descriptions.Item>
          <Descriptions.Item label={<><ToolOutlined /> 设备</>}>
            <Space wrap size={4}>
              {room.equipment.map((eq, index) => (
                <Tag key={index} style={{ margin: 0, fontSize: 11 }}>
                  {eq}
                </Tag>
              ))}
            </Space>
          </Descriptions.Item>
        </Descriptions>

        {/* 当前会议信息 */}
        {room.currentMeeting && (
          <div style={{ 
            marginTop: 16, 
            padding: 12, 
            background: 'rgba(255, 77, 79, 0.05)',
            borderRadius: 6,
            border: '1px solid rgba(255, 77, 79, 0.2)'
          }}>
            <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              当前会议
            </div>
            <div style={{ fontSize: 12 }}>
              {room.currentMeeting.title}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>
              组织者: {room.currentMeeting.organizer}
            </div>
          </div>
        )}

        {/* 操作按钮 */}
        <div style={{ marginTop: 16 }}>
          <Space style={{ width: '100%' }} direction="vertical">
            <Button 
              type="primary" 
              block 
              disabled={room.status !== 'idle'}
            >
              快速预订
            </Button>
            <Button block>
              查看详情
            </Button>
          </Space>
        </div>
      </Card>
    </motion.div>
  );
};
