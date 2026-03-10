import React, { useState, useMemo } from 'react';
import { Card, Tree, Badge, Button, Space, Radio, Tooltip } from 'antd';
import {
  EnvironmentOutlined,
  AimOutlined,
  BorderOutlined,
  ColumnHeightOutlined,
  FireOutlined,
  LeftOutlined,
} from '@ant-design/icons';
import { motion } from 'motion/react';
import { useRoomStatus } from '../../hooks/useRoomStatus';
import { getFloorTree, getRoomPolygonsByFloor } from './data/mockGISData';
import { CityMapView } from './components/CityMapView';
import { BuildingMapView } from './components/BuildingMapView';
import { FloorMapView } from './components/FloorMapView';
import { GISFilterPanel } from './components/GISFilterPanel';
import { GISStatistics } from './components/GISStatistics';
import { SpatialQueryTools } from './components/SpatialQueryTools';
import { RoomPolygonCard } from './components/RoomPolygonCard';

/**
 * GIS 地理信息系统主页面
 * 三级视图：城市视图 → 园区/楼栋视图 → 楼层视图
 */
export const GISPage = () => {
  const {
    roomStatusMap,
    isConnected,
    loading,
    getFilteredRooms,
    getStatistics,
  } = useRoomStatus();

  // 视图模式：city | building | floor
  const [viewMode, setViewMode] = useState('city');
  const [selectedOfficeId, setSelectedOfficeId] = useState(null);
  const [selectedBuildingId, setSelectedBuildingId] = useState(null);
  const [selectedFloorId, setSelectedFloorId] = useState(null);

  // 筛选条件
  const [filters, setFilters] = useState({
    status: [],
    capacity: [0, 50],
    equipment: [],
    search: '',
  });

  // 空间查询工具状态
  const [spatialTool, setSpatialTool] = useState(null); // 'nearby' | 'selection' | 'measure'
  const [queryResults, setQueryResults] = useState([]);

  // 热力图模式
  const [showHeatmap, setShowHeatmap] = useState(false);

  // 选中的会议室
  const [selectedRoom, setSelectedRoom] = useState(null);

  // 左侧面板是否折叠
  const [leftPanelCollapsed, setLeftPanelCollapsed] = useState(false);

  // 楼层树数据
  const floorTree = useMemo(() => getFloorTree(), []);

  // 获取筛选后的会议室
  const filteredRooms = useMemo(() => {
    return getFilteredRooms(filters);
  }, [filters, getFilteredRooms]);

  // 计算统计数据
  const statistics = useMemo(() => {
    return getStatistics(filteredRooms);
  }, [filteredRooms, getStatistics]);

  // 处理树节点选择
  const handleTreeSelect = (selectedKeys, info) => {
    if (selectedKeys.length === 0) return;

    const node = info.node;
    
    // 判断节点类型
    if (node.floorId) {
      // 楼层节点
      setSelectedFloorId(node.floorId);
      setViewMode('floor');
    } else if (node.key.startsWith('building-')) {
      // 楼栋节点
      setSelectedBuildingId(node.key);
      setViewMode('building');
    } else if (node.key.startsWith('office-')) {
      // 办公地点节点
      setSelectedOfficeId(node.key);
      setViewMode('city');
    }
  };

  // 处理筛选变化
  const handleFilterChange = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  // 处理空间查询工具选择
  const handleToolChange = (tool) => {
    setSpatialTool(spatialTool === tool ? null : tool);
  };

  // 处理会议室点击
  const handleRoomClick = (room) => {
    setSelectedRoom(room);
  };

  // 返回上一级视图
  const handleBackView = () => {
    if (viewMode === 'floor') {
      setViewMode('building');
      setSelectedFloorId(null);
    } else if (viewMode === 'building') {
      setViewMode('city');
      setSelectedBuildingId(null);
    }
  };

  // 渲染当前视图
  const renderMapView = () => {
    if (viewMode === 'city') {
      return (
        <CityMapView
          rooms={filteredRooms}
          onOfficeClick={(officeId) => {
            setSelectedOfficeId(officeId);
            setViewMode('building');
          }}
          showHeatmap={showHeatmap}
        />
      );
    }

    if (viewMode === 'building') {
      return (
        <BuildingMapView
          officeId={selectedOfficeId}
          rooms={filteredRooms}
          onFloorClick={(floorId) => {
            setSelectedFloorId(floorId);
            setViewMode('floor');
          }}
        />
      );
    }

    if (viewMode === 'floor') {
      return (
        <FloorMapView
          floorId={selectedFloorId}
          rooms={filteredRooms}
          roomStatusMap={roomStatusMap}
          selectedRoom={selectedRoom}
          onRoomClick={handleRoomClick}
          spatialTool={spatialTool}
          onQueryResults={setQueryResults}
          showHeatmap={showHeatmap}
        />
      );
    }

    return null;
  };

  return (
    <div style={{ 
      height: '100vh', 
      display: 'flex', 
      flexDirection: 'column',
      overflow: 'hidden',
      background: 'var(--background-color)'
    }}>
      {/* 顶部标题栏 */}
      <div style={{
        padding: '16px 24px',
        borderBottom: '1px solid var(--border-color)',
        background: 'var(--background-color)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>
            🗺️ 会议室地理信息系统
          </h2>
          <p style={{ margin: '4px 0 0 0', fontSize: 13, color: 'var(--text-secondary)' }}>
            多级地图视图 · 空间查询 · 实时状态
          </p>
        </div>

        <Space>
          <Badge 
            status={isConnected ? 'success' : 'error'} 
            text={isConnected ? '实时连接' : '连接断开'}
          />
        </Space>
      </div>

      {/* 主内容区 */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* 左侧面板 */}
        <motion.div
          initial={false}
          animate={{ width: leftPanelCollapsed ? 0 : 320 }}
          style={{
            borderRight: '1px solid var(--border-color)',
            background: 'var(--background-color)',
            overflow: leftPanelCollapsed ? 'hidden' : 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            padding: leftPanelCollapsed ? 0 : 16,
          }}
        >
          {!leftPanelCollapsed && (
            <>
              {/* 楼层树 */}
              <Card title="📍 位置导航" size="small">
                <Tree
                  treeData={floorTree}
                  defaultExpandAll
                  onSelect={handleTreeSelect}
                  selectedKeys={selectedFloorId ? [selectedFloorId] : []}
                  style={{ background: 'transparent' }}
                />
              </Card>

              {/* 筛选面板 */}
              <Card title="🔍 筛选器" size="small">
                <GISFilterPanel
                  filters={filters}
                  onChange={handleFilterChange}
                  rooms={Array.from(roomStatusMap.values())}
                />
              </Card>

              {/* 统计摘要 */}
              <Card title="📊 统计摘要" size="small">
                <GISStatistics 
                  statistics={statistics}
                  viewMode={viewMode}
                />
              </Card>

              {/* 空间查询工具 */}
              <Card title="🛠️ 空间查询" size="small">
                <SpatialQueryTools
                  activeTool={spatialTool}
                  onToolChange={handleToolChange}
                  queryResults={queryResults}
                  disabled={viewMode !== 'floor'}
                />
              </Card>
            </>
          )}
        </motion.div>

        {/* 折叠按钮 */}
        <div
          onClick={() => setLeftPanelCollapsed(!leftPanelCollapsed)}
          style={{
            width: 24,
            background: 'var(--hover-bg)',
            borderRight: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'background 0.3s',
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'var(--active-bg)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'var(--hover-bg)'}
        >
          <LeftOutlined 
            style={{ 
              fontSize: 12,
              transform: leftPanelCollapsed ? 'rotate(180deg)' : 'none',
              transition: 'transform 0.3s'
            }} 
          />
        </div>

        {/* 右侧地图区 */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          {/* 顶部工具栏 */}
          <div style={{
            position: 'absolute',
            top: 16,
            right: 16,
            zIndex: 10,
            display: 'flex',
            gap: 8,
          }}>
            {viewMode !== 'city' && (
              <Button
                icon={<LeftOutlined />}
                onClick={handleBackView}
              >
                返回上一级
              </Button>
            )}

            <Tooltip title="热力图">
              <Button
                icon={<FireOutlined />}
                type={showHeatmap ? 'primary' : 'default'}
                onClick={() => setShowHeatmap(!showHeatmap)}
              />
            </Tooltip>

            <Radio.Group 
              value={viewMode} 
              buttonStyle="solid"
              size="small"
            >
              <Radio.Button value="city">城市</Radio.Button>
              <Radio.Button value="building">楼栋</Radio.Button>
              <Radio.Button value="floor">楼层</Radio.Button>
            </Radio.Group>
          </div>

          {/* 地图视图 */}
          {renderMapView()}

          {/* 会议室详情卡片 */}
          {selectedRoom && viewMode === 'floor' && (
            <RoomPolygonCard
              room={selectedRoom}
              onClose={() => setSelectedRoom(null)}
            />
          )}
        </div>
      </div>
    </div>
  );
};
