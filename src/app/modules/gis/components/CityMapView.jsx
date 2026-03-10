import React from 'react';
import { motion } from 'motion/react';
import { getOfficesClusters } from '../data/mockGISData';

/**
 * 城市视图 - 显示所有办公地点的聚合点
 */
export const CityMapView = ({ rooms, onOfficeClick, showHeatmap }) => {
  const officesClusters = getOfficesClusters();

  // 根据占用率获取颜色
  const getClusterColor = (occupancyRate) => {
    if (occupancyRate < 30) return '#52c41a'; // 绿色
    if (occupancyRate < 70) return '#faad14'; // 黄色
    return '#ff4d4f'; // 红色
  };

  // 模拟地图布局（简化版）
  const mapWidth = 800;
  const mapHeight = 600;

  // 为每个办公地点计算显示位置（模拟中国地图）
  const getOfficePosition = (office) => {
    // 简化的经纬度到 SVG 坐标的转换
    const positions = {
      'office-1': { x: 550, y: 200 }, // 北京
      'office-2': { x: 600, y: 350 }, // 上海
      'office-3': { x: 500, y: 480 }, // 深圳
    };
    return positions[office.id] || { x: 400, y: 300 };
  };

  return (
    <div style={{ 
      width: '100%', 
      height: '100%', 
      background: '#f0f2f5',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <svg width="100%" height="100%" viewBox={`0 0 ${mapWidth} ${mapHeight}`}>
        {/* 背景网格 */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#d9d9d9" strokeWidth="0.5"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />

        {/* 模拟中国地图轮廓 */}
        <g opacity="0.3">
          <circle cx="400" cy="300" r="280" fill="none" stroke="#bfbfbf" strokeWidth="2" strokeDasharray="5,5" />
          <text x="400" y="300" textAnchor="middle" fill="#8c8c8c" fontSize="48" opacity="0.2">
            🇨🇳
          </text>
        </g>

        {/* 热力图效果（如果启用） */}
        {showHeatmap && (
          <g>
            {officesClusters.map(office => {
              const pos = getOfficePosition(office);
              const color = getClusterColor(office.occupancyRate);
              return (
                <g key={`heatmap-${office.id}`}>
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r="80"
                    fill={color}
                    opacity="0.2"
                  >
                    <animate
                      attributeName="r"
                      values="80;100;80"
                      dur="3s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      values="0.2;0.3;0.2"
                      dur="3s"
                      repeatCount="indefinite"
                    />
                  </circle>
                </g>
              );
            })}
          </g>
        )}

        {/* 办公地点聚合点 */}
        {officesClusters.map(office => {
          const pos = getOfficePosition(office);
          const color = getClusterColor(office.occupancyRate);

          return (
            <g
              key={office.id}
              transform={`translate(${pos.x}, ${pos.y})`}
              onClick={() => onOfficeClick(office.id)}
              style={{ cursor: 'pointer' }}
            >
              {/* 外圈动画 */}
              <circle
                r="50"
                fill={color}
                opacity="0.2"
              >
                <animate
                  attributeName="r"
                  from="40"
                  to="60"
                  dur="2s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  from="0.3"
                  to="0"
                  dur="2s"
                  repeatCount="indefinite"
                />
              </circle>

              {/* 主圆圈 */}
              <circle
                r="40"
                fill={color}
                stroke="white"
                strokeWidth="3"
                style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))' }}
              />

              {/* 办公地点图标 */}
              <text
                textAnchor="middle"
                dy="-5"
                fill="white"
                fontSize="24"
                fontWeight="bold"
              >
                🏢
              </text>

              {/* 会议室数量 */}
              <text
                textAnchor="middle"
                dy="18"
                fill="white"
                fontSize="14"
                fontWeight="600"
              >
                {office.totalRooms}
              </text>

              {/* 标签背景 */}
              <rect
                x="-60"
                y="50"
                width="120"
                height="32"
                rx="6"
                fill="white"
                stroke={color}
                strokeWidth="2"
              />

              {/* 办公地点名称 */}
              <text
                textAnchor="middle"
                y="64"
                fill="var(--text-color)"
                fontSize="13"
                fontWeight="600"
              >
                {office.name}
              </text>

              {/* 占用率 */}
              <text
                textAnchor="middle"
                y="78"
                fill={color}
                fontSize="11"
                fontWeight="500"
              >
                占用率 {office.occupancyRate}%
              </text>
            </g>
          );
        })}
      </svg>

      {/* 图例 */}
      <div style={{
        position: 'absolute',
        bottom: 24,
        left: 24,
        background: 'white',
        padding: 16,
        borderRadius: 8,
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
      }}>
        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>
          占用率图例
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 16, borderRadius: '50%', background: '#52c41a' }} />
            <span style={{ fontSize: 12 }}>低 (&lt;30%)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 16, borderRadius: '50%', background: '#faad14' }} />
            <span style={{ fontSize: 12 }}>中 (30%-70%)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 16, borderRadius: '50%', background: '#ff4d4f' }} />
            <span style={{ fontSize: 12 }}>高 (&gt;70%)</span>
          </div>
        </div>
      </div>

      {/* 提示信息 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          position: 'absolute',
          top: 80,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(0, 0, 0, 0.75)',
          color: 'white',
          padding: '8px 16px',
          borderRadius: 6,
          fontSize: 13,
        }}
      >
        💡 点击办公地点查看楼栋详情
      </motion.div>
    </div>
  );
};
