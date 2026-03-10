import React, { useRef, useEffect, useState } from 'react';
import { Spin, Select, Segmented, Empty } from 'antd';
import { AimOutlined, AppstoreOutlined } from '@ant-design/icons';
import { RoomStatusMarker } from './RoomStatusMarker';

const { Option } = Select;

/**
 * 地图/平面图视图组件
 */
export const MapView = ({ 
  rooms, 
  selectedRoom, 
  highlightedRoomId,
  onRoomClick, 
  loading,
  isMobile 
}) => {
  const containerRef = useRef(null);
  const [viewMode, setViewMode] = useState('floor'); // 'floor' | 'list'
  const [currentFloor, setCurrentFloor] = useState(1);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // 获取当前楼层的会议室
  const currentFloorRooms = rooms.filter(r => r.floor === currentFloor);

  // 获取可用楼层列表
  const availableFloors = [...new Set(rooms.map(r => r.floor))].sort();

  // 当高亮房间变化时，自动切换到对应楼层并居中
  useEffect(() => {
    if (highlightedRoomId) {
      const room = rooms.find(r => r.id === highlightedRoomId);
      if (room && room.floor !== currentFloor) {
        setCurrentFloor(room.floor);
      }
      // 延迟执行以确保楼层切换完成
      setTimeout(() => {
        centerOnRoom(room);
      }, 100);
    }
  }, [highlightedRoomId, rooms]);

  // 居中到指定房间
  const centerOnRoom = (room) => {
    if (!room || !containerRef.current) return;
    
    const container = containerRef.current;
    const centerX = container.clientWidth / 2 - room.location.x * scale;
    const centerY = container.clientHeight / 2 - room.location.y * scale;
    
    setOffset({ x: centerX, y: centerY });
  };

  // 鼠标滚轮缩放
  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newScale = Math.max(0.5, Math.min(3, scale * delta));
    setScale(newScale);
  };

  // 拖拽开始
  const handleMouseDown = (e) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  // 拖拽中
  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  // 拖拽结束
  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // 重置视图
  const handleResetView = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        height: '100%',
        background: 'var(--background-color)'
      }}>
        <Spin size="large" description="加载中..." />
      </div>
    );
  }

  if (rooms.length === 0) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        height: '100%',
        background: 'var(--background-color)'
      }}>
        <Empty description="暂无会议室数据" />
      </div>
    );
  }

  // 列表视图模式
  if (viewMode === 'list' || isMobile) {
    return (
      <div style={{ height: '100%', overflow: 'auto', padding: 16 }}>
        {/* 顶部控制栏 */}
        <div style={{ 
          marginBottom: 16, 
          display: 'flex', 
          gap: 12,
          alignItems: 'center',
          flexWrap: 'wrap'
        }}>
          {!isMobile && (
            <Segmented
              value={viewMode}
              onChange={setViewMode}
              options={[
                { label: '平面图', value: 'floor', icon: <AppstoreOutlined /> },
                { label: '列表', value: 'list', icon: <AimOutlined /> },
              ]}
            />
          )}
          <Select
            value={currentFloor}
            onChange={setCurrentFloor}
            style={{ width: 120 }}
          >
            {availableFloors.map(floor => (
              <Option key={floor} value={floor}>{floor} 楼</Option>
            ))}
          </Select>
        </div>

        {/* 会议室列表 */}
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
          {currentFloorRooms.map(room => (
            <div
              key={room.id}
              onClick={() => onRoomClick(room)}
              style={{
                padding: 16,
                border: `2px solid ${selectedRoom?.id === room.id ? 'var(--brand-primary)' : 'var(--border-color)'}`,
                borderRadius: 8,
                cursor: 'pointer',
                background: 'var(--background-color)',
                transition: 'all 0.2s'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <RoomStatusMarker 
                  room={room} 
                  size={40}
                  showLabel={false}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{room.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    容纳 {room.capacity} 人
                  </div>
                </div>
              </div>
              
              {room.currentMeeting && (
                <div style={{ 
                  padding: 8, 
                  background: 'rgba(0,0,0,0.02)', 
                  borderRadius: 4,
                  fontSize: 12
                }}>
                  <div style={{ fontWeight: 500, marginBottom: 4 }}>
                    {room.currentMeeting.title}
                  </div>
                  <div style={{ color: 'var(--text-secondary)' }}>
                    {room.currentMeeting.organizer}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 平面图视图模式
  return (
    <div style={{ height: '100%', position: 'relative', background: '#f0f2f5' }}>
      {/* 顶部控制栏 */}
      <div style={{ 
        position: 'absolute', 
        top: 16, 
        left: 16, 
        right: 16,
        zIndex: 10,
        display: 'flex',
        gap: 12,
        alignItems: 'center'
      }}>
        <Segmented
          value={viewMode}
          onChange={setViewMode}
          options={[
            { label: '平面图', value: 'floor', icon: <AppstoreOutlined /> },
            { label: '列表', value: 'list', icon: <AimOutlined /> },
          ]}
        />
        <Select
          value={currentFloor}
          onChange={setCurrentFloor}
          style={{ width: 120 }}
        >
          {availableFloors.map(floor => (
            <Option key={floor} value={floor}>{floor} 楼</Option>
          ))}
        </Select>
        
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <div style={{ 
            background: 'white', 
            padding: '4px 12px', 
            borderRadius: 4,
            fontSize: 13,
            border: '1px solid var(--border-color)'
          }}>
            缩放: {Math.round(scale * 100)}%
          </div>
          <a onClick={handleResetView} style={{ 
            background: 'white', 
            padding: '4px 12px', 
            borderRadius: 4,
            fontSize: 13,
            border: '1px solid var(--border-color)',
            cursor: 'pointer'
          }}>
            重置视图
          </a>
        </div>
      </div>

      {/* 图例 */}
      <div style={{
        position: 'absolute',
        top: 16,
        right: 16,
        zIndex: 10,
        background: 'white',
        padding: 12,
        borderRadius: 8,
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        fontSize: 12,
        minWidth: 120
      }}>
        <div style={{ fontWeight: 600, marginBottom: 8 }}>图例</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#52c41a' }} />
            <span>空闲</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#ff4d4f' }} />
            <span>使用中</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#faad14' }} />
            <span>即将使用</span>
          </div>
        </div>
      </div>

      {/* 地图画布 */}
      <div
        ref={containerRef}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          cursor: isDragging ? 'grabbing' : 'grab',
          position: 'relative'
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
            const y = room.location.y * scale + offset.y;
            
            return (
              <g key={room.id} transform={`translate(${x}, ${y})`}>
                <RoomStatusMarker
                  room={room}
                  onClick={() => onRoomClick(room)}
                  isSelected={selectedRoom?.id === room.id}
                  isHighlighted={highlightedRoomId === room.id}
                  scale={scale}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
