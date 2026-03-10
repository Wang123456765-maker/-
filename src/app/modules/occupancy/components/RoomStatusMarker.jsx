import React from 'react';
import { Tooltip } from 'antd';
import { WarningFilled } from '@ant-design/icons';
import { motion } from 'motion/react';

/**
 * 会议室状态标记组件
 */
export const RoomStatusMarker = ({ 
  room, 
  onClick, 
  isSelected = false,
  isHighlighted = false,
  scale = 1,
  size = 60,
  showLabel = true
}) => {
  // 状态颜色配置
  const statusColors = {
    idle: '#52c41a',
    occupied: '#ff4d4f',
    upcoming: '#faad14',
    maintenance: '#8c8c8c',
    fault: '#d92d20',
  };

  const baseColor = statusColors[room.status] || '#8c8c8c';
  const markerSize = size * Math.max(0.6, Math.min(1.2, scale));

  // 如果是在 SVG 中渲染
  if (scale !== 1) {
    return (
      <g onClick={onClick} style={{ cursor: 'pointer' }}>
        {/* 高亮光晕效果 */}
        {isHighlighted && (
          <>
            <circle
              r={markerSize / 2 + 10}
              fill={baseColor}
              opacity={0.2}
            >
              <animate
                attributeName="r"
                from={markerSize / 2}
                to={markerSize / 2 + 15}
                dur="1.5s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                from={0.4}
                to={0}
                dur="1.5s"
                repeatCount="indefinite"
              />
            </circle>
          </>
        )}

        {/* 主圆形标记 */}
        <circle
          r={markerSize / 2}
          fill={baseColor}
          stroke={isSelected ? '#1890ff' : 'white'}
          strokeWidth={isSelected ? 4 : 2}
          style={{ 
            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))',
            transition: 'all 0.3s'
          }}
        />

        {/* 异常标记 */}
        {room.hasAnomaly && (
          <g transform={`translate(${markerSize / 3}, ${-markerSize / 3})`}>
            <circle r={8} fill="#ff4d4f" stroke="white" strokeWidth={2} />
            <text
              textAnchor="middle"
              dy="4"
              fill="white"
              fontSize="12"
              fontWeight="bold"
            >
              !
            </text>
          </g>
        )}

        {/* 房间编号 */}
        <text
          textAnchor="middle"
          dy="5"
          fill="white"
          fontSize={Math.max(10, 14 / scale)}
          fontWeight="600"
        >
          {room.number}
        </text>

        {/* 房间名称 */}
        {showLabel && (
          <text
            textAnchor="middle"
            y={markerSize / 2 + 20}
            fill="var(--text-color)"
            fontSize={Math.max(10, 12 / scale)}
          >
            {room.name}
          </text>
        )}
      </g>
    );
  }

  // 在普通 HTML 中渲染（列表视图）
  const marker = (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: baseColor,
        border: isSelected ? '3px solid #1890ff' : '2px solid white',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontWeight: 600,
        fontSize: size / 4,
        cursor: 'pointer',
        position: 'relative',
        transition: 'all 0.3s'
      }}
    >
      {room.number}
      
      {/* 异常标记 */}
      {room.hasAnomaly && (
        <div style={{
          position: 'absolute',
          top: -4,
          right: -4,
          width: 18,
          height: 18,
          borderRadius: '50%',
          background: '#ff4d4f',
          border: '2px solid white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 12
        }}>
          <WarningFilled style={{ color: 'white' }} />
        </div>
      )}
    </motion.div>
  );

  // 添加 Tooltip
  if (!onClick) {
    return marker;
  }

  return (
    <Tooltip
      title={
        <div style={{ fontSize: 12 }}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>{room.name}</div>
          <div>状态: {
            room.status === 'idle' ? '空闲' :
            room.status === 'occupied' ? '使用中' :
            room.status === 'upcoming' ? '即将使用' :
            room.status === 'maintenance' ? '维护中' :
            room.status === 'fault' ? '故障' : '未知'
          }</div>
          {room.currentMeeting && (
            <div style={{ marginTop: 4 }}>
              当前会议: {room.currentMeeting.title}
            </div>
          )}
        </div>
      }
      placement="top"
    >
      {marker}
    </Tooltip>
  );
};