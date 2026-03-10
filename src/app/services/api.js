import dayjs from 'dayjs';
import { ROLES } from '../common/roles';
import { ROLE_PERMISSIONS } from '../common/permissions';

// 模拟API延迟
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

// ==================== 多租户数据结构 ====================

// 模拟企业数据库
const MOCK_TENANTS = {
  'TECH001': {
    id: 'tenant-1',
    name: '科技创新有限公司',
    code: 'TECH001',
    industry: '科技',
    createdAt: '2024-01-01',
  },
  'SALES001': {
    id: 'tenant-2',
    name: '销售精英集团',
    code: 'SALES001',
    industry: '销售',
    createdAt: '2024-02-01',
  },
  'PLATFORM': {
    id: 'platform-tenant',
    name: '平台管理中心',
    code: 'PLATFORM',
    industry: '平台',
    createdAt: '2023-01-01',
  },
};

// 模拟用户数据库（多租户）
const MOCK_USERS = {
  'super_admin': {
    id: 'user-1',
    username: 'super_admin',
    password: '123456',
    name: '张三',
    avatar: null,
    email: 'superadmin@platform.com',
    // 用户可以在多个企业拥有不同角色
    tenants: [
      { tenantId: 'platform-tenant', tenantCode: 'PLATFORM', role: ROLES.SUPER_ADMIN },
      { tenantId: 'tenant-1', tenantCode: 'TECH001', role: ROLES.ADMIN },
    ],
  },
  'admin': {
    id: 'user-2',
    username: 'admin',
    password: '123456',
    name: '李四',
    avatar: null,
    email: 'admin@tech001.com',
    tenants: [
      { tenantId: 'tenant-1', tenantCode: 'TECH001', role: ROLES.ADMIN },
      { tenantId: 'tenant-2', tenantCode: 'SALES001', role: ROLES.EMPLOYEE },
    ],
  },
  'employee': {
    id: 'user-3',
    username: 'employee',
    password: '123456',
    name: '王五',
    avatar: null,
    email: 'employee@tech001.com',
    tenants: [
      { tenantId: 'tenant-1', tenantCode: 'TECH001', role: ROLES.EMPLOYEE },
    ],
  },
};

// 生成菜单（基于角色）
const getMenusByRole = (role) => {
  const allMenus = [
    { key: 'dashboard', title: '仪表盘', path: '/dashboard', icon: 'DashboardOutlined' },
    { key: 'meeting-rooms', title: '会议室管理', path: '/meeting-rooms', icon: 'HomeOutlined' },
    { key: 'bookings', title: '预订管理', path: '/bookings', icon: 'CalendarOutlined' },
    { key: 'members', title: '成员管理', path: '/members', icon: 'TeamOutlined' },
    { key: 'billing', title: '账单管理', path: '/billing', icon: 'DollarOutlined' },
  ];

  if (role === ROLES.SUPER_ADMIN) {
    return [
      ...allMenus,
      { key: 'roles', title: '角色管理', path: '/roles', icon: 'SafetyOutlined' },
      { key: 'enterprises', title: '企业管理', path: '/enterprises', icon: 'ShopOutlined' },
    ];
  }

  if (role === ROLES.ADMIN) {
    return [
      ...allMenus,
      { key: 'roles', title: '角色管理', path: '/roles', icon: 'SafetyOutlined' },
    ];
  }

  if (role === ROLES.EMPLOYEE) {
    return allMenus.filter(menu => ['dashboard', 'meeting-rooms', 'bookings'].includes(menu.key));
  }

  return allMenus;
};

// ==================== 认证相关API ====================

// 登录API（多租户）
export const login = async (tenantCode, username, password, remember) => {
  await delay(800);

  // 验证企业是否存在
  const tenant = MOCK_TENANTS[tenantCode];
  if (!tenant) {
    throw new Error('企业标识不存在，请检查后重试');
  }

  // 验证用户
  const user = MOCK_USERS[username];
  if (!user || user.password !== password) {
    throw new Error('用户名或密码错误');
  }

  // 验证用户是否属于该企业
  const userTenant = user.tenants.find(t => t.tenantCode === tenantCode);
  if (!userTenant) {
    throw new Error('您没有该企业的访问权限');
  }

  // 获取用户在该企业的角色和权限
  const role = userTenant.role;
  const permissions = ROLE_PERMISSIONS[role];
  const menus = getMenusByRole(role);

  const token = `mock-token-${Date.now()}`;

  // 构建当前企业信息
  const currentTenant = {
    id: tenant.id,
    name: tenant.name,
    code: tenant.code,
    role: role,
    permissions: permissions,
  };

  // 构建用户可访问的企业列表
  const availableTenants = user.tenants.map(ut => {
    const t = Object.values(MOCK_TENANTS).find(tenant => tenant.id === ut.tenantId);
    return {
      id: t.id,
      name: t.name,
      code: t.code,
      role: ut.role,
    };
  });

  return {
    code: 200,
    data: {
      token,
      expiresIn: 7200,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        email: user.email,
      },
      tenant: currentTenant,
      availableTenants,
      permissions,
      menus,
    },
    message: '登录成功',
  };
};

// 切换企业API
export const switchTenant = async (tenantId, currentUserId = null) => {
  await delay(500);

  // 从localStorage获取当前用户信息（模拟从token解析）
  let currentUser = null;
  
  if (currentUserId) {
    // 如果提供了用户ID，直接查找
    currentUser = Object.values(MOCK_USERS).find(u => u.id === currentUserId);
  } else {
    // 否则从localStorage尝试获取
    try {
      const authStorage = localStorage.getItem('auth-storage');
      if (authStorage) {
        const { state } = JSON.parse(authStorage);
        const userId = state?.user?.id;
        if (userId) {
          currentUser = Object.values(MOCK_USERS).find(u => u.id === userId);
        }
      }
    } catch (error) {
      console.error('Failed to get current user from storage:', error);
    }
  }

  // 如果无法获取用户，抛出错误
  if (!currentUser) {
    throw new Error('无法获取当前用户信息，请重新登录');
  }

  const userTenant = currentUser.tenants.find(t => t.tenantId === tenantId);
  if (!userTenant) {
    throw new Error('您没有该企业的访问权限');
  }

  const tenant = Object.values(MOCK_TENANTS).find(t => t.id === tenantId);
  if (!tenant) {
    throw new Error('企业不存在');
  }

  const role = userTenant.role;
  const permissions = ROLE_PERMISSIONS[role];
  const menus = getMenusByRole(role);

  const currentTenant = {
    id: tenant.id,
    name: tenant.name,
    code: tenant.code,
    role: role,
    permissions: permissions,
  };

  return {
    code: 200,
    data: {
      tenant: currentTenant,
      permissions,
      menus,
    },
    message: '切换成功',
  };
};

// 获取当前用户信息
export const getCurrentUser = async (token) => {
  await delay(300);

  // 模拟从token解析用户
  const username = Object.keys(MOCK_USERS)[0];
  const user = MOCK_USERS[username];
  const permissions = ROLE_PERMISSIONS[user.role];
  const menus = getMenusByRole(user.role);

  return {
    code: 200,
    data: {
      id: user.id,
      name: user.name,
      avatar: user.avatar,
      role: user.role,
      email: user.email,
      permissions,
      menus,
    },
    message: '获取成功',
  };
};

// ==================== 会议室相关API ====================

// 获取会议室列表（按租户隔离）
export const getMeetingRooms = async (tenantId) => {
  await delay(500);

  // 模拟多租户数据隔离
  const allRooms = {
    'tenant-1': [
      {
        id: '1',
        name: '301会议室',
        capacity: 10,
        equipment: ['投影仪', '白板', '视频会议'],
        location: '3楼',
        status: 'available',
        image: null,
      },
      {
        id: '2',
        name: '302会议室',
        capacity: 20,
        equipment: ['投影仪', '音响系统', '视频会议'],
        location: '3楼',
        status: 'available',
        image: null,
      },
      {
        id: '3',
        name: '大会议厅',
        capacity: 50,
        equipment: ['LED屏幕', '音响系统', '同声传译'],
        location: '5楼',
        status: 'occupied',
        image: null,
      },
      {
        id: '4',
        name: '小型洽谈室',
        capacity: 4,
        equipment: ['白板'],
        location: '2楼',
        status: 'available',
        image: null,
      },
    ],
    'tenant-2': [
      {
        id: '5',
        name: '销售会议室A',
        capacity: 15,
        equipment: ['投影仪', '白板'],
        location: '2楼',
        status: 'available',
        image: null,
      },
      {
        id: '6',
        name: '销售会议室B',
        capacity: 8,
        equipment: ['电视', '白板'],
        location: '2楼',
        status: 'available',
        image: null,
      },
    ],
  };

  return {
    code: 200,
    data: allRooms[tenantId] || [],
    message: '获取成功',
  };
};

// 获取预订列表（按租户和用户隔离）
export const getBookings = async (tenantId, userId, role) => {
  await delay(500);

  // 模拟租户数据
  const allBookings = {
    'tenant-1': [
      {
        id: '1',
        roomId: '1',
        roomName: '301会议室',
        userId: 'user-3',
        userName: '王五',
        startTime: dayjs().add(2, 'hour').format('YYYY-MM-DD HH:mm'),
        endTime: dayjs().add(3, 'hour').format('YYYY-MM-DD HH:mm'),
        purpose: '部门周会',
        status: 'pending',
        createdAt: dayjs().subtract(1, 'day').format('YYYY-MM-DD HH:mm'),
      },
      {
        id: '2',
        roomId: '2',
        roomName: '302会议室',
        userId: 'user-3',
        userName: '王五',
        startTime: dayjs().add(1, 'day').format('YYYY-MM-DD HH:mm'),
        endTime: dayjs().add(1, 'day').add(2, 'hour').format('YYYY-MM-DD HH:mm'),
        purpose: '客户演示',
        status: 'approved',
        createdAt: dayjs().subtract(2, 'day').format('YYYY-MM-DD HH:mm'),
      },
      {
        id: '3',
        roomId: '3',
        roomName: '大会议厅',
        userId: 'user-2',
        userName: '李四',
        startTime: dayjs().add(3, 'day').format('YYYY-MM-DD HH:mm'),
        endTime: dayjs().add(3, 'day').add(4, 'hour').format('YYYY-MM-DD HH:mm'),
        purpose: '全员大会',
        status: 'approved',
        createdAt: dayjs().subtract(5, 'day').format('YYYY-MM-DD HH:mm'),
      },
      {
        id: '4',
        roomId: '1',
        roomName: '301会议室',
        userId: 'user-3',
        userName: '王五',
        startTime: dayjs().subtract(1, 'day').format('YYYY-MM-DD HH:mm'),
        endTime: dayjs().subtract(1, 'day').add(1, 'hour').format('YYYY-MM-DD HH:mm'),
        purpose: '技术分享',
        status: 'rejected',
        createdAt: dayjs().subtract(3, 'day').format('YYYY-MM-DD HH:mm'),
      },
    ],
    'tenant-2': [
      {
        id: '5',
        roomId: '5',
        roomName: '销售会议室A',
        userId: 'user-2',
        userName: '李四',
        startTime: dayjs().add(1, 'hour').format('YYYY-MM-DD HH:mm'),
        endTime: dayjs().add(2, 'hour').format('YYYY-MM-DD HH:mm'),
        purpose: '销售培训',
        status: 'approved',
        createdAt: dayjs().subtract(1, 'day').format('YYYY-MM-DD HH:mm'),
      },
    ],
  };

  const tenantBookings = allBookings[tenantId] || [];

  // 员工只能看到自己的预订
  if (role === ROLES.EMPLOYEE) {
    return {
      code: 200,
      data: tenantBookings.filter(b => b.userId === userId),
      message: '获取成功',
    };
  }

  return {
    code: 200,
    data: tenantBookings,
    message: '获取成功',
  };
};

// 获取成员列表（按租户隔离）
export const getMembers = async (tenantId) => {
  await delay(500);

  const allMembers = {
    'tenant-1': [
      {
        id: 'user-1',
        name: '张三',
        email: 'superadmin@platform.com',
        role: ROLES.ADMIN,
        department: '管理层',
        status: 'active',
        createdAt: '2024-01-01',
      },
      {
        id: 'user-2',
        name: '李四',
        email: 'admin@tech001.com',
        role: ROLES.ADMIN,
        department: '行政部',
        status: 'active',
        createdAt: '2024-01-05',
      },
      {
        id: 'user-3',
        name: '王五',
        email: 'employee@tech001.com',
        role: ROLES.EMPLOYEE,
        department: '技术部',
        status: 'active',
        createdAt: '2024-01-10',
      },
      {
        id: 'user-4',
        name: '赵六',
        email: 'zhaoliu@tech001.com',
        role: ROLES.EMPLOYEE,
        department: '市场部',
        status: 'active',
        createdAt: '2024-02-01',
      },
      {
        id: 'user-5',
        name: '钱七',
        email: 'qianqi@tech001.com',
        role: ROLES.EMPLOYEE,
        department: '技术部',
        status: 'inactive',
        createdAt: '2024-02-15',
      },
    ],
    'tenant-2': [
      {
        id: 'user-2',
        name: '李四',
        email: 'admin@sales001.com',
        role: ROLES.EMPLOYEE,
        department: '销售部',
        status: 'active',
        createdAt: '2024-02-01',
      },
      {
        id: 'user-6',
        name: '孙八',
        email: 'sunba@sales001.com',
        role: ROLES.EMPLOYEE,
        department: '销售部',
        status: 'active',
        createdAt: '2024-02-10',
      },
    ],
  };

  return {
    code: 200,
    data: allMembers[tenantId] || [],
    message: '获取成功',
  };
};

// 获取账单列表（按租户隔离）
export const getBillings = async (tenantId) => {
  await delay(500);

  const allBillings = {
    'tenant-1': [
      {
        id: '1',
        type: 'recharge',
        amount: 5000,
        balance: 15000,
        description: '账户充值',
        createdAt: '2026-03-01 10:00',
      },
      {
        id: '2',
        type: 'consumption',
        amount: -200,
        balance: 14800,
        description: '会议室使用费 - 302会议室',
        createdAt: '2026-03-02 14:30',
      },
      {
        id: '3',
        type: 'consumption',
        amount: -500,
        balance: 14300,
        description: '会议室使用费 - 大会议厅',
        createdAt: '2026-03-03 09:00',
      },
      {
        id: '4',
        type: 'recharge',
        amount: 3000,
        balance: 17300,
        description: '账户充值',
        createdAt: '2026-03-04 11:00',
      },
      {
        id: '5',
        type: 'consumption',
        amount: -150,
        balance: 17150,
        description: '会议室使用费 - 301会议室',
        createdAt: '2026-03-04 15:00',
      },
    ],
    'tenant-2': [
      {
        id: '6',
        type: 'recharge',
        amount: 3000,
        balance: 3000,
        description: '账户充值',
        createdAt: '2026-03-01 10:00',
      },
      {
        id: '7',
        type: 'consumption',
        amount: -100,
        balance: 2900,
        description: '会议室使用费 - 销售会议室A',
        createdAt: '2026-03-02 14:30',
      },
    ],
  };

  return {
    code: 200,
    data: allBillings[tenantId] || [],
    message: '获取成功',
  };
};

// 获取仪表盘统计数据（按租户隔离）
export const getDashboardStats = async (tenantId, role) => {
  await delay(500);

  if (role === ROLES.EMPLOYEE) {
    return {
      code: 200,
      data: {
        myBookings: 3,
        pendingBookings: 1,
        todayBookings: 1,
        availableRooms: 8,
      },
      message: '获取成功',
    };
  }

  // 根据不同租户返回不同统计数据
  const statsMap = {
    'tenant-1': {
      totalRooms: 12,
      totalMembers: 45,
      pendingApprovals: 5,
      todayBookings: 8,
      roomUsageRate: 75,
      balance: 17150,
      monthlyConsumption: 5600,
      topRooms: [
        { name: '302会议室', count: 25 },
        { name: '301会议室', count: 20 },
        { name: '大会议厅', count: 15 },
      ],
    },
    'tenant-2': {
      totalRooms: 6,
      totalMembers: 20,
      pendingApprovals: 2,
      todayBookings: 3,
      roomUsageRate: 60,
      balance: 2900,
      monthlyConsumption: 1200,
      topRooms: [
        { name: '销售会议室A', count: 15 },
        { name: '销售会议室B', count: 10 },
      ],
    },
  };

  return {
    code: 200,
    data: statsMap[tenantId] || statsMap['tenant-1'],
    message: '获取成功',
  };
};
