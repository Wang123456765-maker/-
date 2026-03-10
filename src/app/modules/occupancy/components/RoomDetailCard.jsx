import React from 'react';
import { Card, Button, Space, Tag, Descriptions, Divider } from 'antd';
import { 
  CloseOutlined, 
  ThunderboltOutlined,
  EyeOutlined,
  HomeOutlined,
  TeamOutlined,
  ToolOutlined,
  ClockCircleOutlined,
  UserOutlined
} from '@ant-design/icons';
import { motion } from 'motion/react';
import dayjs from 'dayjs';

/**
 * 会议室详情卡片组件
 */
export const RoomDetailCard = ({ room, onClose, onQuickBooking }) => {
  if (!room) return null;

  // 状态配置
  const statusConfig = {
    idle: { text: '空闲', color: 'success', icon: '✅' },
    occupied: { text: '使用中', color: 'error', icon: '🔴' },
    upcoming: { text: '即将使用', color: 'warning', icon: '⏰' },
    maintenance: { text: '维护中', color: 'default', icon: '🔧' },
    fault: { text: '故障', color: 'error', icon: '⛔' },
  };

  const currentStatus = statusConfig[room.status];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      style={{
        position: 'absolute',
        top: 16,
        right: 16,
        width: 360,
        maxHeight: 'calc(100vh - 200px)',
        overflow: 'auto',
        zIndex: 100
      }}
    >
      <Card
        title={
          <Space>
            <HomeOutlined />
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
        styles={{ 
          body: { padding: 16 },
          header: { borderBottom: '1px solid var(--border-color)' }
        }}
        style={{
          boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
          border: '1px solid var(--border-color)'
        }}
      >
        {/* 当前状态 */}
        <div style={{ marginBottom: 16 }}>
          <Tag 
            color={currentStatus.color} 
            style={{ fontSize: 14, padding: '4px 12px' }}
          >
            {currentStatus.icon} {currentStatus.text}
          </Tag>
          
          {room.hasAnomaly && (
            <Tag color="error" style={{ marginLeft: 8 }}>
              ⚠️ 异常
            </Tag>
          )}
        </div>

        {/* 基本信息 */}
        <Descriptions column={1} size="small" style={{ marginBottom: 16 }}>
          <Descriptions.Item label={<><TeamOutlined /> 容量</>}>
            {room.capacity} 人
          </Descriptions.Item>
          <Descriptions.Item label={<><ToolOutlined /> 设备</>}>
            <Space wrap size={[4, 4]}>
              {room.equipment.map(eq => (
                <Tag key={eq} color="blue">{eq}</Tag>
              ))}
            </Space>
          </Descriptions.Item>
        </Descriptions>

        <Divider style={{ margin: '16px 0' }} />

        {/* 当前会议信息 */}
        {room.currentMeeting ? (
          <div style={{ marginBottom: 16 }}>
            <div style={{ 
              fontWeight: 600, 
              fontSize: 13, 
              marginBottom: 8,
              color: 'var(--text-secondary)'
            }}>
              {room.status === 'occupied' ? '📍 当前会议' : '📅 即将开始'}
            </div>
            <div style={{ 
              padding: 12, 
              background: 'var(--hover-bg)',
              borderRadius: 8,
              border: '1px solid var(--border-color)'
            }}>
              <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 8 }}>
                {room.currentMeeting.title}
              </div>
              
              <Space orientation="vertical" size={4} style={{ width: '100%', fontSize: 13 }}>
                <div>
                  <UserOutlined style={{ marginRight: 6, color: 'var(--text-secondary)' }} />
                  组织者: {room.currentMeeting.organizer}
                </div>
                <div>
                  <ClockCircleOutlined style={{ marginRight: 6, color: 'var(--text-secondary)' }} />
                  {dayjs(room.currentMeeting.startTime).format('HH:mm')} - {dayjs(room.currentMeeting.endTime).format('HH:mm')}
                </div>
                <div>
                  <TeamOutlined style={{ marginRight: 6, color: 'var(--text-secondary)' }} />
                  参会人数: {room.currentMeeting.participants} 人
                </div>
              </Space>
            </div>
          </div>
        ) : (
          <div style={{ 
            padding: 16, 
            textAlign: 'center', 
            background: 'rgba(82, 196, 26, 0.05)',
            borderRadius: 8,
            marginBottom: 16,
            border: '1px dashed rgba(82, 196, 26, 0.3)'
          }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>✨</div>
            <div style={{ color: '#52c41a', fontWeight: 500 }}>
              会议室空闲中
            </div>
          </div>
        )}

        {/* 下一场会议 */}
        {room.nextMeeting && (
          <>
            <Divider style={{ margin: '16px 0' }} />
            <div>
              <div style={{ 
                fontWeight: 600, 
                fontSize: 13, 
                marginBottom: 8,
                color: 'var(--text-secondary)'
              }}>
                ⏭️ 下一场会议
              </div>
              <div style={{ 
                padding: 12, 
                background: 'var(--hover-bg)',
                borderRadius: 8,
                border: '1px solid var(--border-color)',
                fontSize: 13
              }}>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>
                  {room.nextMeeting.title}
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  <ClockCircleOutlined style={{ marginRight: 6 }} />
                  {dayjs(room.nextMeeting.startTime).format('HH:mm')} - {dayjs(room.nextMeeting.endTime).format('HH:mm')}
                </div>
              </div>
            </div>
          </>
        )}

        {/* 操作按钮 */}
        <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
          {room.status === 'idle' && (
            <Button
              type="primary"
              icon={<ThunderboltOutlined />}
              block
              onClick={() => onQuickBooking(room)}
            >
              快速预订
            </Button>
          )}
          
          <Button
            icon={<EyeOutlined />}
            block={room.status !== 'idle'}
            onClick={() => {
              // 跳转到详情页
              console.log('查看详情', room.id);
            }}
          >
            查看详情
          </Button>
        </div>

        {/* 异常信息 */}
        {room.hasAnomaly && (
          <div style={{ 
            marginTop: 16, 
            padding: 12, 
            background: 'rgba(255, 77, 79, 0.05)',
            borderRadius: 8,
            border: '1px solid rgba(255, 77, 79, 0.2)'
          }}>
            <div style={{ color: '#ff4d4f', fontSize: 13, fontWeight: 500 }}>
              ⚠️ 检测到异常
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
              请及时处理异常情况
            </div>
          </div>
        )}
      </Card>
    </motion.div>
  );
};