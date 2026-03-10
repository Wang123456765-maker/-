import React, { useState, useMemo } from 'react';
import { Card, Badge, Alert } from 'antd';
import { WifiOutlined, DisconnectOutlined } from '@ant-design/icons';
import { motion } from 'motion/react';
import { useRoomStatus } from '../../hooks/useRoomStatus';
import { FilterPanel } from './components/FilterPanel';
import { StatisticsSummary } from './components/StatisticsSummary';
import { AnomalyList } from './components/AnomalyList';
import { MapView } from './components/MapView';
import { RoomDetailCard } from './components/RoomDetailCard';
import { QuickBookingModal } from './components/QuickBookingModal';
import { MobileListView } from './components/MobileListView';
import { MobileMapView } from './components/MobileMapView';
import { StatusLegend } from './components/StatusLegend';

/**
 * 实时占用看板页面
 * 左侧：筛选器、统计、异常列表
 * 右侧：地图/平面图视图
 */
export const LiveOccupancyPage = () => {
  const {
    roomStatusMap,
    anomalies,
    isConnected,
    loading,
    getFilteredRooms,
    getStatistics,
    clearAnomaly,
    clearAllAnomalies,
  } = useRoomStatus();

  const [filters, setFilters] = useState({
    floor: 'all',
    status: [],
    equipment: [],
    search: '',
  });

  const [selectedRoom, setSelectedRoom] = useState(null);
  const [highlightedRoomId, setHighlightedRoomId] = useState(null);
  const [quickBookingVisible, setQuickBookingVisible] = useState(false);
  const [bookingRoom, setBookingRoom] = useState(null);

  // 响应式布局检测
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [mobileView, setMobileView] = useState('list'); // 'list' | 'map'

  React.useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 获取筛选后的会议室列表
  const filteredRooms = useMemo(() => {
    return getFilteredRooms(filters);
  }, [filters, getFilteredRooms]);

  // 计算统计数据
  const statistics = useMemo(() => {
    return getStatistics(filteredRooms);
  }, [filteredRooms, getStatistics]);

  // 处理筛选变化
  const handleFilterChange = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  // 处理会议室点击
  const handleRoomClick = (room) => {
    setSelectedRoom(room);
    setHighlightedRoomId(null);
  };

  // 处理异常点击
  const handleAnomalyClick = (anomaly) => {
    setHighlightedRoomId(anomaly.roomId);
    // 找到对应会议室
    const room = roomStatusMap.get(anomaly.roomId);
    if (room) {
      setSelectedRoom(room);
    }
  };

  // 处理快速预订
  const handleQuickBooking = (room) => {
    setBookingRoom(room);
    setQuickBookingVisible(true);
    setSelectedRoom(null);
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* 顶部状态栏 */}
      <div style={{ 
        padding: '12px 24px', 
        borderBottom: '1px solid var(--border-color)',
        background: 'var(--background-color)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>
            🗺️ 实时占用看板
          </h2>
          <p style={{ margin: '4px 0 0 0', fontSize: 13, color: 'var(--text-secondary)' }}>
            实时监控全公司会议室使用状态
          </p>
        </div>
        
        <Badge status={isConnected ? 'success' : 'error'} text={
          <span style={{ fontSize: 13 }}>
            {isConnected ? <><WifiOutlined /> 实时连接</> : <><DisconnectOutlined /> 连接断开</>}
          </span>
        } />
      </div>

      {/* 离线提示 */}
      {!isConnected && (
        <Alert
          message="实时连接已断开"
          description="正在尝试重新连接，部分功能可能受限..."
          type="warning"
          showIcon
          closable
          style={{ margin: '16px 24px 0 24px' }}
        />
      )}

      {/* 主内容区域 */}
      <div style={{ 
        flex: 1, 
        display: 'flex', 
        overflow: 'hidden',
        padding: isMobile ? 0 : 24,
        gap: isMobile ? 0 : 24,
        flexDirection: isMobile ? 'column' : 'row'
      }}>
        {/* 左侧面板 */}
        {!isMobile && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            style={{ 
              width: 320, 
              display: 'flex', 
              flexDirection: 'column',
              gap: 16,
              overflow: 'auto'
            }}
          >
            {/* 筛选器 */}
            <Card title="🔍 筛选器" size="small">
              <FilterPanel
                filters={filters}
                onChange={handleFilterChange}
                rooms={Array.from(roomStatusMap.values())}
              />
            </Card>

            {/* 实时统计 */}
            <Card title="📊 实时统计" size="small">
              <StatisticsSummary statistics={statistics} />
            </Card>

            {/* 异常预警 */}
            <Card 
              title={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>⚠️ 异常预警</span>
                  <Badge count={anomalies.length} style={{ backgroundColor: '#ff4d4f' }} />
                </div>
              }
              size="small"
              styles={{ body: { padding: 0 } }}
            >
              <AnomalyList
                anomalies={anomalies}
                onAnomalyClick={handleAnomalyClick}
                onClear={clearAnomaly}
                onClearAll={clearAllAnomalies}
              />
            </Card>
          </motion.div>
        )}

        {/* 右侧地图区域 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          style={{ 
            flex: 1, 
            position: 'relative',
            overflow: 'hidden',
            borderRadius: isMobile ? 0 : 8,
            background: 'var(--background-color)'
          }}
        >
          {isMobile ? (
            // 移动端视图
            mobileView === 'list' ? (
              <MobileListView
                rooms={filteredRooms}
                onRoomClick={handleRoomClick}
                onQuickBooking={handleQuickBooking}
                onSwitchToMap={() => setMobileView('map')}
              />
            ) : (
              <MobileMapView
                rooms={filteredRooms}
                highlightedRoomId={highlightedRoomId}
                onBack={() => setMobileView('list')}
                onQuickBooking={handleQuickBooking}
              />
            )
          ) : (
            // 桌面端视图
            <MapView
              rooms={filteredRooms}
              selectedRoom={selectedRoom}
              highlightedRoomId={highlightedRoomId}
              onRoomClick={handleRoomClick}
              loading={loading}
              isMobile={isMobile}
            />
          )}

          {/* 会议室详情卡片 */}
          {selectedRoom && !isMobile && (
            <RoomDetailCard
              room={selectedRoom}
              onClose={() => setSelectedRoom(null)}
              onQuickBooking={handleQuickBooking}
            />
          )}
        </motion.div>
      </div>

      {/* 快速预订弹窗 */}
      <QuickBookingModal
        visible={quickBookingVisible}
        room={bookingRoom}
        onCancel={() => {
          setQuickBookingVisible(false);
          setBookingRoom(null);
        }}
        onSuccess={() => {
          setQuickBookingVisible(false);
          setBookingRoom(null);
        }}
      />
    </div>
  );
};