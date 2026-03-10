import React from 'react';
import { motion } from 'motion/react';
import { TrophyOutlined, FireOutlined } from '@ant-design/icons';

/**
 * 热门会议室排行榜
 * 展示使用次数最多的会议室
 */
export const TopRoomsRanking = ({ selectedRoom, onRoomSelect }) => {
  const roomsData = [
    { 
      id: 1, 
      name: '301会议室', 
      bookings: 45, 
      utilization: 92,
      trend: 'up',
      change: 12,
    },
    { 
      id: 2, 
      name: '302会议室', 
      bookings: 42, 
      utilization: 88,
      trend: 'up',
      change: 8,
    },
    { 
      id: 3, 
      name: '大型会议厅', 
      bookings: 38, 
      utilization: 85,
      trend: 'down',
      change: -3,
    },
    { 
      id: 4, 
      name: '培训室', 
      bookings: 35, 
      utilization: 82,
      trend: 'up',
      change: 5,
    },
    { 
      id: 5, 
      name: '小型洽谈室A', 
      bookings: 28, 
      utilization: 75,
      trend: 'up',
      change: 15,
    },
  ];

  const getMedalColor = (rank) => {
    switch(rank) {
      case 1: return 'linear-gradient(135deg, #ffd700 0%, #ffed4e 100%)'; // 金色
      case 2: return 'linear-gradient(135deg, #c0c0c0 0%, #e8e8e8 100%)'; // 银色
      case 3: return 'linear-gradient(135deg, #cd7f32 0%, #e8a87c 100%)'; // 铜色
      default: return '#475569';
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      height: '100%',
      overflow: 'auto', // 添加滚动
      paddingRight: '8px', // 给滚动条留空间
    }}>
      {roomsData.map((room, index) => {
        const rank = index + 1;
        const isSelected = selectedRoom === room.name;

        return (
          <motion.div
            key={room.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            whileHover={{ scale: 1.02, x: 4 }}
            onClick={() => onRoomSelect?.(room.name)}
            style={{
              background: isSelected 
                ? 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(37, 99, 235, 0.1) 100%)'
                : 'rgba(51, 65, 85, 0.3)',
              backdropFilter: 'blur(10px)',
              borderRadius: '12px',
              padding: '16px',
              border: isSelected 
                ? '1px solid rgba(59, 130, 246, 0.5)' 
                : '1px solid rgba(148, 163, 184, 0.1)',
              cursor: 'pointer',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* 排名标识 */}
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '40px',
              height: '40px',
              background: getMedalColor(rank),
              clipPath: 'polygon(0 0, 100% 0, 0 100%)',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'flex-start',
              padding: '6px',
            }}>
              <span style={{
                fontSize: '12px',
                fontWeight: 700,
                color: rank <= 3 ? '#1e293b' : '#fff',
              }}>
                {rank}
              </span>
            </div>

            {/* 奖杯图标（前三名） */}
            {rank <= 3 && (
              <div style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                fontSize: '20px',
                opacity: 0.3,
              }}>
                <TrophyOutlined style={{ color: getMedalColor(rank).split(' ')[1] }} />
              </div>
            )}

            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '12px',
            }}>
              <div style={{ flex: 1 }}>
                {/* 会议室名称 */}
                <div style={{
                  fontSize: '15px',
                  fontWeight: 600,
                  color: '#fff',
                  marginBottom: '8px',
                  marginLeft: '28px',
                }}>
                  {room.name}
                </div>

                {/* 统计数据 */}
                <div style={{
                  display: 'flex',
                  gap: '16px',
                  marginLeft: '28px',
                }}>
                  {/* 预订次数 */}
                  <div>
                    <div style={{
                      fontSize: '11px',
                      color: '#94a3b8',
                      marginBottom: '2px',
                    }}>
                      预订次数
                    </div>
                    <div style={{
                      fontSize: '18px',
                      fontWeight: 700,
                      color: '#60a5fa',
                      fontFamily: 'monospace',
                    }}>
                      {room.bookings}
                    </div>
                  </div>

                  {/* 利用率 */}
                  <div>
                    <div style={{
                      fontSize: '11px',
                      color: '#94a3b8',
                      marginBottom: '2px',
                    }}>
                      利用率
                    </div>
                    <div style={{
                      fontSize: '18px',
                      fontWeight: 700,
                      color: '#34d399',
                      fontFamily: 'monospace',
                    }}>
                      {room.utilization}%
                    </div>
                  </div>
                </div>
              </div>

              {/* 趋势指示 */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: '4px',
              }}>
                <div style={{
                  fontSize: '11px',
                  color: '#64748b',
                }}>
                  较上周
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  background: room.trend === 'up' 
                    ? 'rgba(34, 197, 94, 0.15)' 
                    : 'rgba(239, 68, 68, 0.15)',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: room.trend === 'up' ? '#22c55e' : '#ef4444',
                }}>
                  {room.trend === 'up' ? '↑' : '↓'} {Math.abs(room.change)}%
                </div>
              </div>
            </div>

            {/* 利用率进度条 */}
            <div style={{
              marginTop: '12px',
              marginLeft: '28px',
              height: '4px',
              background: 'rgba(71, 85, 105, 0.3)',
              borderRadius: '2px',
              overflow: 'hidden',
            }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${room.utilization}%` }}
                transition={{ duration: 1, delay: index * 0.1 }}
                style={{
                  height: '100%',
                  background: `linear-gradient(90deg, #3b82f6 0%, #06b6d4 100%)`,
                  borderRadius: '2px',
                }}
              />
            </div>

            {/* 热度标识 */}
            {rank === 1 && (
              <motion.div
                animate={{
                  scale: [1, 1.1, 1],
                  opacity: [0.7, 1, 0.7],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                style={{
                  position: 'absolute',
                  bottom: '12px',
                  right: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  background: 'rgba(239, 68, 68, 0.2)',
                  fontSize: '11px',
                  fontWeight: 600,
                  color: '#fca5a5',
                }}
              >
                <FireOutlined />
                HOT
              </motion.div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
};