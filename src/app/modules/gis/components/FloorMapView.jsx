import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { getRoomPolygonsByFloor } from '../data/mockGISData';

/**
 * 楼层视图 - 显示平面图和会议室多边形
 * 核心功能：多边形渲染、空间查询、热力图
 */
export const FloorMapView = ({
  floorId,
  rooms,
  roomStatusMap,
  selectedRoom,
  onRoomClick,
  spatialTool,
  onQueryResults,
  showHeatmap,
}) => {
  const svgRef = useRef(null);
  const [hoveredRoomId, setHoveredRoomId] = useState(null);
  
  // 空间查询状态
  const [nearbyCenter, setNearbyCenter] = useState(null);
  const [nearbyRadius, setNearbyRadius] = useState(100);
  const [selectionBox, setSelectionBox] = useState(null);
  const [selectionStart, setSelectionStart] = useState(null);
  const [measurePoints, setMeasurePoints] = useState([]);

  // 获取该楼层的所有会议室多边形
  const roomPolygons = getRoomPolygonsByFloor(floorId);

  const mapWidth = 700;
  const mapHeight = 500;

  // 状态颜色映射
  const getStatusColor = (status) => {
    const colors = {
      idle: '#52c41a',
      occupied: '#ff4d4f',
      upcoming: '#faad14',
      maintenance: '#8c8c8c',
      fault: '#d92d20',
    };
    return colors[status] || '#d9d9d9';
  };

  // 将多边形顶点转换为 SVG path
  const polygonToPath = (polygon) => {
    return polygon.map((point, index) => 
      `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
    ).join(' ') + ' Z';
  };

  // 处理会议室多边形点击
  const handlePolygonClick = (roomId) => {
    const room = roomStatusMap.get(roomId);
    if (room && onRoomClick) {
      onRoomClick(room);
    }
  };

  // 处理地图点击（用于附近查找和测距）
  const handleMapClick = (e) => {
    if (!svgRef.current) return;

    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgP = pt.matrixTransform(svg.getScreenCTM().inverse());

    if (spatialTool === 'nearby') {
      // 附近查找：设置中心点
      setNearbyCenter({ x: svgP.x, y: svgP.y });
      
      // 查找半径内的会议室
      const results = roomPolygons.filter(rp => {
        const dx = rp.centroid.x - svgP.x;
        const dy = rp.centroid.y - svgP.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance <= nearbyRadius;
      });
      
      onQueryResults(results.map(rp => rp.roomId));
    } else if (spatialTool === 'measure') {
      // 测距工具：添加测量点
      setMeasurePoints(prev => [...prev, { x: svgP.x, y: svgP.y }]);
    }
  };

  // 处理框选开始
  const handleSelectionStart = (e) => {
    if (spatialTool !== 'selection') return;

    if (!svgRef.current) return;
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgP = pt.matrixTransform(svg.getScreenCTM().inverse());

    setSelectionStart({ x: svgP.x, y: svgP.y });
    setSelectionBox(null);
  };

  // 处理框选移动
  const handleSelectionMove = (e) => {
    if (spatialTool !== 'selection' || !selectionStart) return;

    if (!svgRef.current) return;
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgP = pt.matrixTransform(svg.getScreenCTM().inverse());

    setSelectionBox({
      x: Math.min(selectionStart.x, svgP.x),
      y: Math.min(selectionStart.y, svgP.y),
      width: Math.abs(svgP.x - selectionStart.x),
      height: Math.abs(svgP.y - selectionStart.y),
    });
  };

  // 处理框选结束
  const handleSelectionEnd = () => {
    if (spatialTool !== 'selection' || !selectionBox) return;

    // 查找框内的会议室
    const results = roomPolygons.filter(rp => {
      const { x, y, width, height } = selectionBox;
      const cx = rp.centroid.x;
      const cy = rp.centroid.y;
      return cx >= x && cx <= x + width && cy >= y && cy <= y + height;
    });

    onQueryResults(results.map(rp => rp.roomId));
    setSelectionStart(null);
  };

  // 计算测距结果
  const calculateDistance = () => {
    if (measurePoints.length < 2) return 0;
    let totalDistance = 0;
    for (let i = 1; i < measurePoints.length; i++) {
      const dx = measurePoints[i].x - measurePoints[i - 1].x;
      const dy = measurePoints[i].y - measurePoints[i - 1].y;
      totalDistance += Math.sqrt(dx * dx + dy * dy);
    }
    return totalDistance.toFixed(1);
  };

  return (
    <div style={{ 
      width: '100%', 
      height: '100%', 
      background: '#fafafa',
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <svg
        ref={svgRef}
        width={mapWidth}
        height={mapHeight}
        viewBox={`0 0 ${mapWidth} ${mapHeight}`}
        onClick={handleMapClick}
        onMouseDown={handleSelectionStart}
        onMouseMove={handleSelectionMove}
        onMouseUp={handleSelectionEnd}
        style={{ 
          cursor: spatialTool ? 'crosshair' : 'default',
          background: 'white',
          border: '1px solid var(--border-color)',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}
      >
        {/* 平面图背景网格 */}
        <defs>
          <pattern id="floor-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e8e8e8" strokeWidth="0.5"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#floor-grid)" />

        {/* 楼层标题 */}
        <text x="20" y="30" fontSize="18" fontWeight="600" fill="var(--text-color)">
          楼层平面图
        </text>

        {/* 热力图层（如果启用） */}
        {showHeatmap && (
          <g opacity="0.4">
            {roomPolygons.map(rp => {
              const room = roomStatusMap.get(rp.roomId);
              if (!room) return null;
              
              const intensity = room.status === 'occupied' ? 1 : room.status === 'upcoming' ? 0.6 : 0.2;
              
              return (
                <circle
                  key={`heatmap-${rp.roomId}`}
                  cx={rp.centroid.x}
                  cy={rp.centroid.y}
                  r="60"
                  fill="#ff4d4f"
                  opacity={intensity * 0.3}
                />
              );
            })}
          </g>
        )}

        {/* 会议室多边形 */}
        {roomPolygons.map(rp => {
          const room = roomStatusMap.get(rp.roomId);
          if (!room) return null;

          const color = getStatusColor(room.status);
          const isHovered = hoveredRoomId === rp.roomId;
          const isSelected = selectedRoom?.id === rp.roomId;

          return (
            <g key={rp.roomId}>
              {/* 多边形主体 */}
              <path
                d={polygonToPath(rp.polygon)}
                fill={color}
                fillOpacity={isHovered ? 0.9 : 0.7}
                stroke={isSelected ? '#1890ff' : 'white'}
                strokeWidth={isSelected ? 4 : 2}
                style={{ 
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  filter: isHovered ? 'brightness(1.1)' : 'none'
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  handlePolygonClick(rp.roomId);
                }}
                onMouseEnter={() => setHoveredRoomId(rp.roomId)}
                onMouseLeave={() => setHoveredRoomId(null)}
              />

              {/* 会议室编号 */}
              <text
                x={rp.centroid.x}
                y={rp.centroid.y - 5}
                textAnchor="middle"
                fill="white"
                fontSize="14"
                fontWeight="600"
                pointerEvents="none"
              >
                {room.number}
              </text>

              {/* 会议室名称 */}
              <text
                x={rp.centroid.x}
                y={rp.centroid.y + 12}
                textAnchor="middle"
                fill="white"
                fontSize="11"
                pointerEvents="none"
              >
                {room.name}
              </text>

              {/* 异常标记 */}
              {room.hasAnomaly && (
                <circle
                  cx={rp.centroid.x + 30}
                  cy={rp.centroid.y - 25}
                  r="8"
                  fill="#ff4d4f"
                  stroke="white"
                  strokeWidth="2"
                />
              )}
            </g>
          );
        })}

        {/* 附近查找圆圈 */}
        {spatialTool === 'nearby' && nearbyCenter && (
          <g>
            <circle
              cx={nearbyCenter.x}
              cy={nearbyCenter.y}
              r={nearbyRadius}
              fill="#1890ff"
              fillOpacity="0.1"
              stroke="#1890ff"
              strokeWidth="2"
              strokeDasharray="5,5"
            />
            <circle
              cx={nearbyCenter.x}
              cy={nearbyCenter.y}
              r="5"
              fill="#1890ff"
            />
          </g>
        )}

        {/* 框选矩形 */}
        {spatialTool === 'selection' && selectionBox && (
          <rect
            x={selectionBox.x}
            y={selectionBox.y}
            width={selectionBox.width}
            height={selectionBox.height}
            fill="#1890ff"
            fillOpacity="0.1"
            stroke="#1890ff"
            strokeWidth="2"
            strokeDasharray="5,5"
          />
        )}

        {/* 测距线段 */}
        {spatialTool === 'measure' && measurePoints.length > 0 && (
          <g>
            {measurePoints.map((point, index) => (
              <g key={index}>
                <circle cx={point.x} cy={point.y} r="4" fill="#ff4d4f" />
                {index > 0 && (
                  <line
                    x1={measurePoints[index - 1].x}
                    y1={measurePoints[index - 1].y}
                    x2={point.x}
                    y2={point.y}
                    stroke="#ff4d4f"
                    strokeWidth="2"
                    strokeDasharray="5,5"
                  />
                )}
              </g>
            ))}
          </g>
        )}
      </svg>

      {/* 测距结果显示 */}
      {spatialTool === 'measure' && measurePoints.length > 1 && (
        <div style={{
          position: 'absolute',
          top: 16,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(0, 0, 0, 0.75)',
          color: 'white',
          padding: '8px 16px',
          borderRadius: 6,
          fontSize: 13,
        }}>
          📏 距离: {calculateDistance()} 像素
        </div>
      )}

      {/* 工具提示 */}
      {spatialTool && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            position: 'absolute',
            bottom: 16,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(0, 0, 0, 0.75)',
            color: 'white',
            padding: '8px 16px',
            borderRadius: 6,
            fontSize: 13,
          }}
        >
          {spatialTool === 'nearby' && '💡 点击地图设置查找中心'}
          {spatialTool === 'selection' && '💡 拖动鼠标框选区域'}
          {spatialTool === 'measure' && '💡 点击地图添加测量点'}
        </motion.div>
      )}
    </div>
  );
};
