import { useState, useEffect, useCallback } from 'react';
import websocketService from '../services/websocket';

/**
 * 会议室状态管理 Hook
 * 处理实时状态更新、筛选、异常监控
 */
export const useRoomStatus = () => {
  const [roomStatusMap, setRoomStatusMap] = useState(new Map());
  const [anomalies, setAnomalies] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  /**
   * 初始化会议室状态
   */
  const initializeRoomStatus = useCallback(async () => {
    setLoading(true);
    
    // 模拟 API 请求获取初始状态
    const initialData = generateInitialRoomStatus();
    const statusMap = new Map();
    
    initialData.forEach(room => {
      statusMap.set(room.id, room);
    });
    
    setRoomStatusMap(statusMap);
    setLoading(false);
  }, []);

  /**
   * 连接 WebSocket
   */
  useEffect(() => {
    websocketService.connect();

    // 订阅连接状态
    const unsubscribeConnection = websocketService.subscribe('connection', (data) => {
      setIsConnected(data.status === 'connected');
    });

    // 订阅会议室状态更新
    const unsubscribeRoomStatus = websocketService.subscribe('room-status', (update) => {
      setRoomStatusMap(prevMap => {
        const newMap = new Map(prevMap);
        const room = newMap.get(update.roomId);
        
        if (room) {
          newMap.set(update.roomId, {
            ...room,
            status: update.status,
            currentMeeting: update.currentMeeting || null,
            lastUpdate: update.timestamp,
          });
        }
        
        return newMap;
      });
    });

    // 订阅异常预警
    const unsubscribeAnomaly = websocketService.subscribe('anomaly', (anomaly) => {
      setAnomalies(prev => {
        // 限制异常列表长度
        const newAnomalies = [anomaly, ...prev].slice(0, 20);
        return newAnomalies;
      });
    });

    // 初始化数据
    initializeRoomStatus();

    return () => {
      unsubscribeConnection();
      unsubscribeRoomStatus();
      unsubscribeAnomaly();
      websocketService.disconnect();
    };
  }, [initializeRoomStatus]);

  /**
   * 获取筛选后的会议室列表
   */
  const getFilteredRooms = useCallback((filters = {}) => {
    let rooms = Array.from(roomStatusMap.values());

    // 楼层筛选
    if (filters.floor && filters.floor !== 'all') {
      rooms = rooms.filter(room => room.floor === filters.floor);
    }

    // 状态筛选
    if (filters.status && filters.status.length > 0) {
      rooms = rooms.filter(room => filters.status.includes(room.status));
    }

    // 设备筛选
    if (filters.equipment && filters.equipment.length > 0) {
      rooms = rooms.filter(room => 
        filters.equipment.every(eq => room.equipment.includes(eq))
      );
    }

    // 搜索筛选
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      rooms = rooms.filter(room => 
        room.name.toLowerCase().includes(searchLower) ||
        room.number.toLowerCase().includes(searchLower)
      );
    }

    return rooms;
  }, [roomStatusMap]);

  /**
   * 获取统计数据
   */
  const getStatistics = useCallback((rooms) => {
    const total = rooms.length;
    const occupied = rooms.filter(r => r.status === 'occupied').length;
    const idle = rooms.filter(r => r.status === 'idle').length;
    const upcoming = rooms.filter(r => r.status === 'upcoming').length;
    const maintenance = rooms.filter(r => r.status === 'maintenance').length;
    const fault = rooms.filter(r => r.status === 'fault').length;
    const hasAnomaly = rooms.filter(r => r.hasAnomaly).length;

    return {
      total,
      occupied,
      idle,
      upcoming,
      maintenance,
      fault,
      anomaly: hasAnomaly,
      occupancyRate: total > 0 ? Math.round((occupied / total) * 100) : 0,
      availableRate: total > 0 ? Math.round((idle / total) * 100) : 0,
    };
  }, []);

  /**
   * 清除异常
   */
  const clearAnomaly = useCallback((anomalyId) => {
    setAnomalies(prev => prev.filter(a => a.id !== anomalyId));
  }, []);

  /**
   * 清除所有异常
   */
  const clearAllAnomalies = useCallback(() => {
    setAnomalies([]);
  }, []);

  return {
    roomStatusMap,
    anomalies,
    isConnected,
    loading,
    getFilteredRooms,
    getStatistics,
    clearAnomaly,
    clearAllAnomalies,
  };
};

/**
 * 生成初始会议室状态数据
 */
function generateInitialRoomStatus() {
  const floors = [1, 2, 3, 4];
  const rooms = [];

  floors.forEach(floor => {
    const roomsPerFloor = floor === 1 ? 4 : 3; // 1F 有4个会议室，其他楼层3个
    
    for (let i = 1; i <= roomsPerFloor; i++) {
      const roomId = floor * 100 + i;
      const capacity = [6, 8, 10, 12, 15][Math.floor(Math.random() * 5)];
      const equipmentPool = ['投影仪', '白板', '电视', '视频会议', '音响'];
      const equipment = equipmentPool.slice(0, Math.floor(Math.random() * 3) + 2);
      
      // 随机状态分布
      const statusRandom = Math.random();
      let status;
      if (statusRandom < 0.35) status = 'idle';
      else if (statusRandom < 0.6) status = 'occupied';
      else if (statusRandom < 0.75) status = 'upcoming';
      else if (statusRandom < 0.85) status = 'maintenance';
      else if (statusRandom < 0.92) status = 'fault';
      else status = 'idle';

      const room = {
        id: roomId,
        number: `${floor}${i.toString().padStart(2, '0')}`,
        name: `${floor}F-${i}会议室`,
        floor,
        capacity,
        equipment,
        status,
        location: {
          x: 100 + (i - 1) * 200 + Math.random() * 50,
          y: 100 + (floor - 1) * 150 + Math.random() * 50,
        },
        hasAnomaly: Math.random() < 0.1, // 10% 概率有异常
      };

      // 如果是占用或即将使用状态，添加会议信息
      if (status === 'occupied' || status === 'upcoming') {
        const now = Date.now();
        const startOffset = status === 'occupied' ? -3600000 : 600000; // 占用：1小时前，即将：10分钟后
        
        room.currentMeeting = {
          id: Math.floor(Math.random() * 1000),
          title: ['产品需求评审', '技术分享会', '团队周会', '客户演示', '培训会议'][Math.floor(Math.random() * 5)],
          organizer: ['张三', '李四', '王五', '赵六', '孙七'][Math.floor(Math.random() * 5)],
          startTime: new Date(now + startOffset).toISOString(),
          endTime: new Date(now + startOffset + 3600000).toISOString(),
          participants: Math.floor(Math.random() * capacity) + 1,
        };
      }

      // 添加下一场会议（30% 概率）
      if (Math.random() < 0.3) {
        const now = Date.now();
        room.nextMeeting = {
          id: Math.floor(Math.random() * 1000) + 1000,
          title: ['项目复盘', '需求对齐', '设计评审'][Math.floor(Math.random() * 3)],
          startTime: new Date(now + 7200000).toISOString(),
          endTime: new Date(now + 10800000).toISOString(),
        };
      }

      rooms.push(room);
    }
  });

  return rooms;
}