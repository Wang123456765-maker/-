根据您提供的两个工单内容和当前项目状态分析，我为您整理了一份详细的重构需求分析报告，结合多租户SaaS会议管理平台的需求，评估现有代码缺失，并提出具体的重构建议和优先级。

🚀 “智会”SaaS会议管理平台 – 重构需求分析报告
1. 项目需求回顾（两个工单核心要点）
工单#01：会议预订管理后台 - 系统规划与用户权限设计
用户角色：超级管理员（平台级）、企业管理员、普通员工（至少3种）

核心模块：会议室管理、预订管理、成员管理、账单管理

登录权限需求：分角色登录、权限隔离、会话管理；响应时间<2秒，安全传输

RBAC模型：定义权限标识符（如 meetingRoom:view, booking:approve），动态路由

技术选型：Vite + React + JavaScript，Zustand（状态管理），Ant Design（UI库）

目录结构：按功能特性组织（common, modules, routes, services, store, utils等）

工单#03：用户认证与多租户权限体系
多租户：登录需企业标识（tenantCode），支持企业切换，数据隔离，同一用户在不同企业拥有不同角色

API层：需在请求头附加 X-Tenant-Id

状态管理：存储用户、当前企业、角色、权限；支持切换企业

路由守卫：TenantPrivateRoute 检查登录、企业选择、权限

角色权限管理：企业管理员可自定义角色，使用权限树分配权限

安全与测试：多租户状态同步、缓存策略、单元测试、E2E场景、部署安全考量

2. 当前项目状态评估
✅ 已实现功能
基础页面框架：登录、仪表盘、会议室、预订、成员、账单页面已搭建

状态管理：已集成 Zustand，有 authStore 存储 token、用户、权限、菜单

UI组件库：Ant Design 已集成

基础RBAC模型：定义了 roles.js 和 permissions.js，有 hasPermission 工具函数

Mock数据：mockApi.js 提供模拟数据

角色头像差异化：不同角色显示不同头像

⚠️ 核心缺失功能与需要重构的模块
缺失项	需求文档要求	当前状态	严重程度
多租户登录	登录页需企业标识字段；API携带租户ID	登录页无企业标识，authStore无tenant信息	🚨 P0
企业切换	顶部导航提供企业切换下拉菜单；切换后更新权限	完全缺失	🚨 P0
路由系统	使用React Router，动态路由，权限守卫	无路由系统，页面通过switch-case切换	🚨 P0
403页面	无权限访问时跳转403页面	缺失	🚨 P0
角色管理页面	角色CRUD，权限树组件	完全缺失	🚨 P0
企业管理页面	超级管理员创建企业；企业管理员查看设置	缺失	🚨 P0
权限粒度细化	资源所有权检查（如只能取消自己的预订）	目前仅模块级权限，无所有权检查	P1
状态管理增强	需存储当前企业、可用企业列表、切换方法	authStore不完整	🚨 P0
测试策略	单元测试、E2E场景	缺失	P2
3. 重构目标与原则
目标：实现一个符合两个工单要求、支持多租户隔离、具备完整RBAC权限控制、可扩展的SaaS会议管理后台前端。

原则：

渐进式重构，优先保障核心多租户流程和权限控制。

代码模块化，遵循工单#01推荐的目录结构。

确保UI组件可复用，便于Figma AI后续生成和调整。

充分考虑数据安全与租户隔离。

4. 详细重构方案
4.1 多租户架构实现（P0）
登录页改造
组件：LoginPage 增加“企业标识”输入框（支持输入企业码或下拉选择，Mock数据中可预置几个企业）。

表单验证：企业标识、用户名、密码均不能为空。

登录Action：调用 authStore.login({ tenantCode, username, password })。

API层增强
axios拦截器：在请求头中添加 X-Tenant-Id，从 authStore 获取 currentTenant.id。

Mock API：根据请求头中的租户ID返回不同数据，模拟多租户隔离。

状态管理（authStore）扩展
javascript
// 当前 store 结构（需扩展）
{
  token: string | null,
  user: { id, name, avatar, role? }, // role可能在企业级定义
  permissions: string[], // 当前企业下的权限列表
  menus: array,
  isAuthenticated: boolean,
  
  // 新增字段
  currentTenant: { id, name, code, role, permissions } | null,
  availableTenants: array, // 用户可访问的企业列表
  
  // 新增方法
  login: (credentials) => Promise,
  logout: () => void,
  switchTenant: (tenantId) => Promise, // 切换企业，重新获取权限
  setAvailableTenants: (tenants) => void,
}
企业切换组件（Layout顶部导航）
使用Ant Design Dropdown 和 Avatar 展示当前企业名称。

下拉菜单显示 availableTenants 列表，点击调用 switchTenant。

切换时显示加载状态，成功后刷新页面内容（通过路由重新解析或重新获取菜单）。

4.2 路由系统与权限守卫（P0）
安装react-router-dom（已安装）
在 App.jsx 中使用 BrowserRouter、Routes、Route 定义路由。

路由配置文件（src/routes/index.js）
导出公共路由（如登录页、403页）和需要权限保护的路由（嵌套在 TenantPrivateRoute 内）。

根据权限动态生成菜单。

TenantPrivateRoute 组件
逻辑：

检查 isAuthenticated，否则跳转登录页。
检查 currentTenant 是否存在，否则跳转企业选择页（或提示先选择企业）。
检查当前路由所需的权限（通过路由配置的 requiredPermissions 字段），若无权限则跳转403页。
实现思路：

jsx
const TenantPrivateRoute = ({ children, requiredPermissions = [] }) => {
  const { isAuthenticated, currentTenant, hasPermission } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (!currentTenant) {
    return <Navigate to="/tenant-select" replace />;
  }
  const hasRequired = requiredPermissions.every(p => hasPermission(p));
  if (!hasRequired) {
    return <Navigate to="/403" replace />;
  }
  return children;
};
403页面
简单提示“无权访问”，提供返回首页的按钮。

4.3 角色与权限管理页面（P0）
权限树组件（src/components/PermissionTree）
基于Ant Design Tree 组件，接收权限数据（树形结构）和已选权限列表，支持勾选。

权限数据格式：

javascript
[
  {
    key: 'meetingRoom',
    title: '会议室管理',
    children: [
      { key: 'meetingRoom:view', title: '查看' },
      { key: 'meetingRoom:edit', title: '编辑' },
    ]
  },
  // ...
]
支持父节点半选状态，受控组件。

角色管理页面（src/modules/role/RoleManagementPage）
角色列表：使用Ant Design Table，展示角色名称、描述、成员数（Mock）、操作（编辑、删除）。

新增/编辑弹窗：RoleFormModal 包含角色名称、描述输入框，以及嵌入 PermissionTree。

CRUD接口：调用Mock API（需携带租户ID），例如：

GET /api/tenants/{tenantId}/roles

POST /api/tenants/{tenantId}/roles

PUT /api/tenants/{tenantId}/roles/{roleId}

DELETE /api/tenants/{tenantId}/roles/{roleId}

4.4 企业管理页面（P1）
超级管理员功能（平台级）
企业列表：展示所有租户，可创建新企业（输入企业名称、企业码、管理员账号等）。

该页面仅超级管理员可见，路由权限设置为 platform:manage。

企业管理员设置
企业设置页面：修改企业基本信息、查看账单等。路由权限 enterprise:settings。

4.5 状态管理增强（P0）
确保 authStore 支持多租户（见4.1）。

增加 usePermissions 钩子，封装权限检查（包含模块级和资源级）。

切换企业时，清空旧权限，调用 /api/auth/switch-tenant 获取新企业下的角色、权限、菜单，并更新 currentTenant。

缓存策略：可缓存最近切换过的企业权限，避免重复请求（使用Map或localStorage）。

4.6 权限粒度细化（P1）
资源所有权检查：例如员工只能取消自己的预订。可在组件内通过 useAuth 获取当前用户ID，与预订记录的创建者ID对比。

租户隔离：所有API请求都携带 X-Tenant-Id，Mock API据此过滤数据。

4.7 UI组件设计建议（Figma AI友好）
提供清晰的组件命名和Props文档，便于Figma AI生成UI代码。

建议组件分类：

公共组件：TenantLayout（顶部导航+侧边菜单）、PermissionTree、RoleFormModal

页面组件：LoginPage、DashboardPage、MeetingRoomPage、BookingPage、MemberPage、BillingPage、RoleManagementPage、EnterpriseManagementPage

交互说明：

登录页需突出企业标识输入框，可加图标提示。

企业切换下拉菜单应显示当前企业名称，切换时全局loading。

权限树节点应有清晰的分组，支持展开/折叠。

角色管理弹窗中，权限树高度需合理，可滚动。

5. 重构优先级与阶段计划
第一阶段：多租户基础设施（1周）
改造登录页，增加企业标识字段

扩展authStore，添加tenant相关状态和方法

实现API层租户头拦截器

顶部导航增加企业切换下拉（Mock企业列表）

调整Mock API支持租户隔离

第二阶段：路由与权限控制（1周）
引入React Router，配置基础路由

实现TenantPrivateRoute守卫组件

创建403页面

将现有页面迁移至路由系统，动态生成菜单

第三阶段：角色与权限管理（1周）
开发PermissionTree组件

开发角色管理页面（列表、增删改查）

集成Mock API，实现租户内角色隔离

第四阶段：企业管理与细化（1周）
开发企业管理页面（超级管理员功能）

实现企业设置页面（企业管理员）

完善资源所有权检查（如预订取消）

添加单元测试（authStore、权限工具函数）

第五阶段：优化与测试（1周）
缓存策略实现

E2E测试场景编写（如登录->创建角色->分配权限->验证）

安全扫描与部署配置（自定义品牌打包）

6. 风险和应对策略
风险	应对
多租户数据隔离不彻底	严格在API层校验租户ID，Mock数据需按租户过滤
权限树数据结构复杂	参考Ant Design Tree组件示例，确保数据结构扁平化
切换企业导致页面状态混乱	切换时清除非必要的本地状态，重新获取数据
测试覆盖不足	核心逻辑（authStore、路由守卫）编写单元测试；关键用户流程编写E2E
7. 总结
当前项目已具备基础页面和简单的RBAC，但缺少多租户核心能力和完善的权限管理界面。按照上述重构方案，可以分阶段实现工单#03的所有需求，同时保留工单#01的设计原则。建议立即从第一阶段开始，优先保障多租户登录和状态管理，这是其他所有功能的基础。

如有需要，我可以提供具体的代码实现示例或进一步细化某个模块的设计。请告知您希望从哪个模块开始，或者是否需要调整优先级。