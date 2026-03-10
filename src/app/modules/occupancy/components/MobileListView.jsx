import React from 'react';
import { Card, Tag, Button, Collapse, Badge, Empty, Space } from 'antd';
import { 
  EnvironmentOutlined, 
  ThunderboltOutlined, 
  EyeOutlined,
  TeamOutlined,
  ClockCircleOutlined,
  ToolOutlined
} from '@ant-design/icons';
import { motion } from 'motion/react';
import dayjs from 'dayjs';

const { Panel } = Collapse;

/**
 * 移动端列表视图组件
 * 按楼层分组展示会议室卡片
 */
export const MobileListView = ({ rooms, onRoomClick, onQuickBooking, onSwitchToMap }) => {
  // 按楼层分组
  const roomsByFloor = React.useMemo(() => {
    const grouped = {};
    rooms.forEach(room => {
      if (!grouped[room.floor]) {
        grouped[room.floor] = [];
      }
      grouped[room.floor].push(room);
    });
    return grouped;
  }, [rooms]);

  const floors = Object.keys(roomsByFloor).sort((a, b) => Number(a) - Number(b));

  // 状态配置
  const statusConfig = {
    idle: { text: '空闲', color: 'success', bgColor: 'rgba(82, 196, 26, 0.1)', borderColor: 'rgba(82, 196, 26, 0.3)' },
    occupied: { text: '使用中', color: 'error', bgColor: 'rgba(255, 77, 79, 0.1)', borderColor: 'rgba(255, 77, 79, 0.3)' },
    upcoming: { text: '即将使用', color: 'warning', bgColor: 'rgba(250, 173, 20, 0.1)', borderColor: 'rgba(250, 173, 20, 0.3)' },
    maintenance: { text: '维护中', color: 'default', bgColor: 'rgba(140, 140, 140, 0.1)', borderColor: 'rgba(140, 140, 140, 0.3)' },
    fault: { text: '故障', color: 'error', bgColor: 'rgba(217, 45, 32, 0.1)', borderColor: 'rgba(217, 45, 32, 0.3)' },
  };

  // 获取楼层统计
  const getFloorStats = (floorRooms) => {
    const idle = floorRooms.filter(r => r.status === 'idle').length;
    const occupied = floorRooms.filter(r => r.status === 'occupied').length;
    const upcoming = floorRooms.filter(r => r.status === 'upcoming').length;
    return { idle, occupied, upcoming, total: floorRooms.length };
  };

  if (rooms.length === 0) {
    return (
      <div style={{ 
        padding: 24, 
        textAlign: 'center',
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <Empty description="暂无会议室数据" />
      </div>
    );
  }

  return (
    <div style={{ 
      minHeight: '100vh',
      background: '#f5f5f5',
      paddingBottom: 80 // 为底部固定按钮留空间
    }}>
      {/* 顶部提示 */}
      <div style={{ 
        padding: '12px 16px',
        background: 'white',
        borderBottom: '1px solid #f0f0f0',
        position: 'sticky',
        top: 0,
        zIndex: 10
      }}>
        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          共 {rooms.length} 间会议室
        </div>
      </div>

      {/* 按楼层分组的折叠面板 */}
      <Collapse 
        defaultActiveKey={floors} 
        ghost
        style={{ background: 'transparent' }}
      >
        {floors.map(floor => {
          const floorRooms = roomsByFloor[floor];
          const stats = getFloorStats(floorRooms);
          
          return (
            <Panel
              key={floor}
              header={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <EnvironmentOutlined style={{ fontSize: 16 }} />
                    <span style={{ fontWeight: 600, fontSize: 15 }}>
                      {floor} 楼
                    </span>
                    <Badge 
                      count={stats.total} 
                      style={{ backgroundColor: '#1890ff' }}
                    />
                  </div>
                  <Space size={4}>
                    <Tag color="success" style={{ margin: 0, fontSize: 11 }}>
                      {stats.idle} 空闲
                    </Tag>
                    <Tag color="error" style={{ margin: 0, fontSize: 11 }}>
                      {stats.occupied} 占用
                    </Tag>
                  </Space>
                </div>
              }
              style={{ 
                marginBottom: 0,
                background: 'white',
                borderBottom: '1px solid #f0f0f0'
              }}
            >
              <div style={{ padding: '0 0 12px 0' }}>
                {floorRooms.map((room, index) => (
                  <motion.div
                    key={room.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    style={{ marginBottom: 12 }}
                  >
                    <Card
                      size="small"
                      style={{
                        borderLeft: `4px solid ${statusConfig[room.status]?.borderColor || '#ddd'}`,
                        background: statusConfig[room.status]?.bgColor,
                        boxShadow: '0 1px 2px rgba(0,0,0,0.06)'
                      }}
                      styles={{ body: { padding: 12 } }}
                    >
                      {/* 标题行 */}
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        marginBottom: 8
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ 
                            fontWeight: 600, 
                            fontSize: 15,
                            color: 'var(--text-color)'
                          }}>
                            {room.name}
                          </div>
                          <Tag color={statusConfig[room.status]?.color} style={{ margin: 0 }}>
                            {statusConfig[room.status]?.text}
                          </Tag>
                          {room.hasAnomaly && (
                            <Tag color="error" style={{ margin: 0 }}>⚠️</Tag>
                          )}
                        </div>
                      </div>

                      {/* 基本信息 */}
                      <div style={{ 
                        marginBottom: 10, 
                        fontSize: 12,
                        color: 'var(--text-secondary)',
                        display: 'flex',
                        gap: 12,
                        flexWrap: 'wrap'
                      }}>
                        <span>
                          <TeamOutlined style={{ marginRight: 4 }} />
                          {room.capacity}人
                        </span>
                        <span>
                          <ToolOutlined style={{ marginRight: 4 }} />
                          {room.equipment.slice(0, 2).join('、')}
                          {room.equipment.length > 2 && '...'}
                        </span>
                      </div>

                      {/* 当前会议信息 */}
                      {room.currentMeeting && (
                        <div style={{
                          padding: 8,
                          background: 'white',
                          borderRadius: 6,
                          marginBottom: 10,
                          border: '1px solid rgba(0,0,0,0.06)'
                        }}>
                          <div style={{ 
                            fontSize: 13, 
                            fontWeight: 500,
                            marginBottom: 4,
                            color: 'var(--text-color)'
                          }}>
                            {room.currentMeeting.title}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                            <ClockCircleOutlined style={{ marginRight: 4 }} />
                            {dayjs(room.currentMeeting.startTime).format('HH:mm')} - 
                            {dayjs(room.currentMeeting.endTime).format('HH:mm')}
                          </div>
                        </div>
                      )}

                      {/* 操作按钮 */}
                      <div style={{ display: 'flex', gap: 8 }}>
                        <Button
                          size="small"
                          icon={<EyeOutlined />}
                          onClick={() => onRoomClick(room)}
                          style={{ flex: 1 }}
                        >
                          详情
                        </Button>
                        {room.status === 'idle' && (
                          <Button
                            type="primary"
                            size="small"
                            icon={<ThunderboltOutlined />}
                            onClick={() => onQuickBooking(room)}
                            style={{ flex: 1 }}
                          >
                            快速预订
                          </Button>
                        )}
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </Panel>
          );
        })}
      </Collapse>

      {/* 底部固定按钮 - 切换到地图视图 */}
      <div style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 16,
        background: 'white',
        borderTop: '1px solid #f0f0f0',
        boxShadow: '0 -2px 8px rgba(0,0,0,0.06)',
        zIndex: 100
      }}>
        <Button
          type="primary"
          size="large"
          block
          icon={<EnvironmentOutlined />}
          onClick={onSwitchToMap}
        >
          切换到地图视图
        </Button>
      </div>
    </div>
  );
};