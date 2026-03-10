/**
 * GIS 模拟数据
 * 包含城市、园区、楼栋、楼层、会议室多边形等地理信息
 */

/**
 * 城市/办公地点数据
 */
export const offices = [
  {
    id: 'office-1',
    name: '北京总部',
    city: '北京',
    address: '朝阳区国贸CBD',
    coordinates: { lng: 116.404, lat: 39.915 },
    buildings: ['building-1', 'building-2'],
  },
  {
    id: 'office-2',
    name: '上海研发中心',
    city: '上海',
    address: '浦东新区陆家嘴',
    coordinates: { lng: 121.498, lat: 31.245 },
    buildings: ['building-3'],
  },
  {
    id: 'office-3',
    name: '深圳分公司',
    city: '深圳',
    address: '南山区科技园',
    coordinates: { lng: 113.941, lat: 22.541 },
    buildings: ['building-4'],
  },
];

/**
 * 楼栋数据
 */
export const buildings = [
  {
    id: 'building-1',
    name: 'A栋',
    officeId: 'office-1',
    address: '北京朝阳区国贸A座',
    floors: ['floor-1-1', 'floor-1-2', 'floor-1-3', 'floor-1-4'],
    outline: [ // 楼栋轮廓（相对坐标）
      { x: 50, y: 50 },
      { x: 250, y: 50 },
      { x: 250, y: 300 },
      { x: 50, y: 300 },
    ],
  },
  {
    id: 'building-2',
    name: 'B栋',
    officeId: 'office-1',
    address: '北京朝阳区国贸B座',
    floors: ['floor-2-1', 'floor-2-2'],
    outline: [
      { x: 300, y: 50 },
      { x: 500, y: 50 },
      { x: 500, y: 300 },
      { x: 300, y: 300 },
    ],
  },
  {
    id: 'building-3',
    name: '上海研发楼',
    officeId: 'office-2',
    address: '上海浦东新区陆家嘴金融大厦',
    floors: ['floor-3-1', 'floor-3-2', 'floor-3-3'],
    outline: [
      { x: 50, y: 50 },
      { x: 300, y: 50 },
      { x: 300, y: 400 },
      { x: 50, y: 400 },
    ],
  },
  {
    id: 'building-4',
    name: '深圳办公楼',
    officeId: 'office-3',
    address: '深圳南山区科技大厦',
    floors: ['floor-4-1', 'floor-4-2'],
    outline: [
      { x: 50, y: 50 },
      { x: 280, y: 50 },
      { x: 280, y: 350 },
      { x: 50, y: 350 },
    ],
  },
];

/**
 * 楼层数据
 */
export const floors = [
  // 北京 A栋
  { id: 'floor-1-1', buildingId: 'building-1', floor: 1, name: '1楼', hasFloorPlan: true },
  { id: 'floor-1-2', buildingId: 'building-1', floor: 2, name: '2楼', hasFloorPlan: true },
  { id: 'floor-1-3', buildingId: 'building-1', floor: 3, name: '3楼', hasFloorPlan: true },
  { id: 'floor-1-4', buildingId: 'building-1', floor: 4, name: '4楼', hasFloorPlan: true },
  
  // 北京 B栋
  { id: 'floor-2-1', buildingId: 'building-2', floor: 1, name: '1楼', hasFloorPlan: true },
  { id: 'floor-2-2', buildingId: 'building-2', floor: 2, name: '2楼', hasFloorPlan: true },
  
  // 上海研发楼
  { id: 'floor-3-1', buildingId: 'building-3', floor: 1, name: '1楼', hasFloorPlan: true },
  { id: 'floor-3-2', buildingId: 'building-3', floor: 2, name: '2楼', hasFloorPlan: true },
  { id: 'floor-3-3', buildingId: 'building-3', floor: 3, name: '3楼', hasFloorPlan: true },
  
  // 深圳办公楼
  { id: 'floor-4-1', buildingId: 'building-4', floor: 1, name: '1楼', hasFloorPlan: true },
  { id: 'floor-4-2', buildingId: 'building-4', floor: 2, name: '2楼', hasFloorPlan: true },
];

/**
 * 会议室多边形数据（楼层平面图中的多边形区域）
 */
export const roomPolygons = [
  // 1楼-1 (building-1, floor 1)
  {
    roomId: 101,
    floorId: 'floor-1-1',
    polygon: [ // 多边形顶点（SVG坐标）
      { x: 80, y: 80 },
      { x: 200, y: 80 },
      { x: 200, y: 150 },
      { x: 80, y: 150 },
    ],
    centroid: { x: 140, y: 115 }, // 中心点（用于显示标签）
  },
  {
    roomId: 102,
    floorId: 'floor-1-1',
    polygon: [
      { x: 220, y: 80 },
      { x: 340, y: 80 },
      { x: 340, y: 150 },
      { x: 220, y: 150 },
    ],
    centroid: { x: 280, y: 115 },
  },
  {
    roomId: 103,
    floorId: 'floor-1-1',
    polygon: [
      { x: 360, y: 80 },
      { x: 480, y: 80 },
      { x: 480, y: 150 },
      { x: 360, y: 150 },
    ],
    centroid: { x: 420, y: 115 },
  },
  {
    roomId: 104,
    floorId: 'floor-1-1',
    polygon: [
      { x: 80, y: 180 },
      { x: 200, y: 180 },
      { x: 200, y: 250 },
      { x: 80, y: 250 },
    ],
    centroid: { x: 140, y: 215 },
  },

  // 2楼-1 (building-1, floor 2)
  {
    roomId: 201,
    floorId: 'floor-1-2',
    polygon: [
      { x: 80, y: 80 },
      { x: 220, y: 80 },
      { x: 220, y: 180 },
      { x: 80, y: 180 },
    ],
    centroid: { x: 150, y: 130 },
  },
  {
    roomId: 202,
    floorId: 'floor-1-2',
    polygon: [
      { x: 250, y: 80 },
      { x: 390, y: 80 },
      { x: 390, y: 180 },
      { x: 250, y: 180 },
    ],
    centroid: { x: 320, y: 130 },
  },
  {
    roomId: 203,
    floorId: 'floor-1-2',
    polygon: [
      { x: 420, y: 80 },
      { x: 560, y: 80 },
      { x: 560, y: 180 },
      { x: 420, y: 180 },
    ],
    centroid: { x: 490, y: 130 },
  },

  // 3楼-1 (building-1, floor 3)
  {
    roomId: 301,
    floorId: 'floor-1-3',
    polygon: [
      { x: 100, y: 100 },
      { x: 250, y: 100 },
      { x: 250, y: 200 },
      { x: 100, y: 200 },
    ],
    centroid: { x: 175, y: 150 },
  },
  {
    roomId: 302,
    floorId: 'floor-1-3',
    polygon: [
      { x: 280, y: 100 },
      { x: 430, y: 100 },
      { x: 430, y: 200 },
      { x: 280, y: 200 },
    ],
    centroid: { x: 355, y: 150 },
  },
  {
    roomId: 303,
    floorId: 'floor-1-3',
    polygon: [
      { x: 460, y: 100 },
      { x: 610, y: 100 },
      { x: 610, y: 200 },
      { x: 460, y: 200 },
    ],
    centroid: { x: 535, y: 150 },
  },

  // 4楼-1 (building-1, floor 4)
  {
    roomId: 401,
    floorId: 'floor-1-4',
    polygon: [
      { x: 90, y: 90 },
      { x: 240, y: 90 },
      { x: 240, y: 190 },
      { x: 90, y: 190 },
    ],
    centroid: { x: 165, y: 140 },
  },
  {
    roomId: 402,
    floorId: 'floor-1-4',
    polygon: [
      { x: 270, y: 90 },
      { x: 420, y: 90 },
      { x: 420, y: 190 },
      { x: 270, y: 190 },
    ],
    centroid: { x: 345, y: 140 },
  },
  {
    roomId: 403,
    floorId: 'floor-1-4',
    polygon: [
      { x: 450, y: 90 },
      { x: 600, y: 90 },
      { x: 600, y: 190 },
      { x: 450, y: 190 },
    ],
    centroid: { x: 525, y: 140 },
  },
];

/**
 * 获取办公地点的聚合数据（用于城市视图）
 */
export const getOfficesClusters = () => {
  return offices.map(office => {
    const officeBuildingIds = office.buildings;
    const officeBuildings = buildings.filter(b => officeBuildingIds.includes(b.id));
    const totalFloors = officeBuildings.reduce((sum, b) => sum + b.floors.length, 0);
    const totalRooms = roomPolygons.filter(rp => {
      const floor = floors.find(f => f.id === rp.floorId);
      if (!floor) return false;
      const building = buildings.find(b => b.id === floor.buildingId);
      return building && officeBuildingIds.includes(building.id);
    }).length;

    return {
      ...office,
      totalBuildings: officeBuildings.length,
      totalFloors,
      totalRooms,
      // 模拟占用率
      occupancyRate: Math.floor(Math.random() * 60) + 20,
    };
  });
};

/**
 * 根据楼层ID获取该楼层的所有会议室多边形
 */
export const getRoomPolygonsByFloor = (floorId) => {
  return roomPolygons.filter(rp => rp.floorId === floorId);
};

/**
 * 获取楼层树形结构（用于左侧面板）
 */
export const getFloorTree = () => {
  return offices.map(office => ({
    key: office.id,
    title: office.name,
    icon: '🏢',
    children: buildings
      .filter(b => b.officeId === office.id)
      .map(building => ({
        key: building.id,
        title: building.name,
        icon: '🏗️',
        children: floors
          .filter(f => f.buildingId === building.id)
          .map(floor => ({
            key: floor.id,
            title: `${floor.floor}楼`,
            icon: '📍',
            floor: floor.floor,
            floorId: floor.id,
          })),
      })),
  }));
};
