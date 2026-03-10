import React from 'react';
import { motion } from 'motion/react';
import { buildings, floors } from '../data/mockGISData';

/**
 * 楼栋视图 - 显示选中办公地点的楼栋布局
 */
export const BuildingMapView = ({ officeId, rooms, onFloorClick }) => {
  // 获取该办公地点的所有楼栋
  const officeBuildings = buildings.filter(b => b.officeId === officeId);

  const mapWidth = 800;
  const mapHeight = 600;

  return (
    <div style={{ 
      width: '100%', 
      height: '100%', 
      background: '#f5f5f5',
      position: 'relative',
      overflow: 'auto',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <svg width={mapWidth} height={mapHeight} viewBox={`0 0 ${mapWidth} ${mapHeight}`}>
        {/* 背景 */}
        <rect width="100%" height="100%" fill="#e6f4ff" />

        {/* 模拟园区道路 */}
        <g stroke="#bfbfbf" strokeWidth="8" fill="none">
          <line x1="0" y1="300" x2="800" y2="300" />
          <line x1="400" y1="0" x2="400" y2="600" />
        </g>

        {/* 绿化带 */}
        <circle cx="100" cy="100" r="40" fill="#95de64" opacity="0.5" />
        <circle cx="700" cy="100" r="40" fill="#95de64" opacity="0.5" />
        <circle cx="100" cy="500" r="40" fill="#95de64" opacity="0.5" />
        <circle cx="700" cy="500" r="40" fill="#95de64" opacity="0.5" />

        {/* 渲染楼栋 */}
        {officeBuildings.map((building, index) => {
          const buildingFloors = floors.filter(f => f.buildingId === building.id);
          
          // 计算楼栋位置（简单布局）
          const positions = [
            { x: 100, y: 100 },
            { x: 450, y: 100 },
            { x: 100, y: 350 },
            { x: 450, y: 350 },
          ];
          const pos = positions[index] || { x: 200, y: 200 };

          return (
            <g key={building.id} transform={`translate(${pos.x}, ${pos.y})`}>
              {/* 楼栋阴影 */}
              <rect
                x="5"
                y="5"
                width="240"
                height="200"
                rx="8"
                fill="rgba(0,0,0,0.1)"
              />

              {/* 楼栋主体 */}
              <rect
                width="240"
                height="200"
                rx="8"
                fill="white"
                stroke="#1890ff"
                strokeWidth="3"
                style={{ 
                  cursor: 'pointer',
                  filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.15))'
                }}
              />

              {/* 楼栋名称背景 */}
              <rect
                width="240"
                height="40"
                rx="8"
                fill="#1890ff"
              />

              {/* 楼栋名称 */}
              <text
                x="120"
                y="27"
                textAnchor="middle"
                fill="white"
                fontSize="18"
                fontWeight="600"
              >
                {building.name}
              </text>

              {/* 楼层入口列表 */}
              {buildingFloors.map((floor, floorIndex) => {
                const floorY = 60 + floorIndex * 35;
                
                return (
                  <g
                    key={floor.id}
                    onClick={() => onFloorClick(floor.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    {/* 楼层卡片背景 */}
                    <rect
                      x="20"
                      y={floorY}
                      width="200"
                      height="30"
                      rx="4"
                      fill="#fafafa"
                      stroke="#d9d9d9"
                      strokeWidth="1"
                    />

                    {/* 楼层图标 */}
                    <text
                      x="35"
                      y={floorY + 20}
                      fontSize="16"
                    >
                      📍
                    </text>

                    {/* 楼层名称 */}
                    <text
                      x="60"
                      y={floorY + 20}
                      fontSize="14"
                      fontWeight="500"
                      fill="var(--text-color)"
                    >
                      {floor.name}
                    </text>

                    {/* 箭头 */}
                    <text
                      x="200"
                      y={floorY + 20}
                      fontSize="14"
                      fill="#1890ff"
                    >
                      →
                    </text>

                    {/* 悬停效果 */}
                    <rect
                      x="20"
                      y={floorY}
                      width="200"
                      height="30"
                      rx="4"
                      fill="#1890ff"
                      opacity="0"
                      style={{ transition: 'opacity 0.3s' }}
                      onMouseEnter={(e) => e.target.style.opacity = '0.1'}
                      onMouseLeave={(e) => e.target.style.opacity = '0'}
                    />
                  </g>
                );
              })}

              {/* 楼栋统计 */}
              <text
                x="120"
                y="185"
                textAnchor="middle"
                fontSize="12"
                fill="#8c8c8c"
              >
                共 {buildingFloors.length} 个楼层
              </text>
            </g>
          );
        })}
      </svg>

      {/* 提示信息 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          position: 'absolute',
          top: 24,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(0, 0, 0, 0.75)',
          color: 'white',
          padding: '8px 16px',
          borderRadius: 6,
          fontSize: 13,
        }}
      >
        💡 点击楼层查看平面图
      </motion.div>
    </div>
  );
};
