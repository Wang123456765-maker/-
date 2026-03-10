import React from 'react';
import {
  DashboardOutlined,
  HomeOutlined,
  CalendarOutlined,
  TeamOutlined,
  DollarOutlined,
  SafetyOutlined,
  ShopOutlined,
  SettingOutlined,
  BarChartOutlined,
  LineChartOutlined,
  FundProjectionScreenOutlined,
  DotChartOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import { PERMISSIONS } from '../common/permissions';

// 页面组件（懒加载）
import { DashboardPage } from '../modules/dashboard/DashboardPage';
import { DataScreenPage } from '../modules/dashboard/DataScreenPage';
import { ComponentShowcasePage } from '../modules/dashboard/ComponentShowcasePage';
import DataHubPage from '../modules/dashboard/DataHubPage';
import { ThemePlaygroundPage } from '../modules/theme/ThemePlaygroundPage';
import { MeetingRoomPage } from '../modules/meetingRoom/MeetingRoomPage';
import { BookingPage } from '../modules/booking/BookingPage';
import { BookingListPageV2 } from '../modules/booking/BookingListPageV2';
import { BookingCreatePage } from '../modules/booking/BookingCreatePage';
import { BookingEditPage } from '../modules/booking/BookingEditPage';
import { BookingDetailPage } from '../modules/booking/BookingDetailPage';
import { BookingCalendarPage } from '../modules/booking/BookingCalendarPage';
import { LiveOccupancyPage } from '../modules/occupancy/LiveOccupancyPage';
import { GISPage } from '../modules/gis/GISPage';
import { AnalyticsOverviewPage } from '../modules/analytics/AnalyticsOverviewPage';
import { AnalyticsPredictionPage } from '../modules/analytics/AnalyticsPredictionPage';
import { AnalyticsRealtimePage } from '../modules/analytics/AnalyticsRealtimePage';
import { MemberPage } from '../modules/member/MemberPage';
import { RoleManagementPage } from '../modules/role/RoleManagementPage';

/**
 * 路由配置
 * - path: 路由路径
 * - title: 页面标题（用于菜单和面包屑）
 * - icon: 菜单图标
 * - component: 页面组件
 * - requiredPermissions: 访问所需权限（数组）
 * - showInMenu: 是否在菜单中显示
 * - standalone: 是否独立布局（不使用主布局）
 */
export const routes = [
  {
    path: '/dashboard',
    key: 'dashboard',
    title: '仪表盘',
    icon: DashboardOutlined,
    component: DashboardPage,
    requiredPermissions: [PERMISSIONS.DASHBOARD_VIEW],
    showInMenu: true,
  },
  {
    path: '/data-screen',
    key: 'data-screen',
    title: '数据大屏',
    icon: BarChartOutlined,
    component: DataScreenPage,
    requiredPermissions: [PERMISSIONS.DASHBOARD_VIEW],
    showInMenu: true,
    standalone: true, // 独立全屏布局
  },
  {
    path: '/component-showcase',
    key: 'component-showcase',
    title: '组件展示',
    icon: BarChartOutlined,
    component: ComponentShowcasePage,
    requiredPermissions: [PERMISSIONS.DASHBOARD_VIEW],
    showInMenu: true,
    standalone: true, // 独立全屏布局
  },
  {
    path: '/data-hub',
    key: 'data-hub',
    title: '数据枢纽',
    icon: BarChartOutlined,
    component: DataHubPage,
    requiredPermissions: [PERMISSIONS.DASHBOARD_VIEW],
    showInMenu: true,
    standalone: true, // 独立全屏布局
  },
  {
    path: '/theme-playground',
    key: 'theme-playground',
    title: '主题游乐场',
    icon: BarChartOutlined,
    component: ThemePlaygroundPage,
    requiredPermissions: [PERMISSIONS.DASHBOARD_VIEW],
    showInMenu: true,
    standalone: true, // 独立全屏布局
  },
  {
    path: '/meeting-rooms',
    key: 'meeting-rooms',
    title: '会议室管理',
    icon: HomeOutlined,
    component: MeetingRoomPage,
    requiredPermissions: [PERMISSIONS.MEETING_ROOM_VIEW],
    showInMenu: true,
  },
  {
    path: '/bookings',
    key: 'bookings',
    title: '预订管理（旧版）',
    icon: CalendarOutlined,
    component: BookingPage,
    requiredPermissions: [PERMISSIONS.BOOKING_VIEW],
    showInMenu: false, // 隐藏旧版
  },
  {
    path: '/booking-list',
    key: 'booking-list',
    title: '预订管理',
    icon: CalendarOutlined,
    component: BookingListPageV2,
    requiredPermissions: [PERMISSIONS.BOOKING_VIEW],
    showInMenu: true,
  },
  {
    path: '/booking-create',
    key: 'booking-create',
    title: '创建预订',
    icon: CalendarOutlined,
    component: BookingCreatePage,
    requiredPermissions: [PERMISSIONS.BOOKING_CREATE],
    showInMenu: false, // 不在菜单显示，通过按钮进入
  },
  {
    path: '/booking-edit',
    key: 'booking-edit',
    title: '编辑预订',
    icon: CalendarOutlined,
    component: BookingEditPage,
    requiredPermissions: [PERMISSIONS.BOOKING_EDIT],
    showInMenu: false, // 不在菜单显示，通过按钮进入
  },
  {
    path: '/booking-detail',
    key: 'booking-detail',
    title: '预订详情',
    icon: CalendarOutlined,
    component: BookingDetailPage,
    requiredPermissions: [PERMISSIONS.BOOKING_VIEW],
    showInMenu: false, // 不在菜单显示，通过按钮进入
  },
  {
    path: '/booking-calendar',
    key: 'booking-calendar',
    title: '预订日历',
    icon: CalendarOutlined,
    component: BookingCalendarPage,
    requiredPermissions: [PERMISSIONS.BOOKING_VIEW],
    showInMenu: false, // 不在菜单显示，通过按钮进入
  },
  {
    path: '/live-occupancy',
    key: 'live-occupancy',
    title: '实时占用情况',
    icon: EnvironmentOutlined,
    component: LiveOccupancyPage,
    requiredPermissions: [PERMISSIONS.BOOKING_VIEW],
    showInMenu: true,
  },
  {
    path: '/gis',
    key: 'gis',
    title: '地理信息系统',
    icon: EnvironmentOutlined,
    component: GISPage,
    requiredPermissions: [PERMISSIONS.BOOKING_VIEW],
    showInMenu: true,
  },
  {
    path: '/members',
    key: 'members',
    title: '成员管理',
    icon: TeamOutlined,
    component: MemberPage,
    requiredPermissions: [PERMISSIONS.MEMBER_VIEW],
    showInMenu: true,
  },
  {
    path: '/roles',
    key: 'roles',
    title: '角色管理',
    icon: SafetyOutlined,
    component: RoleManagementPage,
    requiredPermissions: [PERMISSIONS.ROLE_VIEW],
    showInMenu: true,
  },
  // 以下页面组件暂未实现，先隐藏
  /*
  {
    path: '/billing',
    key: 'billing',
    title: '账单管理',
    icon: DollarOutlined,
    component: BillingPage,
    requiredPermissions: [PERMISSIONS.BILLING_VIEW],
    showInMenu: true,
  },
  {
    path: '/enterprise-settings',
    key: 'enterprise-settings',
    title: '企业设置',
    icon: SettingOutlined,
    component: EnterpriseSettingsPage,
    requiredPermissions: [PERMISSIONS.ENTERPRISE_SETTINGS],
    showInMenu: true,
  },
  {
    path: '/enterprises',
    key: 'enterprises',
    title: '企业管理',
    icon: ShopOutlined,
    component: EnterpriseManagementPage,
    requiredPermissions: [PERMISSIONS.PLATFORM_MANAGE],
    showInMenu: true,
  },
  */
  {
    path: '/analytics-overview',
    key: 'analytics-overview',
    title: '数据分析概览',
    icon: LineChartOutlined,
    component: AnalyticsOverviewPage,
    requiredPermissions: [PERMISSIONS.ANALYTICS_VIEW],
    showInMenu: true,
  },
  {
    path: '/analytics-prediction',
    key: 'analytics-prediction',
    title: '数据分析预测',
    icon: FundProjectionScreenOutlined,
    component: AnalyticsPredictionPage,
    requiredPermissions: [PERMISSIONS.ANALYTICS_VIEW],
    showInMenu: true,
  },
  {
    path: '/analytics-realtime',
    key: 'analytics-realtime',
    title: '数据分析实时',
    icon: DotChartOutlined,
    component: AnalyticsRealtimePage,
    requiredPermissions: [PERMISSIONS.ANALYTICS_VIEW],
    showInMenu: true,
  },
];

/**
 * 根据用户权限过滤路由生成菜单
 * @param {Array} permissions - 用户权限列表
 * @returns {Array} 可访问的菜单项
 */
export const getMenusByPermissions = (permissions) => {
  if (!permissions || permissions.length === 0) {
    return [];
  }

  return routes
    .filter(route => {
      // 只显示需要在菜单中展示的路由
      if (!route.showInMenu) return false;

      // 检查用户是否拥有所需权限
      return route.requiredPermissions.every(perm => permissions.includes(perm));
    })
    .map(route => ({
      key: route.key,
      path: route.path,
      title: route.title,
      icon: route.icon,
    }));
};

/**
 * 根据路径获取路由配置
 * @param {string} path - 路由路径
 * @returns {Object|null} 路由配置对象
 */
export const getRouteByPath = (path) => {
  return routes.find(route => route.path === path) || null;
};

/**
 * 根据key获取路由配置
 * @param {string} key - 路由key
 * @returns {Object|null} 路由配置对象
 */
export const getRouteByKey = (key) => {
  return routes.find(route => route.key === key) || null;
};