# 智会 SaaS 会议管理系统 - 完整项目汇总文档

> **版本**: v2.0  
> **更新时间**: 2026-03-10  
> **文档用途**: 功能流程图、思维导图绘制参考

---

## 📋 目录

1. [项目概述](#1-项目概述)
2. [技术架构](#2-技术架构)
3. [系统架构设计](#3-系统架构设计)
4. [核心功能模块](#4-核心功能模块)
5. [权限与角色系统](#5-权限与角色系统)
6. [多租户系统](#6-多租户系统)
7. [主题系统](#7-主题系统)
8. [路由系统](#8-路由系统)
9. [状态管理](#9-状态管理)
10. [数据流转](#10-数据流转)
11. [页面详细说明](#11-页面详细说明)
12. [组件库](#12-组件库)
13. [业务流程](#13-业务流程)
14. [API接口](#14-api接口)
15. [文件结构](#15-文件结构)

---

## 1. 项目概述

### 1.1 项目定位
**智会（ZhiHui）** 是一个企业级 SaaS 会议管理系统，为企业提供完整的会议室预订、管理、分析解决方案。

### 1.2 核心目标
- ✅ **多租户隔离**: 支持多企业独立数据、品牌、权限
- ✅ **智能预订**: 会议室与时间联动检查、实时冲突检测
- ✅ **数据分析**: 实时统计、预测分析、数据大屏
- ✅ **GIS地理**: 零配置 ECharts GIS 系统，支持城市/楼栋/楼层三级视图
- ✅ **响应式设计**: 12列栅格系统，适配桌面端和移动端
- ✅ **主题可定制**: Theme Playground 实时调试设计令牌

### 1.3 业务场景
- 企业会议室资源管理
- 员工会议预订与审批
- 实时占用情况监控
- 会议数据统计与分析
- 跨地域多办公地点管理
- 企业成员与权限管理

---

## 2. 技术架构

### 2.1 核心技术栈

#### 前端框架
- **React 18.3.1**: 核心UI框架
- **React Router 7.13.0**: 路由管理（使用 `react-router` 包）
- **Vite 6.3.5**: 构建工具

#### UI框架
- **Ant Design 6.3.1**: 主UI组件库
- **Tailwind CSS 4.1.12**: 原子化CSS框架
- **Radix UI**: 无头组件库（用于shadcn/ui）
- **Material-UI 7.3.5**: 部分高级组件

#### 状态管理
- **Zustand 5.0.11**: 轻量级状态管理
  - `authStore`: 认证、用户、租户、权限状态
  - 持久化存储（localStorage）

#### 数据可视化
- **Recharts 2.15.2**: 图表库
- **ECharts**: GIS地理信息系统（通过CDN引入）

#### 工具库
- **Day.js 1.11.19**: 日期处理
- **Lodash**: 工具函数（部分场景）
- **Motion 12.23.24**: 动画库（Framer Motion 演进版）
- **React DnD 16.0.1**: 拖拽交互
- **React Window 1.8.10**: 虚拟滚动优化

### 2.2 项目配置

#### 包管理
```json
{
  "packageManager": "pnpm",
  "type": "module"
}
```

#### 依赖管理策略
- Peer Dependencies: React 18.3.1
- 版本锁定: `react-hook-form@7.55.0`
- Override: `vite@6.3.5`

---

## 3. 系统架构设计

### 3.1 整体架构

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser Layer                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Desktop    │  │    Tablet    │  │    Mobile    │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    Application Layer (React)                │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                  App.tsx (Entry)                     │  │
│  │   ┌──────────────────────────────────────────┐      │  │
│  │   │  TenantAwareThemeProvider (多租户主题)   │      │  │
│  │   │   ┌──────────────────────────────────┐  │      │  │
│  │   │   │      BrowserRouter (路由)        │  │      │  │
│  │   │   │  ┌────────────┐  ┌────────────┐ │  │      │  │
│  │   │   │  │ AuthGuard  │  │  Layout    │ │  │      │  │
│  │   │   │  └────────────┘  └────────────┘ │  │      │  │
│  │   │   └──────────────────────────────────┘  │      │  │
│  │   └──────────────────────────────────────────┘      │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                      State Layer (Zustand)                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │  authStore  │  │   Custom    │  │   Cache     │        │
│  │  (认证状态) │  │   Hooks     │  │   Layer     │        │
│  └─────────────┘  └─────────────┘  └─────────────┘        │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                     Service Layer (API)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  Mock API    │  │  WebSocket   │  │  Real API    │     │
│  │  (开发环境)  │  │  (实时数据)  │  │  (生产环境)  │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                       Data Layer                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Tenants    │  │    Users     │  │   Bookings   │     │
│  │   Rooms      │  │    Roles     │  │   Analytics  │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 分层说明

#### Layer 1: Browser Layer
- 响应式适配：Desktop (1920px+), Tablet (768-1919px), Mobile (<768px)
- 12列栅格系统
- 视口断点: xs, sm, md, lg, xl, 2xl

#### Layer 2: Application Layer
- **App.tsx**: 应用入口，路由配置
- **TenantAwareThemeProvider**: 多租户主题上下文
- **AuthGuard**: 认证守卫，路由拦截
- **Layout**: 主布局（侧边栏、头部、内容区）

#### Layer 3: State Layer
- **authStore**: 全局状态管理
  - 认证信息 (token, user)
  - 当前租户 (currentTenant)
  - 权限列表 (permissions)
  - 菜单数据 (menus)
- **Custom Hooks**:
  - `useMeetingLayout`: 会议布局钩子
  - `useQueryCache`: 查询缓存
  - `useRoomStatus`: 房间状态管理

#### Layer 4: Service Layer
- **Mock API**: 模拟后端接口（当前使用）
- **WebSocket**: 实时数据推送（占用看板）
- **Real API**: 生产环境真实接口（预留）

#### Layer 5: Data Layer
- 租户数据：企业信息、配置
- 用户数据：成员、角色、权限
- 业务数据：会议室、预订、账单
- 分析数据：统计、预测

---

## 4. 核心功能模块

### 4.1 功能模块总览

```
智会系统
├── 认证模块 (Authentication)
│   ├── 登录
│   ├── 租户选择
│   └── 权限验证
├── 仪表盘模块 (Dashboard)
│   ├── 数据概览
│   ├── 数据大屏
│   ├── 数据枢纽
│   └── 组件展示
├── 会议室管理 (Meeting Room)
│   ├── 会议室列表
│   ├── 会议室CRUD
│   ├── 状态管理（6种状态）
│   └── 设备管理
├── 预订管理 (Booking)
│   ├── 预订列表（V2增强版）
│   ├── 创建预订（分步表单）
│   ├── 编辑预订
│   ├── 预订详情
│   ├── 预订日历
│   ├── 高级筛选
│   ├── 批量取消
│   └── 冲突检测
├── 实时占用看板 (Live Occupancy)
│   ├── 实时状态监控
│   ├── WebSocket推送
│   ├── 地图视图
│   ├── 列表视图
│   ├── 快速预订
│   ├── 异常检测
│   └── 统计汇总
├── GIS地理信息 (GIS)
│   ├── 城市级地图
│   ├── 楼栋级地图
│   ├── 楼层级地图
│   ├── 空间查询工具
│   ├── 房间多边形卡片
│   └── GIS统计面板
├── 数据分析 (Analytics)
│   ├── 分析概览
│   ├── 预测分析
│   └── 实时分析
├── 成员管理 (Member)
│   ├── 成员列表
│   ├── 成员CRUD
│   ├── 批量操作
│   ├── 角色分配
│   ├── 导入导出
│   └── 状态管理
├── 角色管理 (Role)
│   ├── 角色列表
│   ├── 系统角色（不可删除）
│   ├── 自定义角色
│   ├── 权限配置
│   └── 权限树组件
└── 主题系统 (Theme)
    ├── Theme Playground
    ├── 设计令牌调试
    ├── 亮暗色切换
    └── 多租户品牌色
```

### 4.2 各模块详细功能

#### 4.2.1 认证模块 (Authentication Module)

**功能清单**:
1. **登录页面** (`/login`)
   - 租户代码输入（TECH001, SALES001, PLATFORM）
   - 用户名/密码登录
   - 记住我功能（7天免登录）
   - 测试账号快捷登录
   - 表单验证
   - 错误提示

2. **租户选择页** (`/tenant-select`)
   - 显示用户可访问的所有企业
   - 企业卡片展示（名称、行业、角色）
   - 快速切换企业
   - 权限自动更新

3. **权限验证**
   - `TenantPrivateRoute`: 路由级权限守卫
   - `hasPermission`: 权限检查工具函数
   - 无权限自动跳转403页面

**业务流程**:
```
用户访问 → 检查认证状态 → 未登录跳转/login
         → 已登录检查租户 → 无租户跳转/tenant-select
         → 有租户加载权限 → 验证页面权限 → 允许访问/403禁止
```

**测试账号**:
| 用户名 | 密码 | 角色 | 可访问企业 |
|--------|------|------|-----------|
| super_admin | 123456 | 超级管理员 | 平台管理中心、科技创新有限公司 |
| admin | 123456 | 企业管理员 | 科技创新有限公司、销售精英集团（员工） |
| employee | 123456 | 普通员工 | 科技创新有限公司 |

---

#### 4.2.2 仪表盘模块 (Dashboard Module)

**1. 数据概览页** (`/dashboard`)
- **KPI指标卡片**:
  - 今日会议数
  - 本周会议数
  - 会议室总数
  - 活跃用户数
  - 平均利用率
  - 待处理预订

- **可视化图表**:
  - 会议时长趋势图（折线图，7天数据）
  - 会议室利用率（柱状图，Top 10）
  - 部门会议统计（饼图）
  - Top会议室排行（排行榜）

- **时间范围筛选**:
  - 今日、本周、本月、自定义

- **业务模式切换**:
  - 高管模式：宽松布局，重点指标
  - 运营模式：紧凑布局，详细数据

**2. 数据大屏** (`/data-screen`)
- 独立全屏布局
- 实时数据刷新
- 大屏展示模式
- 深色主题优化

**3. 数据枢纽** (`/data-hub`)
- 12列响应式布局示例
- 数据中台展示
- 多维度数据聚合

**4. 组件展示** (`/component-showcase`)
- UI组件库展示
- 交互演示
- 开发调试工具

**数据流**:
```
用户选择时间范围 → 调用 getDashboardStats(tenantId, role)
                 → 返回聚合数据 → 渲染KPI卡片
                 → 渲染图表组件 → ECharts/Recharts可视化
```

---

#### 4.2.3 会议室管理 (Meeting Room Module)

**功能清单** (`/meeting-rooms`):

1. **会议室列表**
   - 表格展示：名称、容量、楼层、设备、状态
   - 搜索：名称、楼层
   - 筛选：容量、楼层、设备
   - 排序：容量、楼层
   - 分页：10/20/50条每页

2. **会议室CRUD**
   - 创建会议室：
     - 名称、容量、楼层、位置
     - 设备配置（投影仪、白板、电话、视频会议）
     - 状态设置
   - 编辑会议室
   - 删除会议室（二次确认）
   - 批量删除

3. **会议室状态管理**（6种状态）
   - ✅ **可用** (available): 绿色，正常可预订
   - 🔴 **占用** (occupied): 红色，当前使用中
   - 🟡 **维护中** (maintenance): 黄色，暂停使用
   - ⚠️ **故障** (malfunction): 橙色，设备故障
   - 🔵 **预订中** (reserved): 蓝色，已预订未开始
   - ⚫ **禁用** (disabled): 灰色，长期关闭

4. **设备管理**
   - 投影仪
   - 白板
   - 电话会议
   - 视频会议
   - 自定义设备

**权限控制**:
- `MEETING_ROOM_VIEW`: 查看会议室
- `MEETING_ROOM_CREATE`: 创建会议室
- `MEETING_ROOM_EDIT`: 编辑会议室
- `MEETING_ROOM_DELETE`: 删除会议室

**数据结构**:
```javascript
{
  id: "room-1",
  name: "301会议室",
  capacity: 10,
  floor: "3F",
  location: "东区-3楼",
  equipment: ["projector", "whiteboard", "phone", "video"],
  status: "available", // 6种状态
  tenantId: "tenant-1",
  building: "总部大厦",
  coordinates: { lat: 39.9042, lng: 116.4074 },
  polygon: [[x1,y1], [x2,y2], ...], // GIS多边形坐标
  createdAt: "2024-01-15",
  updatedAt: "2024-02-20"
}
```

---

#### 4.2.4 预订管理 (Booking Module)

**核心功能**:

**1. 预订列表V2** (`/booking-list`)
- **高级筛选器** (`AdvancedBookingFilter`):
  - 时间范围选择（日期范围）
  - 会议室筛选（多选）
  - 预订人筛选（自动完成）
  - 状态筛选（pending/approved/rejected/cancelled）
  - 组织架构筛选（级联选择器）
  - 会议室与时间联动检查

- **表格功能**:
  - 列展示：会议主题、会议室、时间、预订人、状态
  - 状态标签颜色区分
  - 快速操作：查看详情、编辑、取消
  - 排序：时间、会议室
  - 分页：支持跳页

- **批量操作**:
  - 批量取消预订
  - 批量导出
  - 选择提示

**2. 创建预订** (`/booking-create`)
- **分步表单** (`StepBookingForm`):
  - **Step 1: 基本信息**
    - 会议主题（必填，50字符限制）
    - 会议描述（可选，200字符）
    - 会议类型（内部会议、客户会议、培训、其他）
    
  - **Step 2: 时间与会议室**
    - 日期选择（DatePicker）
    - 开始时间（TimePicker）
    - 结束时间（TimePicker，自动验证）
    - 会议室选择（下拉框）
    - **实时冲突检测**（选择后立即校验）
    - 冲突提示（显示已有预订）
    
  - **Step 3: 参与人**
    - 参与人选择（多选，自动完成）
    - 组织架构级联选择器
    - 部门层级：公司 → 部门 → 小组 → 成员
    - 最低人数提示
    
  - **Step 4: 确认信息**
    - 预订信息汇总
    - 最终确认
    - 提交后跳转详情页

- **表单验证**:
  - 必填项校验
  - 时间逻辑校验（结束时间 > 开始时间）
  - 冲突校验（实时）
  - 容量校验（参与人 ≤ 会议室容量）

**3. 编辑预订** (`/booking-edit/:id`)
- 加载已有预订数据
- 复用创建表单组件
- 状态限制：只能编辑 pending/approved 状态

**4. 预订详情** (`/booking-detail/:id`)
- 详情展示：
  - 会议基本信息
  - 时间信息
  - 会议室信息
  - 参与人列表
  - 状态流转记录
- 操作按钮：
  - 编辑（权限控制）
  - 取消（二次确认）
  - 返回列表

**5. 预订日历** (`/booking-calendar`)
- 月视图/周视图/日视图
- 预订拖拽调整
- 点击日期快速创建

**权限控制**:
- `BOOKING_VIEW`: 查看预订（根据角色决定范围）
- `BOOKING_VIEW_ALL`: 查看所有预订（管理员）
- `BOOKING_VIEW_OWN`: 查看自己的预订（员工）
- `BOOKING_CREATE`: 创建预订
- `BOOKING_CANCEL`: 取消预订
- `BOOKING_APPROVE`: 审批预订（管理员）
- `BOOKING_EDIT`: 编辑预订
- `BOOKING_MANAGE`: 预订管理（批量操作）

**数据结构**:
```javascript
{
  id: "booking-1",
  title: "季度规划会议",
  description: "讨论Q2季度目标",
  roomId: "room-1",
  roomName: "301会议室",
  startTime: "2026-03-15 09:00",
  endTime: "2026-03-15 11:00",
  organizerId: "user-1",
  organizerName: "张三",
  participants: ["user-1", "user-2", "user-3"],
  status: "approved", // pending/approved/rejected/cancelled
  tenantId: "tenant-1",
  type: "internal", // internal/client/training/other
  department: "技术部",
  createdAt: "2026-03-10 14:30",
  updatedAt: "2026-03-10 15:00"
}
```

**业务流程**:
```
用户发起预订 → 填写基本信息 → 选择时间和会议室
            → 实时冲突检测 → 有冲突提示/无冲突继续
            → 选择参与人 → 确认信息 → 提交审批
            → 管理员审批（如需要）→ approved/rejected
            → 通知预订人 → 显示在日历
```

---

#### 4.2.5 实时占用看板 (Live Occupancy Module)

**功能特性** (`/live-occupancy`):

**1. 实时状态监控**
- WebSocket连接，实时推送会议室状态变化
- 每5秒更新一次数据
- 连接状态指示器（已连接/断开）

**2. 统计汇总** (`StatisticsSummary`)
- 总会议室数
- 可用会议室数（绿色）
- 占用会议室数（红色）
- 维护中会议室数（黄色）
- 利用率百分比

**3. 筛选面板** (`FilterPanel`)
- 按楼层筛选（1F-10F）
- 按容量筛选（<5人, 5-10人, 10-20人, >20人）
- 按状态筛选（6种状态）
- 按设备筛选（投影仪、白板等）
- 搜索会议室名称
- 清空筛选按钮

**4. 地图视图** (`MapView`)
- ECharts地图渲染
- 会议室位置标记
- 颜色区分状态
- Tooltip显示详情
- 点击查看完整信息

**5. 列表视图** (`MobileListView`)
- 卡片式展示
- 虚拟滚动优化（React Window）
- 状态徽章
- 当前会议信息
- 快速预订按钮

**6. 异常检测** (`AnomalyList`)
- 超时未归还检测
- 设备故障提醒
- 长时间占用警告
- 自动生成异常列表

**7. 快速预订** (`QuickBookingModal`)
- 从占用看板直接预订
- 选择可用时间段
- 简化预订流程
- 表单自动填充会议室

**8. 移动端适配**
- 响应式布局
- 触摸优化
- 移动地图视图 (`MobileMapView`)
- 手势操作支持

**数据推送流程**:
```
WebSocket连接 → 订阅会议室状态频道
            → 后端检测状态变化 → 推送消息
            → 前端接收 → 更新本地状态 → 重新渲染
```

---

#### 4.2.6 GIS地理信息系统 (GIS Module)

**技术方案**: 纯 ECharts 方案（零配置、完全免费）

**三级视图架构** (`/gis`):

**1. 城市级地图** (`CityMapView`)
- 显示所有办公地点
- 散点图标记楼栋位置
- Tooltip显示楼栋信息
- 点击楼栋进入楼栋级视图
- 支持缩放、平移

**2. 楼栋级地图** (`BuildingMapView`)
- 显示楼栋各楼层分布
- 楼层卡片列表
- 楼层会议室统计
- 点击楼层进入楼层级视图
- 面包屑导航

**3. 楼层级地图** (`FloorMapView`)
- 显示楼层平面图
- 会议室多边形区域
- 颜色区分状态（6种状态）
- 点击多边形显示房间详情
- 实时状态更新

**辅助功能**:

**4. 空间查询工具** (`SpatialQueryTools`)
- 范围选择查询
- 圆形范围搜索
- 多边形范围搜索
- 距离测量
- 路径规划

**5. 房间多边形卡片** (`RoomPolygonCard`)
- 房间详细信息
- 当前状态
- 容量/设备
- 快速预订入口
- 关闭按钮

**6. GIS统计面板** (`GISStatistics`)
- 当前视图统计
- 楼层统计
- 楼栋统计
- 全局统计

**7. GIS筛选面板** (`GISFilterPanel`)
- 楼层筛选
- 楼栋筛选
- 容量范围
- 状态筛选
- 设备筛选

**数据结构**:
```javascript
// 城市级数据
{
  buildings: [
    {
      id: "building-1",
      name: "总部大厦",
      address: "北京市朝阳区xxx路",
      coordinates: { lat: 39.9042, lng: 116.4074 },
      floors: ["1F", "2F", "3F"],
      totalRooms: 30
    }
  ]
}

// 楼栋级数据
{
  buildingId: "building-1",
  floors: [
    {
      floor: "3F",
      rooms: 10,
      availableRooms: 7,
      totalCapacity: 100
    }
  ]
}

// 楼层级数据
{
  buildingId: "building-1",
  floor: "3F",
  rooms: [
    {
      id: "room-1",
      name: "301会议室",
      polygon: [[0,0], [100,0], [100,50], [0,50]], // 多边形坐标
      status: "available",
      capacity: 10,
      equipment: ["projector"]
    }
  ]
}
```

**导航流程**:
```
城市地图 → 点击楼栋标记 → 楼栋地图（显示楼层）
        → 点击楼层卡片 → 楼层地图（显示房间多边形）
        → 点击房间多边形 → 房间详情卡片
        → 面包屑导航返回上级
```

---

#### 4.2.7 数据分析模块 (Analytics Module)

**1. 分析概览** (`/analytics-overview`)
- 综合分析仪表盘
- 多维度数据对比
- 趋势分析图表
- 异常数据标注

**2. 预测分析** (`/analytics-prediction`)
- 会议室需求预测
- 利用率趋势预测
- 容量规划建议
- 机器学习模型（模拟）

**3. 实时分析** (`/analytics-realtime`)
- 实时数据流
- 动态更新图表
- 热力图展示
- 实时告警

**权限**: `ANALYTICS_VIEW`

---

#### 4.2.8 成员管理模块 (Member Module)

**功能清单** (`/members`):

**1. 成员列表**
- 表格展示：姓名、邮箱、角色、部门、状态、创建时间
- 统计卡片：
  - 成员总数
  - 启用成员数
  - 禁用成员数
  - 管理员数量

**2. 搜索与筛选**
- 搜索：姓名、邮箱、部门
- 筛选：
  - 角色（系统角色 + 自定义角色）
  - 状态（启用/禁用）
- 清空筛选

**3. 成员CRUD**
- **创建成员**:
  - 姓名、邮箱、角色、部门
  - 初始密码设置（≥6位）
  - 状态选择
  - 表单验证（邮箱格式）

- **编辑成员**:
  - 修改基本信息
  - 不可修改邮箱（唯一标识）

- **删除成员**:
  - 二次确认
  - 超级管理员不可删除

**4. 角色管理**
- **内联角色选择器**:
  - 下拉框切换角色
  - 分组显示：系统角色 / 自定义角色
  - 角色图标区分
  - 实时保存

- **角色类型**:
  - 系统角色：超级管理员、企业管理员、普通员工
  - 自定义角色：会议室协调员、预订专员、财务专员等

**5. 批量操作**
- 批量分配角色
- 批量启用/禁用
- 批量删除
- 操作确认提示

**6. 导入导出**
- **导出CSV**:
  - 导出当前筛选结果
  - 导出选中成员
  - 导出全部成员
  - 字段：姓名、邮箱、角色、部门、状态、创建时间

- **导入CSV**:
  - 批量导入成员
  - 模板下载
  - 导入校验
  - 错误提示

**7. 状态管理**
- 启用/禁用切换（Switch）
- 状态标签（Tag）
- 批量状态操作

**权限控制**:
- `MEMBER_VIEW`: 查看成员
- `MEMBER_MANAGE`: 管理成员（CRUD、批量操作）

**数据结构**:
```javascript
{
  id: "user-1",
  name: "张三",
  email: "zhangsan@company.com",
  role: "admin", // 系统角色或自定义角色code
  department: "技术部",
  status: "active", // active/inactive
  createdAt: "2024-01-01",
  tenantId: "tenant-1"
}
```

---

#### 4.2.9 角色管理模块 (Role Module)

**功能清单** (`/roles`):

**1. 角色列表**
- 表格展示：
  - 角色名称（图标 + 系统标签）
  - 角色编码（code样式）
  - 描述（支持Tooltip）
  - 权限数量（Badge显示）
  - 用户数量
  - 更新时间

**2. 角色类型**
- **系统角色**（不可删除）:
  - 超级管理员 (super_admin): 拥有所有权限
  - 企业管理员 (admin): 企业级管理权限
  - 普通员工 (employee): 基础使用权限

- **自定义角色**（可CRUD）:
  - 会议室协调员
  - 预订专员
  - 财务专员
  - 其他自定义角色

**3. 创建角色**
- **基本信息Tab**:
  - 角色名称（必填，≤50字符）
  - 角色编码（必填，格式：小写字母+下划线）
  - 角色描述（可选，≤200字符）
  - 创建后编码不可修改

- **权限配置Tab**:
  - 权限树组件 (`PermissionTree`)
  - 分组展示：
    - 仪表盘
    - 会议室管理
    - 预订管理
    - 成员管理
    - 账单管理
    - 角色管理
    - 企业设置
    - 平台管理
  - 搜索权限
  - 全选/反选
  - 已选权限计数

**4. 编辑角色**
- 复用创建表单
- 系统角色不可编辑
- 修改基本信息
- 调整权限配置

**5. 查看角色详情**
- 只读模式
- 显示完整信息：
  - 基本信息
  - 权限列表
  - 创建/更新时间
  - 用户数量
  - 系统角色标识

**6. 删除角色**
- 二次确认机制：
  - 弹窗警告
  - 输入角色名称确认
  - 防止误删除
- 限制条件：
  - 系统角色不可删除
  - 有用户的角色不可删除

**权限控制**:
- `ROLE_VIEW`: 查看角色
- `ROLE_MANAGE`: 管理角色（创建、编辑、删除）

**数据结构**:
```javascript
{
  id: "role-1",
  code: "meeting_coordinator",
  name: "会议室协调员",
  description: "负责会议室的日常管理和协调工作",
  permissions: [
    "booking:view",
    "booking:create",
    "room:view"
  ],
  userCount: 5,
  isSystem: false,
  createdAt: "2024-02-15T10:00:00Z",
  updatedAt: "2024-02-15T10:00:00Z"
}
```

---

#### 4.2.10 主题系统 (Theme Module)

**Theme Playground** (`/theme-playground`):

**功能特性**:
1. **实时设计令牌调试**
   - 主色调（Primary Color）
   - 成功色（Success Color）
   - 警告色（Warning Color）
   - 错误色（Error Color）
   - 信息色（Info Color）
   - 边框圆角（Border Radius）
   - 字体大小（Font Size）

2. **亮暗色主题切换**
   - Light Mode
   - Dark Mode
   - 自动跟随系统

3. **多租户品牌色**
   - 每个租户独立主题配置
   - 品牌色自动应用
   - CSS变量动态注入

4. **组件预览**
   - 按钮组件
   - 卡片组件
   - 表单组件
   - 表格组件
   - 实时预览主题效果

5. **导出配置**
   - 导出JSON配置
   - 一键应用
   - 配置持久化

**技术实现**:
- `TenantAwareThemeProvider`: 主题上下文Provider
- CSS变量动态更新
- Ant Design ConfigProvider
- Tailwind CSS主题扩展

---

## 5. 权限与角色系统

### 5.1 权限体系架构

```
权限系统
├── 权限定义 (PERMISSIONS)
│   ├── 功能权限
│   │   ├── dashboard:view (仪表盘查看)
│   │   ├── meetingRoom:* (会议室增删改查)
│   │   ├── booking:* (预订增删改查)
│   │   ├── member:* (成员管理)
│   │   ├── billing:* (账单管理)
│   │   ├── role:* (角色管理)
│   │   ├── analytics:* (数据分析)
│   │   └── platform:manage (平台管理)
│   └── 数据权限
│       ├── booking:viewAll (查看所有预订)
│       ├── booking:viewOwn (查看自己的预订)
│       └── enterprise:settings (企业设置)
├── 角色定义 (ROLES)
│   ├── 系统角色
│   │   ├── super_admin (超级管理员)
│   │   ├── admin (企业管理员)
│   │   └── employee (普通员工)
│   └── 自定义角色
│       ├── meeting_coordinator (会议室协调员)
│       ├── booking_specialist (预订专员)
│       └── finance_specialist (财务专员)
└── 角色权限映射 (ROLE_PERMISSIONS)
    ├── super_admin → 所有权限
    ├── admin → 企业级权限
    └── employee → 基础权限
```

### 5.2 权限清单

#### 5.2.1 仪表盘权限
| 权限标识 | 权限名称 | 说明 |
|---------|---------|------|
| `dashboard:view` | 查看仪表盘 | 访问仪表盘页面 |

#### 5.2.2 统计分析权限
| 权限标识 | 权限名称 | 说明 |
|---------|---------|------|
| `analytics:view` | 查看分析 | 访问分析页面 |
| `analytics:prediction` | 预测分析 | 访问预测分析 |
| `analytics:realtime` | 实时分析 | 访问实时分析 |

#### 5.2.3 会议室权限
| 权限标识 | 权限名称 | 说明 |
|---------|---------|------|
| `meetingRoom:view` | 查看会议室 | 查看会议室列表 |
| `meetingRoom:create` | 创建会议室 | 新建会议室 |
| `meetingRoom:edit` | 编辑会议室 | 修改会议室信息 |
| `meetingRoom:delete` | 删除会议室 | 删除会议室 |

#### 5.2.4 预订权限
| 权限标识 | 权限名称 | 说明 |
|---------|---------|------|
| `booking:view` | 查看预订 | 通用查看权限 |
| `booking:viewAll` | 查看所有预订 | 管理员权限 |
| `booking:viewOwn` | 查看自己的预订 | 员工权限 |
| `booking:create` | 创建预订 | 发起预订 |
| `booking:cancel` | 取消预订 | 取消预订 |
| `booking:approve` | 审批预订 | 管理员审批 |
| `booking:edit` | 编辑预订 | 修改预订 |
| `booking:manage` | 预订管理 | 批量操作 |

#### 5.2.5 成员权限
| 权限标识 | 权限名称 | 说明 |
|---------|---------|------|
| `member:view` | 查看成员 | 查看成员列表 |
| `member:manage` | 管理成员 | 成员CRUD操作 |

#### 5.2.6 账单权限
| 权限标识 | 权限名称 | 说明 |
|---------|---------|------|
| `billing:view` | 查看账单 | 查看账单列表 |
| `billing:export` | 导出账单 | 导出账单数据 |
| `billing:recharge` | 充值 | 账户充值 |
| `billing:manage` | 账单管理 | 完整账单管理 |

#### 5.2.7 角色权限
| 权限标识 | 权限名称 | 说明 |
|---------|---------|------|
| `role:view` | 查看角色 | 查看角色列表 |
| `role:manage` | 管理角色 | 角色CRUD、权限配置 |

#### 5.2.8 企业与平台权限
| 权限标识 | 权限名称 | 说明 |
|---------|---------|------|
| `enterprise:settings` | 企业设置 | 企业配置管理 |
| `platform:manage` | 平台管理 | 平台级别管理 |
| `room:view` | 查看房间 | 通用房间查看 |
| `room:manage` | 管理房间 | 房间管理 |

### 5.3 角色权限矩阵

| 权限 | 超级管理员 | 企业管理员 | 普通员工 |
|-----|-----------|-----------|---------|
| dashboard:view | ✅ | ✅ | ✅ |
| analytics:view | ✅ | ✅ | ❌ |
| analytics:prediction | ✅ | ✅ | ❌ |
| analytics:realtime | ✅ | ✅ | ❌ |
| meetingRoom:view | ✅ | ✅ | ✅ |
| meetingRoom:create | ✅ | ✅ | ❌ |
| meetingRoom:edit | ✅ | ✅ | ❌ |
| meetingRoom:delete | ✅ | ✅ | ❌ |
| booking:view | ✅ | ✅ | ✅ |
| booking:viewAll | ✅ | ✅ | ❌ |
| booking:viewOwn | ✅ | ❌ | ✅ |
| booking:create | ✅ | ❌ | ✅ |
| booking:cancel | ✅ | ❌ | ✅ |
| booking:approve | ✅ | ✅ | ❌ |
| booking:edit | ✅ | ❌ | ❌ |
| booking:manage | ✅ | ❌ | ❌ |
| member:view | ✅ | ✅ | ❌ |
| member:manage | ✅ | ✅ | ❌ |
| billing:view | ✅ | ✅ | ❌ |
| billing:export | ✅ | ✅ | ❌ |
| billing:recharge | ✅ | ✅ | ❌ |
| billing:manage | ✅ | ✅ | ❌ |
| role:view | ✅ | ✅ | ❌ |
| role:manage | ✅ | ✅ | ❌ |
| enterprise:settings | ✅ | ✅ | ❌ |
| platform:manage | ✅ | ❌ | ❌ |

### 5.4 权限检查流程

```
用户访问页面/功能
  ↓
从 authStore 获取当前权限列表
  ↓
检查所需权限
  ├── 单个权限: hasPermission(permission)
  ├── 全部权限: hasAllPermissions([...])
  └── 任一权限: hasAnyPermission([...])
  ↓
权限验证通过 → 允许访问
  ↓
权限验证失败 → 跳转403页面
```

---

## 6. 多租户系统

### 6.1 多租户架构

```
多租户系统
├── 租户隔离
│   ├── 数据隔离（tenantId）
│   ├── 权限隔离（租户级角色）
│   └── 主题隔离（租户品牌色）
├── 租户管理
│   ├── 租户列表
│   ├── 租户CRUD
│   └── 租户配置
├── 租户切换
│   ├── 租户选择页
│   ├── 权限更新
│   └── 缓存机制
└── 跨租户支持
    ├── 用户多租户关联
    ├── 不同租户不同角色
    └── 租户数据完全隔离
```

### 6.2 租户数据结构

```javascript
// 租户数据
{
  id: "tenant-1",
  name: "科技创新有限公司",
  code: "TECH001", // 企业代码（登录时输入）
  industry: "科技",
  logo: "/logos/tech001.png",
  primaryColor: "#1890ff", // 品牌色
  createdAt: "2024-01-01",
  settings: {
    bookingApprovalRequired: true,
    maxBookingDuration: 480, // 分钟
    advanceBookingDays: 30
  }
}

// 用户租户关联
{
  userId: "user-1",
  tenants: [
    {
      tenantId: "tenant-1",
      tenantCode: "TECH001",
      role: "admin" // 在该租户的角色
    },
    {
      tenantId: "platform-tenant",
      tenantCode: "PLATFORM",
      role: "super_admin"
    }
  ]
}
```

### 6.3 租户切换流程

```
用户点击切换租户
  ↓
显示可访问租户列表（availableTenants）
  ↓
用户选择目标租户
  ↓
检查缓存 (tenantPermissionsCache)
  ├── 有缓存 → 直接切换
  └── 无缓存 → 调用 switchTenant API
  ↓
更新 authStore 状态
  ├── currentTenant
  ├── permissions
  └── menus
  ↓
更新主题配置（品牌色）
  ↓
刷新当前页面数据
  ↓
完成切换
```

### 6.4 租户列表

| 租户代码 | 租户名称 | 行业 | 测试账号 |
|---------|---------|------|---------|
| `TECH001` | 科技创新有限公司 | 科技 | admin, employee |
| `SALES001` | 销售精英集团 | 销售 | admin |
| `PLATFORM` | 平台管理中心 | 平台 | super_admin |

---

## 7. 主题系统

### 7.1 主题架构

```
主题系统
├── 全局主题
│   ├── Ant Design Theme
│   ├── Tailwind CSS Theme
│   └── CSS Variables
├── 租户主题
│   ├── 品牌色 (Primary Color)
│   ├── Logo
│   └── 自定义CSS
├── 亮暗色模式
│   ├── Light Mode
│   ├── Dark Mode
│   └── Auto (跟随系统)
└── Theme Playground
    ├── 实时调试
    ├── 令牌编辑
    └── 导出配置
```

### 7.2 设计令牌

#### 7.2.1 颜色系统
```css
/* 主色调 */
--color-primary: #1890ff;
--color-primary-hover: #40a9ff;
--color-primary-active: #096dd9;

/* 功能色 */
--color-success: #52c41a;
--color-warning: #faad14;
--color-error: #ff4d4f;
--color-info: #1890ff;

/* 中性色 */
--color-text-primary: #000000;
--color-text-secondary: #666666;
--color-text-disabled: #cccccc;
--color-border: #d9d9d9;
--color-background: #ffffff;
```

#### 7.2.2 尺寸系统
```css
/* 间距 */
--spacing-xs: 4px;
--spacing-sm: 8px;
--spacing-md: 16px;
--spacing-lg: 24px;
--spacing-xl: 32px;

/* 边框圆角 */
--border-radius-sm: 2px;
--border-radius-md: 4px;
--border-radius-lg: 8px;

/* 字体大小 */
--font-size-sm: 12px;
--font-size-md: 14px;
--font-size-lg: 16px;
--font-size-xl: 20px;
```

### 7.3 多租户主题实现

```javascript
// TenantAwareThemeProvider
const TenantAwareThemeProvider = ({ tenantId, children }) => {
  const theme = useMemo(() => {
    // 根据 tenantId 加载对应主题配置
    const tenantConfig = getTenantThemeConfig(tenantId);
    
    return {
      token: {
        colorPrimary: tenantConfig.primaryColor,
        borderRadius: tenantConfig.borderRadius,
        // ...其他配置
      }
    };
  }, [tenantId]);

  return (
    <ConfigProvider theme={theme} locale={zhCN}>
      {children}
    </ConfigProvider>
  );
};
```

---

## 8. 路由系统

### 8.1 路由架构

```
路由系统
├── 公开路由
│   └── /login (登录页)
├── 认证路由
│   ├── /tenant-select (租户选择)
│   └── /403 (无权限)
├── 独立布局路由
│   ├── /data-screen (数据大屏)
│   ├── /data-hub (数据枢纽)
│   ├── /theme-playground (主题游乐场)
│   └── /component-showcase (组件展示)
└── 主布局路由
    ├── /dashboard (仪表盘)
    ├── /meeting-rooms (会议室管理)
    ├── /booking-list (预订管理)
    ├── /booking-create (创建预订)
    ├── /booking-edit/:id (编辑预订)
    ├── /booking-detail/:id (预订详情)
    ├── /booking-calendar (预订日历)
    ├── /live-occupancy (实时占用)
    ├── /gis (GIS系统)
    ├── /analytics-overview (分析概览)
    ├── /analytics-prediction (预测分析)
    ├── /analytics-realtime (实时分析)
    ├── /members (成员管理)
    └── /roles (角色管理)
```

### 8.2 路由配置结构

```javascript
{
  path: "/booking-list",
  key: "booking-list",
  title: "预订管理",
  icon: CalendarOutlined,
  component: BookingListPageV2,
  requiredPermissions: [PERMISSIONS.BOOKING_VIEW],
  showInMenu: true,
  standalone: false // 是否独立布局
}
```

### 8.3 路由守卫流程

```
用户访问路由
  ↓
检查 isAuthenticated
  ├── 未认证 → 跳转 /login
  └── 已认证 ↓
检查 currentTenant
  ├── 无租户 → 跳转 /tenant-select
  └── 有租户 ↓
检查 requiredPermissions
  ├── 无权限 → 跳转 /403
  └── 有权限 ↓
渲染页面组件
```

### 8.4 菜单生成

```javascript
// 根据权限动态生成菜单
export const getMenusByPermissions = (permissions) => {
  return routes
    .filter(route => {
      // 只显示需要在菜单中展示的路由
      if (!route.showInMenu) return false;

      // 检查用户是否拥有所需权限
      return route.requiredPermissions.every(perm => 
        permissions.includes(perm)
      );
    })
    .map(route => ({
      key: route.key,
      path: route.path,
      title: route.title,
      icon: route.icon,
    }));
};
```

---

## 9. 状态管理

### 9.1 Zustand Store 架构

```
authStore (Zustand + Persist)
├── 认证状态
│   ├── token (JWT令牌)
│   ├── isAuthenticated (是否已认证)
│   └── user (用户信息)
├── 租户状态
│   ├── currentTenant (当前租户)
│   ├── availableTenants (可访问租户列表)
│   └── tenantPermissionsCache (租户权限缓存)
├── 权限状态
│   ├── permissions (权限列表)
│   └── menus (菜单列表)
└── Actions
    ├── login() (登录)
    ├── logout() (退出)
    ├── switchTenant() (切换租户)
    ├── hasPermission() (检查权限)
    ├── hasAllPermissions() (检查多个权限-全部)
    └── hasAnyPermission() (检查多个权限-任一)
```

### 9.2 状态持久化

```javascript
// 使用 zustand/middleware persist
{
  name: 'auth-storage', // localStorage key
  partialize: (state) => ({
    token: state.token,
    user: state.user,
    currentTenant: state.currentTenant,
    availableTenants: state.availableTenants,
    permissions: state.permissions,
    menus: state.menus,
    isAuthenticated: state.isAuthenticated,
    // 不持久化 tenantPermissionsCache（避免过大）
  }),
}
```

### 9.3 Custom Hooks

#### 9.3.1 useMeetingLayout
```javascript
// 会议布局钩子
export const useMeetingLayout = (mode) => {
  return useMemo(() => {
    if (mode === 'executive') {
      return { cols: 12, gap: 24, cardSize: 'large' };
    }
    return { cols: 12, gap: 16, cardSize: 'default' };
  }, [mode]);
};
```

#### 9.3.2 useQueryCache
```javascript
// 查询缓存钩子
export const useQueryCache = (key, fetcher, options) => {
  // 实现查询缓存逻辑
};
```

#### 9.3.3 useRoomStatus
```javascript
// 房间状态管理钩子
export const useRoomStatus = (roomId) => {
  const [status, setStatus] = useState('available');
  
  useEffect(() => {
    // WebSocket监听状态变化
    const ws = connectWebSocket();
    ws.on(`room:${roomId}:status`, setStatus);
    return () => ws.off(`room:${roomId}:status`, setStatus);
  }, [roomId]);
  
  return status;
};
```

---

## 10. 数据流转

### 10.1 完整数据流

```
UI Component (用户交互)
  ↓
Action / Event Handler
  ↓
Service Layer (API调用)
  ├── Mock API (开发环境)
  └── Real API (生产环境)
  ↓
Response (返回数据)
  ↓
Update Zustand Store (更新状态)
  ↓
Re-render Components (重新渲染)
  ↓
UI Update (界面更新)
```

### 10.2 典型数据流示例

#### 10.2.1 登录流程
```
用户输入账号密码 → 点击登录按钮
  ↓
handleLogin() → 调用 login(tenantCode, username, password)
  ↓
Mock API 验证 → 返回 { token, user, tenant, permissions, menus }
  ↓
authStore.login(data) → 更新状态
  ├── token
  ├── user
  ├── currentTenant
  ├── permissions
  ├── menus
  └── isAuthenticated = true
  ↓
持久化到 localStorage
  ↓
重定向到 /dashboard
  ↓
渲染仪表盘页面
```

#### 10.2.2 创建预订流程
```
用户打开创建预订页面
  ↓
填写分步表单
  ├── Step 1: 会议信息
  ├── Step 2: 时间与会议室
  │   └── onChange → 实时冲突检测
  ├── Step 3: 参与人
  └── Step 4: 确认
  ↓
提交表单 → createBooking(bookingData)
  ↓
Mock API 保存 → 返回 { code: 200, data: booking }
  ↓
显示成功提示
  ↓
跳转到预订详情页 /booking-detail/:id
  ↓
加载预订详情数据
```

#### 10.2.3 实时占用数据流
```
进入实时占用页面
  ↓
建立 WebSocket 连接
  ↓
订阅 room:status:update 频道
  ↓
后端检测到会议室状态变化
  ↓
推送消息 → { roomId, newStatus, timestamp }
  ↓
前端接收消息
  ↓
更新本地状态 (updateRoomStatus)
  ↓
重新渲染地图/列表视图
  ↓
显示最新状态
```

---

## 11. 页面详细说明

### 11.1 页面清单

| 路由 | 页面名称 | 组件文件 | 布局类型 | 权限要求 |
|------|---------|---------|---------|---------|
| `/login` | 登录页 | `LoginPage.jsx` | 独立 | 无 |
| `/tenant-select` | 租户选择 | `TenantSelectPage.jsx` | 独立 | 已认证 |
| `/dashboard` | 仪表盘 | `DashboardPage.jsx` | 主布局 | `dashboard:view` |
| `/data-screen` | 数据大屏 | `DataScreenPage.jsx` | 独立 | `dashboard:view` |
| `/data-hub` | 数据枢纽 | `DataHubPage.jsx` | 独立 | `dashboard:view` |
| `/component-showcase` | 组件展示 | `ComponentShowcasePage.jsx` | 独立 | `dashboard:view` |
| `/theme-playground` | 主题游乐场 | `ThemePlaygroundPage.jsx` | 独立 | `dashboard:view` |
| `/meeting-rooms` | 会议室管理 | `MeetingRoomPage.jsx` | 主布局 | `meetingRoom:view` |
| `/booking-list` | 预订管理 | `BookingListPageV2.jsx` | 主布局 | `booking:view` |
| `/booking-create` | 创建预订 | `BookingCreatePage.jsx` | 主布局 | `booking:create` |
| `/booking-edit/:id` | 编辑预订 | `BookingEditPage.jsx` | 主布局 | `booking:edit` |
| `/booking-detail/:id` | 预订详情 | `BookingDetailPage.jsx` | 主布局 | `booking:view` |
| `/booking-calendar` | 预订日历 | `BookingCalendarPage.jsx` | 主布局 | `booking:view` |
| `/live-occupancy` | 实时占用 | `LiveOccupancyPage.jsx` | 主布局 | `booking:view` |
| `/gis` | GIS系统 | `GISPage.jsx` | 主布局 | `booking:view` |
| `/analytics-overview` | 分析概览 | `AnalyticsOverviewPage.jsx` | 主布局 | `analytics:view` |
| `/analytics-prediction` | 预测分析 | `AnalyticsPredictionPage.jsx` | 主布局 | `analytics:view` |
| `/analytics-realtime` | 实时分析 | `AnalyticsRealtimePage.jsx` | 主布局 | `analytics:view` |
| `/members` | 成员管理 | `MemberPage.jsx` | 主布局 | `member:view` |
| `/roles` | 角色管理 | `RoleManagementPage.jsx` | 主布局 | `role:view` |
| `/403` | 无权限 | `Forbidden403.jsx` | 独立 | 无 |
| `/404` | 未找到 | `NotFound404.jsx` | 独立 | 无 |

### 11.2 页面组件结构

#### 标准页面结构
```jsx
// 标准页面组件结构
export const StandardPage = () => {
  // 1. Hooks
  const { currentTenant, permissions } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);

  // 2. 权限检查
  const canManage = hasPermission(permissions, PERMISSIONS.XXX_MANAGE);

  // 3. 数据加载
  useEffect(() => {
    if (currentTenant?.id) {
      loadData();
    }
  }, [currentTenant?.id]);

  const loadData = async () => {
    setLoading(true);
    try {
      const response = await getDataAPI(currentTenant.id);
      setData(response.data);
    } catch (error) {
      message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  // 4. 事件处理
  const handleAction = async () => {
    // ...
  };

  // 5. 渲染
  return (
    <div className="page-container">
      <Card title="页面标题">
        {/* 工具栏 */}
        <div className="toolbar">
          <Button onClick={handleAction}>操作</Button>
        </div>

        {/* 主内容 */}
        <Table 
          dataSource={data} 
          loading={loading}
          // ...
        />
      </Card>
    </div>
  );
};
```

---

## 12. 组件库

### 12.1 业务组件

#### 12.1.1 会议相关组件

| 组件名称 | 文件路径 | 功能说明 |
|---------|---------|---------|
| `AdvancedBookingFilter` | `/booking/AdvancedBookingFilter.jsx` | 高级预订筛选器 |
| `StepBookingForm` | `/booking/StepBookingForm.jsx` | 分步预订表单 |
| `OrgCascader` | `/booking/OrgCascader.jsx` | 组织架构级联选择器 |
| `BatchCancelModal` | `/booking/BatchCancelModal.jsx` | 批量取消弹窗 |

#### 12.1.2 仪表盘组件

| 组件名称 | 文件路径 | 功能说明 |
|---------|---------|---------|
| `ChartContainer` | `/dashboard/ChartContainer.jsx` | 图表容器 |
| `MeetingDataFilter` | `/dashboard/MeetingDataFilter.jsx` | 数据筛选器 |
| `MeetingMetricCard` | `/dashboard/MeetingMetricCard.jsx` | 指标卡片 |
| `TimeRangeSelector` | `/dashboard/TimeRangeSelector.jsx` | 时间范围选择器 |
| `KPICard` | `/dashboard/components/KPICard.jsx` | KPI卡片 |
| `MeetingDurationTrendChart` | `/dashboard/components/MeetingDurationTrendChart.jsx` | 时长趋势图 |
| `RoomUtilizationChart` | `/dashboard/components/RoomUtilizationChart.jsx` | 利用率图表 |
| `DepartmentMeetingStatsChart` | `/dashboard/components/DepartmentMeetingStatsChart.jsx` | 部门统计图 |
| `TopRoomsRanking` | `/dashboard/components/TopRoomsRanking.jsx` | Top会议室排行 |
| `MetricChartCard` | `/dashboard/components/MetricChartCard.jsx` | 指标图表卡片 |

#### 12.1.3 实时占用组件

| 组件名称 | 文件路径 | 功能说明 |
|---------|---------|---------|
| `FilterPanel` | `/occupancy/components/FilterPanel.jsx` | 筛选面板 |
| `StatisticsSummary` | `/occupancy/components/StatisticsSummary.jsx` | 统计汇总 |
| `MapView` | `/occupancy/components/MapView.jsx` | 地图视图 |
| `MobileMapView` | `/occupancy/components/MobileMapView.jsx` | 移动端地图 |
| `MobileListView` | `/occupancy/components/MobileListView.jsx` | 移动端列表 |
| `RoomStatusMarker` | `/occupancy/components/RoomStatusMarker.jsx` | 房间状态标记 |
| `RoomDetailCard` | `/occupancy/components/RoomDetailCard.jsx` | 房间详情卡片 |
| `QuickBookingModal` | `/occupancy/components/QuickBookingModal.jsx` | 快速预订弹窗 |
| `AnomalyList` | `/occupancy/components/AnomalyList.jsx` | 异常列表 |
| `StatusLegend` | `/occupancy/components/StatusLegend.jsx` | 状态图例 |

#### 12.1.4 GIS组件

| 组件名称 | 文件路径 | 功能说明 |
|---------|---------|---------|
| `CityMapView` | `/gis/components/CityMapView.jsx` | 城市级地图 |
| `BuildingMapView` | `/gis/components/BuildingMapView.jsx` | 楼栋级地图 |
| `FloorMapView` | `/gis/components/FloorMapView.jsx` | 楼层级地图 |
| `GISFilterPanel` | `/gis/components/GISFilterPanel.jsx` | GIS筛选面板 |
| `GISStatistics` | `/gis/components/GISStatistics.jsx` | GIS统计面板 |
| `SpatialQueryTools` | `/gis/components/SpatialQueryTools.jsx` | 空间查询工具 |
| `RoomPolygonCard` | `/gis/components/RoomPolygonCard.jsx` | 房间多边形卡片 |

### 12.2 通用组件

#### 12.2.1 布局组件

| 组件名称 | 文件路径 | 功能说明 |
|---------|---------|---------|
| `Layout` (AppLayout) | `/components/Layout.jsx` | 主应用布局 |
| `MeetingDashboardLayout` | `/components/layout/MeetingDashboardLayout.jsx` | 会议仪表盘布局 |

#### 12.2.2 功能组件

| 组件名称 | 文件路径 | 功能说明 |
|---------|---------|---------|
| `TenantPrivateRoute` | `/components/TenantPrivateRoute.jsx` | 租户私有路由守卫 |
| `PermissionTree` | `/components/PermissionTree.jsx` | 权限树选择器 |
| `DebugPanel` | `/components/DebugPanel.jsx` | 调试面板 |
| `GlobalLoadingOverlay` | `/components/GlobalLoadingOverlay.jsx` | 全局加载遮罩 |
| `ThemePlayground` | `/components/theme/ThemePlayground.jsx` | 主题游乐场 |

### 12.3 shadcn/ui 组件

位于 `/components/ui/` 目录，基于 Radix UI 构建：

| 组件 | 用途 |
|------|------|
| `button.tsx` | 按钮组件 |
| `card.tsx` | 卡片组件 |
| `table.tsx` | 表格组件 |
| `form.tsx` | 表单组件 |
| `input.tsx` | 输入框 |
| `select.tsx` | 选择器 |
| `dialog.tsx` | 对话框 |
| `dropdown-menu.tsx` | 下拉菜单 |
| `tabs.tsx` | 标签页 |
| `calendar.tsx` | 日历组件 |
| `chart.tsx` | 图表组件 |
| `badge.tsx` | 徽章组件 |
| `avatar.tsx` | 头像组件 |
| `tooltip.tsx` | 提示组件 |
| `popover.tsx` | 弹出框 |
| `alert.tsx` | 警告框 |
| `progress.tsx` | 进度条 |
| `skeleton.tsx` | 骨架屏 |
| `switch.tsx` | 开关 |
| `checkbox.tsx` | 复选框 |
| `radio-group.tsx` | 单选按钮组 |
| `slider.tsx` | 滑块 |
| `separator.tsx` | 分隔符 |
| `accordion.tsx` | 手风琴 |
| `breadcrumb.tsx` | 面包屑 |
| `pagination.tsx` | 分页 |
| `scroll-area.tsx` | 滚动区域 |
| `sidebar.tsx` | 侧边栏 |

---

## 13. 业务流程

### 13.1 用户登录流程

```mermaid
graph TD
    A[访问系统] --> B{是否已登录?}
    B -->|是| C{是否选择租户?}
    B -->|否| D[跳转登录页]
    C -->|是| E[进入仪表盘]
    C -->|否| F[跳转租户选择页]
    D --> G[输入租户代码]
    G --> H[输入用户名密码]
    H --> I[点击登录]
    I --> J{验证成功?}
    J -->|是| K[保存token和用户信息]
    J -->|否| L[显示错误提示]
    L --> G
    K --> M{有多个租户?}
    M -->|是| F
    M -->|否| N[自动选择默认租户]
    F --> O[选择租户]
    O --> P[加载租户权限]
    N --> P
    P --> E
```

### 13.2 会议室预订流程

```mermaid
graph TD
    A[点击创建预订] --> B[填写会议信息]
    B --> C[选择日期时间]
    C --> D[选择会议室]
    D --> E{实时冲突检测}
    E -->|有冲突| F[显示冲突提示]
    F --> G{选择其他时间?}
    G -->|是| C
    G -->|否| H[选择其他会议室]
    H --> D
    E -->|无冲突| I[选择参与人]
    I --> J[确认预订信息]
    J --> K[提交审批]
    K --> L{需要审批?}
    L -->|是| M[等待管理员审批]
    L -->|否| N[直接通过]
    M --> O{审批结果}
    O -->|通过| P[预订成功]
    O -->|拒绝| Q[预订失败]
    N --> P
    P --> R[发送通知]
    R --> S[显示在日历]
```

### 13.3 权限验证流程

```mermaid
graph TD
    A[用户访问页面/功能] --> B[获取当前用户权限列表]
    B --> C[获取所需权限]
    C --> D{检查权限}
    D -->|单个权限| E[hasPermission]
    D -->|全部权限| F[hasAllPermissions]
    D -->|任一权限| G[hasAnyPermission]
    E --> H{有权限?}
    F --> H
    G --> H
    H -->|是| I[允许访问]
    H -->|否| J[拒绝访问]
    J --> K[跳转403页面]
    I --> L[渲染页面内容]
```

### 13.4 租户切换流程

```mermaid
graph TD
    A[用户点击切换租户] --> B[显示可访问租户列表]
    B --> C[用户选择目标租户]
    C --> D{检查权限缓存}
    D -->|有缓存| E[直接使用缓存数据]
    D -->|无缓存| F[调用switchTenant API]
    F --> G[获取租户权限和菜单]
    G --> H[更新缓存]
    E --> I[更新authStore状态]
    H --> I
    I --> J[更新currentTenant]
    J --> K[更新permissions]
    K --> L[更新menus]
    L --> M[应用租户主题]
    M --> N[刷新页面数据]
    N --> O[切换完成]
```

### 13.5 实时状态推送流程

```mermaid
graph TD
    A[用户进入实时占用页] --> B[建立WebSocket连接]
    B --> C[订阅room:status频道]
    C --> D[显示当前状态]
    D --> E{等待状态变化}
    E --> F[后端检测到变化]
    F --> G[推送消息到前端]
    G --> H[前端接收消息]
    H --> I[解析消息数据]
    I --> J[更新本地状态]
    J --> K[重新渲染UI]
    K --> E
    L[用户离开页面] --> M[断开WebSocket]
```

---

## 14. API接口

### 14.1 认证接口

#### 14.1.1 登录
```javascript
POST /api/auth/login
Request: {
  tenantCode: "TECH001",
  username: "admin",
  password: "123456",
  remember: true
}
Response: {
  code: 200,
  data: {
    token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    user: {
      id: "user-2",
      username: "admin",
      name: "李四",
      email: "admin@tech001.com"
    },
    tenant: {
      id: "tenant-1",
      name: "科技创新有限公司",
      code: "TECH001",
      role: "admin",
      permissions: [...]
    },
    availableTenants: [...],
    menus: [...]
  }
}
```

#### 14.1.2 切换租户
```javascript
POST /api/auth/switch-tenant
Request: {
  tenantId: "tenant-2",
  userId: "user-2"
}
Response: {
  code: 200,
  data: {
    tenant: {...},
    permissions: [...],
    menus: [...]
  }
}
```

#### 14.1.3 获取当前用户
```javascript
GET /api/auth/current-user
Headers: { Authorization: "Bearer <token>" }
Response: {
  code: 200,
  data: {
    id: "user-2",
    username: "admin",
    name: "李四",
    email: "admin@tech001.com",
    avatar: null,
    currentTenant: {...}
  }
}
```

### 14.2 会议室接口

#### 14.2.1 获取会议室列表
```javascript
GET /api/meeting-rooms?tenantId=tenant-1
Response: {
  code: 200,
  data: [
    {
      id: "room-1",
      name: "301会议室",
      capacity: 10,
      floor: "3F",
      equipment: ["projector", "whiteboard"],
      status: "available",
      tenantId: "tenant-1"
    }
  ]
}
```

#### 14.2.2 创建会议室
```javascript
POST /api/meeting-rooms
Request: {
  name: "401会议室",
  capacity: 20,
  floor: "4F",
  equipment: ["projector", "video"],
  tenantId: "tenant-1"
}
Response: {
  code: 200,
  data: { id: "room-new", ... }
}
```

### 14.3 预订接口

#### 14.3.1 获取预订列表
```javascript
GET /api/bookings?tenantId=tenant-1&userId=user-2&role=admin
Response: {
  code: 200,
  data: [
    {
      id: "booking-1",
      title: "季度规划会议",
      roomId: "room-1",
      startTime: "2026-03-15 09:00",
      endTime: "2026-03-15 11:00",
      status: "approved"
    }
  ]
}
```

#### 14.3.2 创建预订
```javascript
POST /api/bookings
Request: {
  title: "新会议",
  roomId: "room-1",
  startTime: "2026-03-16 14:00",
  endTime: "2026-03-16 16:00",
  participants: ["user-1", "user-2"],
  tenantId: "tenant-1"
}
Response: {
  code: 200,
  data: { id: "booking-new", ... }
}
```

#### 14.3.3 冲突检测
```javascript
POST /api/bookings/check-conflict
Request: {
  roomId: "room-1",
  startTime: "2026-03-16 14:00",
  endTime: "2026-03-16 16:00",
  excludeBookingId: null // 编辑时排除当前预订
}
Response: {
  code: 200,
  data: {
    hasConflict: true,
    conflictBookings: [
      {
        id: "booking-5",
        title: "产品评审会",
        startTime: "2026-03-16 15:00",
        endTime: "2026-03-16 17:00"
      }
    ]
  }
}
```

### 14.4 成员接口

#### 14.4.1 获取成员列表
```javascript
GET /api/members?tenantId=tenant-1
Response: {
  code: 200,
  data: [
    {
      id: "user-1",
      name: "张三",
      email: "zhangsan@company.com",
      role: "admin",
      department: "管理层",
      status: "active",
      createdAt: "2024-01-01"
    }
  ]
}
```

### 14.5 统计分析接口

#### 14.5.1 获取仪表盘统计
```javascript
GET /api/dashboard/stats?tenantId=tenant-1&role=admin
Response: {
  code: 200,
  data: {
    todayMeetings: 15,
    weeklyMeetings: 87,
    totalRooms: 30,
    activeUsers: 45,
    avgUtilization: 68.5,
    pendingBookings: 3,
    trends: {
      meetingDuration: [...], // 7天趋势
      roomUtilization: [...],
      departmentStats: [...]
    }
  }
}
```

### 14.6 WebSocket事件

#### 14.6.1 连接
```javascript
const ws = new WebSocket('ws://localhost:3000/ws');
ws.on('connect', () => {
  // 订阅频道
  ws.emit('subscribe', { channel: 'room:status:update' });
});
```

#### 14.6.2 房间状态更新
```javascript
ws.on('room:status:update', (data) => {
  // data = { roomId, newStatus, timestamp }
  updateRoomStatus(data);
});
```

---

## 15. 文件结构

### 15.1 完整文件树

```
智会SaaS系统
├── package.json                          # 项目配置
├── vite.config.ts                        # Vite配置
├── postcss.config.mjs                    # PostCSS配置
├── README.md                             # 项目说明
├── PROJECT_DETAILED_SUMMARY.md           # 本文档
├── 各种完成报告文档.md                    # 阶段报告
│
├── /src/
│   ├── /app/
│   │   ├── App.tsx                       # 应用入口
│   │   │
│   │   ├── /routes/
│   │   │   └── index.jsx                 # 路由配置
│   │   │
│   │   ├── /common/
│   │   │   ├── permissions.js            # 权限定义
│   │   │   └── roles.js                  # 角色定义
│   │   │
│   │   ├── /store/
│   │   │   └── authStore.js              # Zustand状态管理
│   │   │
│   │   ├── /services/
│   │   │   ├── api.js                    # API服务（Mock）
│   │   │   └── websocket.js              # WebSocket服务
│   │   │
│   │   ├── /utils/
│   │   │   └── auth.js                   # 认证工具函数
│   │   │
│   │   ├── /hooks/
│   │   │   ├── useMeetingLayout.js       # 会议布局Hook
│   │   │   ├── useQueryCache.js          # 查询缓存Hook
│   │   │   └── useRoomStatus.js          # 房间状态Hook
│   │   │
│   │   ├── /context/
│   │   │   └── TenantAwareThemeProvider.jsx # 租户主题Provider
│   │   │
│   │   ├── /components/
│   │   │   ├── Layout.jsx                # 主布局
│   │   │   ├── TenantPrivateRoute.jsx    # 路由守卫
│   │   │   ├── PermissionTree.jsx        # 权限树
│   │   │   ├── DebugPanel.jsx            # 调试面板
│   │   │   ├── GlobalLoadingOverlay.jsx  # 全局加载
│   │   │   │
│   │   │   ├── /booking/
│   │   │   │   ├── AdvancedBookingFilter.jsx
│   │   │   │   ├── AdvancedBookingFilter.css
│   │   │   │   ├── StepBookingForm.jsx
│   │   │   │   ├── StepBookingForm.css
│   │   │   │   ├── OrgCascader.jsx
│   │   │   │   └── BatchCancelModal.jsx
│   │   │   │
│   │   │   ├── /dashboard/
│   │   │   │   ├── ChartContainer.jsx
│   │   │   │   ├── ChartContainer.css
│   │   │   │   ├── MeetingDataFilter.jsx
│   │   │   │   ├── MeetingDataFilter.css
│   │   │   │   ├── MeetingMetricCard.jsx
│   │   │   │   ├── MeetingMetricCard.css
│   │   │   │   ├── TimeRangeSelector.jsx
│   │   │   │   └── TimeRangeSelector.css
│   │   │   │
│   │   │   ├── /layout/
│   │   │   │   ├── MeetingDashboardLayout.jsx
│   │   │   │   └── MeetingDashboardLayout.css
│   │   │   │
│   │   │   ├── /theme/
│   │   │   │   ├── ThemePlayground.jsx
│   │   │   │   └── ThemePlayground.css
│   │   │   │
│   │   │   ├── /ui/                      # shadcn/ui组件
│   │   │   │   ├── accordion.tsx
│   │   │   │   ├── alert-dialog.tsx
│   │   │   │   ├── alert.tsx
│   │   │   │   ├── avatar.tsx
│   │   │   │   ├── badge.tsx
│   │   │   │   ├── button.tsx
│   │   │   │   ├── card.tsx
│   │   │   │   ├── calendar.tsx
│   │   │   │   ├── chart.tsx
│   │   │   │   ├── checkbox.tsx
│   │   │   │   ├── dialog.tsx
│   │   │   │   ├── dropdown-menu.tsx
│   │   │   │   ├── form.tsx
│   │   │   │   ├── input.tsx
│   │   │   │   ├── label.tsx
│   │   │   │   ├── popover.tsx
│   │   │   │   ├── progress.tsx
│   │   │   │   ├── select.tsx
│   │   │   │   ├── separator.tsx
│   │   │   │   ├── sidebar.tsx
│   │   │   │   ├── skeleton.tsx
│   │   │   │   ├── slider.tsx
│   │   │   │   ├── switch.tsx
│   │   │   │   ├── table.tsx
│   │   │   │   ├── tabs.tsx
│   │   │   │   ├── textarea.tsx
│   │   │   │   ├── tooltip.tsx
│   │   │   │   ├── use-mobile.ts
│   │   │   │   └── utils.ts
│   │   │   │
│   │   │   └── /figma/
│   │   │       └── ImageWithFallback.tsx # 图片组件
│   │   │
│   │   ├── /modules/
│   │   │   ├── /auth/
│   │   │   │   └── LoginPage.jsx         # 登录页
│   │   │   │
│   │   │   ├── /tenant/
│   │   │   │   └── TenantSelectPage.jsx  # 租户选择页
│   │   │   │
│   │   │   ├── /error/
│   │   │   │   ├── Forbidden403.jsx      # 403页面
│   │   │   │   └── NotFound404.jsx       # 404页面
│   │   │   │
│   │   │   ├── /dashboard/
│   │   │   │   ├── DashboardPage.jsx     # 仪表盘
│   │   │   │   ├── DataScreenPage.jsx    # 数据大屏
│   │   │   │   ├── DataHubPage.jsx       # 数据枢纽
│   │   │   │   ├── DashboardDataCenter.jsx
│   │   │   │   ├── ComponentShowcasePage.jsx
│   │   │   │   └── /components/
│   │   │   │       ├── KPICard.jsx
│   │   │   │       ├── MeetingDurationTrendChart.jsx
│   │   │   │       ├── RoomUtilizationChart.jsx
│   │   │   │       ├── DepartmentMeetingStatsChart.jsx
│   │   │   │       ├── TopRoomsRanking.jsx
│   │   │   │       └── MetricChartCard.jsx
│   │   │   │
│   │   │   ├── /meetingRoom/
│   │   │   │   └── MeetingRoomPage.jsx   # 会议室管理
│   │   │   │
│   │   │   ├── /booking/
│   │   │   │   ├── BookingPage.jsx       # 预订管理（旧版）
│   │   │   │   ├── BookingListPageV2.jsx # 预订管理V2
│   │   │   │   ├── BookingCreatePage.jsx # 创建预订
│   │   │   │   ├── BookingEditPage.jsx   # 编辑预订
│   │   │   │   ├── BookingDetailPage.jsx # 预订详情
│   │   │   │   ├── BookingCalendarPage.jsx # 预订日历
│   │   │   │   └── /components/
│   │   │   │       └── BatchCancelModal.jsx
│   │   │   │
│   │   │   ├── /occupancy/
│   │   │   │   ├── LiveOccupancyPage.jsx # 实时占用看板
│   │   │   │   └── /components/
│   │   │   │       ├── FilterPanel.jsx
│   │   │   │       ├── StatisticsSummary.jsx
│   │   │   │       ├── MapView.jsx
│   │   │   │       ├── MobileMapView.jsx
│   │   │   │       ├── MobileListView.jsx
│   │   │   │       ├── RoomStatusMarker.jsx
│   │   │   │       ├── RoomDetailCard.jsx
│   │   │   │       ├── QuickBookingModal.jsx
│   │   │   │       ├── AnomalyList.jsx
│   │   │   │       └── StatusLegend.jsx
│   │   │   │
│   │   │   ├── /gis/
│   │   │   │   ├── GISPage.jsx           # GIS地理信息系统
│   │   │   │   ├── /components/
│   │   │   │   │   ├── CityMapView.jsx
│   │   │   │   │   ├── BuildingMapView.jsx
│   │   │   │   │   ├── FloorMapView.jsx
│   │   │   │   │   ├── GISFilterPanel.jsx
│   │   │   │   │   ├── GISStatistics.jsx
│   │   │   │   │   ├── SpatialQueryTools.jsx
│   │   │   │   │   └── RoomPolygonCard.jsx
│   │   │   │   └── /data/
│   │   │   │       └── mockGISData.js
│   │   │   │
│   │   │   ├── /analytics/
│   │   │   │   ├── AnalyticsOverviewPage.jsx  # 分析概览
│   │   │   │   ├── AnalyticsPredictionPage.jsx # 预测分析
│   │   │   │   ├── AnalyticsRealtimePage.jsx   # 实时分析
│   │   │   │   └── AnalyticsRealtimePage.css
│   │   │   │
│   │   │   ├── /member/
│   │   │   │   └── MemberPage.jsx        # 成员管理
│   │   │   │
│   │   │   ├── /role/
│   │   │   │   └── RoleManagementPage.jsx # 角色管理
│   │   │   │
│   │   │   ├── /theme/
│   │   │   │   └── ThemePlaygroundPage.jsx # 主题游乐场
│   │   │   │
│   │   │   ├── /billing/
│   │   │   │   └── BillingPage.jsx       # 账单管理（预留）
│   │   │   │
│   │   │   └── /enterprise/
│   │   │       ├── EnterpriseManagementPage.jsx # 企业管理（预留）
│   │   │       └── EnterpriseSettingsPage.jsx   # 企业设置（预留）
│   │   │
│   │   └── /imports/                      # 需求文档
│   │       ├── zhihui-saas-platform-requireme.md
│   │       ├── meeting-booking-module.md
│   │       ├── live-occupancy-board.md
│   │       ├── meeting-room-gis-requirements.md
│   │       └── ...其他需求文档
│   │
│   └── /styles/
│       ├── index.css                      # 全局样式入口
│       ├── tailwind.css                   # Tailwind基础
│       ├── theme.css                      # 主题变量
│       └── fonts.css                      # 字体导入
│
└── /public/                               # 静态资源
    └── ...
```

### 15.2 关键文件说明

#### 核心配置文件
- `package.json`: 项目依赖配置
- `vite.config.ts`: Vite构建配置
- `postcss.config.mjs`: PostCSS插件配置

#### 应用入口
- `src/app/App.tsx`: React应用入口，路由配置
- `src/app/routes/index.jsx`: 路由表配置

#### 状态管理
- `src/app/store/authStore.js`: Zustand全局状态

#### 服务层
- `src/app/services/api.js`: Mock API服务
- `src/app/services/websocket.js`: WebSocket服务

#### 权限系统
- `src/app/common/permissions.js`: 权限定义
- `src/app/common/roles.js`: 角色定义

#### 样式文件
- `src/styles/index.css`: 全局样式
- `src/styles/theme.css`: 设计令牌
- `src/styles/tailwind.css`: Tailwind基础

---

## 附录：快速参考

### A. 常用命令

```bash
# 安装依赖
pnpm install

# 开发运行
pnpm dev

# 构建生产版本
pnpm build

# 预览构建结果
pnpm preview
```

### B. 测试账号速查

| 账号 | 密码 | 租户代码 | 角色 |
|------|------|---------|------|
| super_admin | 123456 | PLATFORM | 超级管理员 |
| admin | 123456 | TECH001 | 企业管理员 |
| employee | 123456 | TECH001 | 普通员工 |

### C. 权限代码速查

```javascript
// 常用权限
PERMISSIONS.DASHBOARD_VIEW        // 查看仪表盘
PERMISSIONS.BOOKING_VIEW          // 查看预订
PERMISSIONS.BOOKING_CREATE        // 创建预订
PERMISSIONS.MEETING_ROOM_VIEW     // 查看会议室
PERMISSIONS.MEMBER_VIEW           // 查看成员
PERMISSIONS.MEMBER_MANAGE         // 管理成员
PERMISSIONS.ROLE_VIEW             // 查看角色
PERMISSIONS.ROLE_MANAGE           // 管理角色
PERMISSIONS.ANALYTICS_VIEW        // 查看分析
```

### D. 路由路径速查

```javascript
/login                  // 登录
/tenant-select          // 租户选择
/dashboard              // 仪表盘
/meeting-rooms          // 会议室管理
/booking-list           // 预订管理
/booking-create         // 创建预订
/live-occupancy         // 实时占用
/gis                    // GIS系统
/members                // 成员管理
/roles                  // 角色管理
/analytics-overview     // 分析概览
```

### E. 会议室状态速查

| 状态代码 | 中文名称 | 颜色 | 说明 |
|---------|---------|------|------|
| `available` | 可用 | 绿色 | 正常可预订 |
| `occupied` | 占用 | 红色 | 当前使用中 |
| `maintenance` | 维护中 | 黄色 | 暂停使用 |
| `malfunction` | 故障 | 橙色 | 设备故障 |
| `reserved` | 预订中 | 蓝色 | 已预订未开始 |
| `disabled` | 禁用 | 灰色 | 长期关闭 |

### F. 预订状态速查

| 状态代码 | 中文名称 | 颜色 | 说明 |
|---------|---------|------|------|
| `pending` | 待审批 | 黄色 | 等待管理员审批 |
| `approved` | 已通过 | 绿色 | 审批通过 |
| `rejected` | 已拒绝 | 红色 | 审批拒绝 |
| `cancelled` | 已取消 | 灰色 | 用户取消 |

---

## 总结

本文档详细描述了"智会"SaaS会议管理系统的完整架构、功能模块、技术实现、业务流程等所有细节，适用于：

1. **绘制功能流程图**
   - 参考第13节"业务流程"
   - 参考第10节"数据流转"

2. **绘制系统架构图**
   - 参考第3节"系统架构设计"
   - 参考第2节"技术架构"

3. **绘制思维导图**
   - 参考第4节"核心功能模块"
   - 参考第5节"权限与角色系统"
   - 参考第6节"多租户系统"

4. **绘制ER图/数据模型**
   - 参考各模块的"数据结构"部分
   - 参考第14节"API接口"

5. **绘制组件关系图**
   - 参考第12节"组件库"
   - 参考第11节"页面详细说明"

---

**文档维护**: 此文档应随系统迭代持续更新  
**联系方式**: 项目组内部沟通  
**版本历史**: 
- v2.0 (2026-03-10): 完整项目汇总，包含所有模块细节
- v1.0 (2026-03-01): 初始版本

**End of Document**
