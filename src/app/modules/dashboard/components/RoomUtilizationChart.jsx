import React, { useState } from 'react';
import { motion } from 'motion/react';

/**
 * 会议室利用率热力图
 * 横轴：时间段（9:00-18:00）
 * 纵轴：会议室名称
 * 颜色：占用率（0-100%）
 */
export const RoomUtilizationChart = ({ onRoomClick }) => {
  const [hoveredCell, setHoveredCell] = useState(null);

  // 会议室列表
  const rooms = [
    '301会议室',
    '302会议室',
    '小型洽谈室A',
    '小型洽谈室B',
    '大型会议厅',
    '培训室',
  ];

  // 时间段（每小时）
  const timeSlots = [
    '09:00', '10:00', '11:00', '12:00', 
    '13:00', '14:00', '15:00', '16:00', '17:00'
  ];

  // 模拟占用率数据 (0-100)
  const utilizationData = {
    '301会议室': [0, 85, 95, 60, 0, 90, 100, 75, 0],
    '302会议室': [90, 100, 0, 0, 80, 85, 90, 95, 70],
    '小型洽谈室A': [50, 65, 70, 0, 55, 60, 0, 45, 50],
    '小型洽谈室B': [0, 45, 50, 55, 60, 0, 65, 70, 0],
    '大型会议厅': [100, 0, 0, 0, 100, 100, 100, 0, 0],
    '培训室': [75, 80, 85, 0, 70, 75, 80, 85, 90],
  };

  // 根据占用率获取颜色（优化颜色梯度）
  const getColor = (rate) => {
    if (rate === 0) return 'rgba(71, 85, 105, 0.3)'; // 空闲 - 深灰
    if (rate <= 30) return 'rgba(34, 197, 94, 0.6)'; // 低占用 - 绿色
    if (rate <= 50) return 'rgba(59, 130, 246, 0.6)'; // 较低占用 - 蓝色
    if (rate <= 70) return 'rgba(234, 179, 8, 0.7)'; // 中占用 - 黄色
    if (rate <= 85) return 'rgba(249, 115, 22, 0.75)'; // 较高占用 - 橙色
    return 'rgba(239, 68, 68, 0.85)'; // 高占用 - 红色
  };

  // 获取占用率文本
  const getStatusText = (rate) => {
    if (rate === 0) return '空闲';
    if (rate <= 30) return '低占用';
    if (rate <= 50) return '较低占用';
    if (rate <= 70) return '中占用';
    if (rate <= 85) return '较高占用';
    return '高占用';
  };

  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      minHeight: '300px', // 添加最小高度
    }}>
      {/* 时间轴标签 */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '120px repeat(9, 1fr)',
        gap: '4px',
        marginBottom: '8px',
        flexShrink: 0, // 防止压缩
      }}>
        <div /> {/* 左上角空白 */}
        {timeSlots.map((time, index) => (
          <div
            key={time}
            style={{
              fontSize: '12px',
              color: '#94a3b8',
              textAlign: 'center',
              fontWeight: 500,
            }}
          >
            {time}
          </div>
        ))}
      </div>

      {/* 热力图主体 */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        overflow: 'auto',
      }}>
        {rooms.map((room, roomIndex) => (
          <div
            key={room}
            style={{
              display: 'grid',
              gridTemplateColumns: '120px repeat(9, 1fr)',
              gap: '4px',
              alignItems: 'center',
            }}
          >
            {/* 会议室名称 */}
            <div
              style={{
                fontSize: '13px',
                color: '#e2e8f0',
                fontWeight: 500,
                paddingRight: '12px',
                cursor: 'pointer',
              }}
              onClick={() => onRoomClick?.(room)}
            >
              {room}
            </div>

            {/* 时间段单元格 */}
            {timeSlots.map((time, timeIndex) => {
              const rate = utilizationData[room][timeIndex];
              const cellKey = `${roomIndex}-${timeIndex}`;
              const isHovered = hoveredCell === cellKey;

              return (
                <motion.div
                  key={time}
                  whileHover={{ scale: 1.1, zIndex: 10 }}
                  onHoverStart={() => setHoveredCell(cellKey)}
                  onHoverEnd={() => setHoveredCell(null)}
                  style={{
                    background: getColor(rate),
                    height: '48px',
                    borderRadius: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    position: 'relative',
                    border: isHovered ? '2px solid rgba(255, 255, 255, 0.5)' : '1px solid rgba(148, 163, 184, 0.1)',
                    transition: 'all 0.2s',
                  }}
                  onClick={() => {
                    onRoomClick?.(room);
                  }}
                >
                  {/* 占用率数值 */}
                  <span style={{
                    fontSize: '12px',
                    fontWeight: 600,
                    color: rate === 0 ? '#64748b' : '#fff',
                    fontFamily: 'monospace',
                  }}>
                    {rate > 0 ? `${rate}%` : '-'}
                  </span>

                  {/* 悬停提示 */}
                  {isHovered && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      style={{
                        position: 'absolute',
                        top: '-60px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        background: 'rgba(15, 23, 42, 0.95)',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        whiteSpace: 'nowrap',
                        fontSize: '12px',
                        color: '#fff',
                        border: '1px solid rgba(148, 163, 184, 0.2)',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
                        zIndex: 100,
                      }}
                    >
                      <div style={{ fontWeight: 600, marginBottom: '2px' }}>
                        {room}
                      </div>
                      <div style={{ color: '#94a3b8', fontSize: '11px' }}>
                        {time} · {getStatusText(rate)} · {rate}%
                      </div>
                      {/* 小箭头 */}
                      <div style={{
                        position: 'absolute',
                        bottom: '-4px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 0,
                        height: 0,
                        borderLeft: '4px solid transparent',
                        borderRight: '4px solid transparent',
                        borderTop: '4px solid rgba(15, 23, 42, 0.95)',
                      }} />
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};