import React, { useState, useRef, useEffect } from 'react';
import { Button, Drawer, Select, Tag, Descriptions, Space, Divider } from 'antd';
import { 
  ArrowLeftOutlined,
  EnvironmentOutlined,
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
import { RoomStatusMarker } from './RoomStatusMarker';

const { Option } = Select;

/**
 * 移动端地图视图组件
 * 全屏地图 + 底部抽屉详情
 */
export const MobileMapView = ({ 
  rooms, 
  onBack, 
  onQuickBooking,
  highlightedRoomId 
}) => {
  const containerRef = useRef(null);
  const [currentFloor, setCurrentFloor] = useState(1);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // 获取当前楼层的会议室
  const currentFloorRooms = rooms.filter(r => r.floor === currentFloor);

  // 获取可用楼层列表
  const availableFloors = [...new Set(rooms.map(r => r.floor))].sort();

  // 状态配置
  const statusConfig = {
    idle: { text: '空闲', color: 'success', icon: '✅' },
    occupied: { text: '使用中', color: 'error', icon: '🔴' },
    upcoming: { text: '即将使用', color: 'warning', icon: '⏰' },
    maintenance: { text: '维护中', color: 'default', icon: '🔧' },
    fault: { text: '故障', color: 'error', icon: '⛔' },
  };

  // 处理会议室点击
  const handleRoomClick = (room) => {
    setSelectedRoom(room);
    setDrawerVisible(true);
  };

  // 当高亮房间变化时
  useEffect(() => {
    if (highlightedRoomId) {
      const room = rooms.find(r => r.id === highlightedRoomId);
      if (room && room.floor !== currentFloor) {
        setCurrentFloor(room.floor);
      }
    }
  }, [highlightedRoomId, rooms]);

  // 触摸缩放手势
  const handleTouchStart = (e) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({ 
        x: e.touches[0].clientX - offset.x, 
        y: e.touches[0].clientY - offset.y 
      });
    }
  };

  const handleTouchMove = (e) => {
    if (isDragging && e.touches.length === 1) {
      setOffset({
        x: e.touches[0].clientX - dragStart.x,
        y: e.touches[0].clientY - dragStart.y
      });
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  return (
    <div style={{ 
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: '#f0f2f5',
      zIndex: 1000
    }}>
      {/* 顶部控制栏 */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        background: 'white',
        borderBottom: '1px solid #f0f0f0',
        padding: 12,
        display: 'flex',
        alignItems: 'center',
        gap: 12
      }}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={onBack}
          type="text"
        >
          返回列表
        </Button>
        
        <Select
          value={currentFloor}
          onChange={setCurrentFloor}
          style={{ width: 100 }}
          size="small"
        >
          {availableFloors.map(floor => (
            <Option key={floor} value={floor}>{floor} 楼</Option>
          ))}
        </Select>

        <div style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-secondary)' }}>
          {currentFloorRooms.length} 间会议室
        </div>
      </div>

      {/* 图例 */}
      <div style={{
        position: 'absolute',
        top: 60,
        right: 12,
        zIndex: 10,
        background: 'white',
        padding: 8,
        borderRadius: 8,
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        fontSize: 11
      }}>
        <div style={{ fontWeight: 600, marginBottom: 6 }}>图例</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#52c41a' }} />
            <span>空闲</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ff4d4f' }} />
            <span>使用中</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#faad14' }} />
            <span>即将</span>
          </div>
        </div>
      </div>

      {/* 缩放提示 */}
      <div style={{
        position: 'absolute',
        bottom: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 10,
        background: 'rgba(0,0,0,0.7)',
        color: 'white',
        padding: '6px 12px',
        borderRadius: 20,
        fontSize: 12
      }}>
        使用双指缩放 · 单指拖动
      </div>

      {/* 地图画布 */}
      <div
        ref={containerRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          position: 'relative',
          paddingTop: 56 // 为顶部栏留空间
        }}
      >
        {/* 网格背景 */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: `
              linear-gradient(rgba(0,0,0,0.05) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0,0,0,0.05) 1px, transparent 1px)
            `,
            backgroundSize: `${50 * scale}px ${50 * scale}px`,
            backgroundPosition: `${offset.x}px ${offset.y}px`
          }}
        />

        {/* 会议室标记层 */}
        <svg
          width="100%"
          height="100%"
          style={{ position: 'absolute', top: 0, left: 0 }}
        >
          {currentFloorRooms.map(room => {
            const x = room.location.x * scale + offset.x;
            const y = room.location.y * scale + offset.y + 56; // 加上顶部栏高度
            
            return (
              <g 
                key={room.id} 
                transform={`translate(${x}, ${y})`}
                onClick={() => handleRoomClick(room)}
                style={{ cursor: 'pointer' }}
              >
                <RoomStatusMarker
                  room={room}
                  isHighlighted={highlightedRoomId === room.id}
                  scale={scale}
                  showLabel={false}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* 底部抽屉 - 会议室详情 */}
      <Drawer
        placement="bottom"
        height="auto"
        open={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        closable={false}
        styles={{ 
          body: { padding: 16 },
          header: { display: 'none' }
        }}
      >
        {selectedRoom && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* 拖拽指示条 */}
            <div style={{ 
              width: 40, 
              height: 4, 
              background: '#d9d9d9', 
              borderRadius: 2,
              margin: '0 auto 16px'
            }} />

            {/* 标题 */}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: 12
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <HomeOutlined style={{ fontSize: 20 }} />
                <span style={{ fontSize: 18, fontWeight: 600 }}>
                  {selectedRoom.name}
                </span>
              </div>
              <Tag color={statusConfig[selectedRoom.status]?.color}>
                {statusConfig[selectedRoom.status]?.icon} {statusConfig[selectedRoom.status]?.text}
              </Tag>
            </div>

            {/* 基本信息 */}
            <Descriptions column={1} size="small" style={{ marginBottom: 12 }}>
              <Descriptions.Item label={<><TeamOutlined /> 容量</>}>
                {selectedRoom.capacity} 人
              </Descriptions.Item>
              <Descriptions.Item label={<><ToolOutlined /> 设备</>}>
                <Space wrap size={[4, 4]}>
                  {selectedRoom.equipment.map(eq => (
                    <Tag key={eq} color="blue" style={{ margin: 0 }}>{eq}</Tag>
                  ))}
                </Space>
              </Descriptions.Item>
            </Descriptions>

            {/* 当前会议 */}
            {selectedRoom.currentMeeting && (
              <>
                <Divider style={{ margin: '12px 0' }} />
                <div style={{ marginBottom: 12 }}>
                  <div style={{ 
                    fontSize: 12, 
                    color: 'var(--text-secondary)', 
                    marginBottom: 8,
                    fontWeight: 600
                  }}>
                    {selectedRoom.status === 'occupied' ? '📍 当前会议' : '📅 即将开始'}
                  </div>
                  <div style={{ 
                    padding: 10, 
                    background: 'var(--hover-bg)',
                    borderRadius: 8
                  }}>
                    <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>
                      {selectedRoom.currentMeeting.title}
                    </div>
                    <Space orientation="vertical" size={2} style={{ fontSize: 12 }}>
                      <div>
                        <UserOutlined style={{ marginRight: 6 }} />
                        {selectedRoom.currentMeeting.organizer}
                      </div>
                      <div>
                        <ClockCircleOutlined style={{ marginRight: 6 }} />
                        {dayjs(selectedRoom.currentMeeting.startTime).format('HH:mm')} - 
                        {dayjs(selectedRoom.currentMeeting.endTime).format('HH:mm')}
                      </div>
                    </Space>
                  </div>
                </div>
              </>
            )}

            {/* 操作按钮 */}
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              {selectedRoom.status === 'idle' && (
                <Button
                  type="primary"
                  icon={<ThunderboltOutlined />}
                  block
                  onClick={() => {
                    setDrawerVisible(false);
                    onQuickBooking(selectedRoom);
                  }}
                >
                  快速预订
                </Button>
              )}
              <Button
                icon={<EyeOutlined />}
                block={selectedRoom.status !== 'idle'}
                onClick={() => {
                  console.log('查看详情', selectedRoom.id);
                }}
              >
                查看详情
              </Button>
            </div>
          </motion.div>
        )}
      </Drawer>
    </div>
  );
};