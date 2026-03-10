import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router';
import { Layout as AntLayout, Menu, Avatar, Dropdown, Badge, Button, App, Space, Spin } from 'antd';
import {
  UserOutlined,
  LogoutOutlined,
  BellOutlined,
  SettingOutlined,
  SwapOutlined,
  BankOutlined,
  CheckOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '../store/authStore';
import { ROLE_NAMES } from '../common/roles';
import { switchTenant } from '../services/api';
import { getMenusByPermissions } from '../routes';
import { useTheme } from '../context/TenantAwareThemeProvider';
import { ThemePlayground } from './theme/ThemePlayground';

const { Header, Sider, Content } = AntLayout;

export const AppLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, currentTenant, availableTenants, permissions, logout, switchTenant: switchTenantStore } = useAuthStore();
  const { businessMode, isDark, theme } = useTheme();
  const { message } = App.useApp();
  const [switching, setSwitching] = useState(false);

  // 根据权限动态生成菜单
  const menuItems = getMenusByPermissions(permissions).map(menu => ({
    key: menu.key,
    icon: React.createElement(menu.icon),
    label: menu.title,
    onClick: () => navigate(menu.path),
  }));

  // 从当前路径获取选中的菜单key
  const currentKey = location.pathname.substring(1) || 'dashboard';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSwitchTenant = async (tenantId) => {
    if (tenantId === currentTenant?.id) {
      return; // 已经是当前企业，无需切换
    }

    setSwitching(true);
    try {
      // 传递用户ID给API
      await switchTenantStore(tenantId, (tid) => switchTenant(tid, user?.id));
      message.success('切换企业成功！');
      // 切换后跳转到仪表盘
      navigate('/dashboard');
    } catch (error) {
      message.error(error.message || '切换企业失败');
    } finally {
      setSwitching(false);
    }
  };

  // 企业切换菜单
  const tenantMenuItems = availableTenants?.map(tenant => ({
    key: tenant.id,
    icon: tenant.id === currentTenant?.id ? <CheckOutlined /> : <BankOutlined />,
    label: (
      <div>
        <div style={{ fontWeight: tenant.id === currentTenant?.id ? 600 : 400 }}>
          {tenant.name}
        </div>
        <div style={{ fontSize: 12, color: '#999' }}>
          {ROLE_NAMES[tenant.role]}
        </div>
      </div>
    ),
    onClick: () => handleSwitchTenant(tenant.id),
  })) || [];

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人信息',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '设置',
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      danger: true,
      onClick: handleLogout,
    },
  ];

  // 获取当前页面标题
  const currentMenu = getMenusByPermissions(permissions).find(m => m.key === currentKey);
  const pageTitle = currentMenu?.title || '仪表盘';

  return (
    <AntLayout style={{ minHeight: '100vh', background: 'var(--background-color)' }}>
      <Sider
        width={240}
        collapsed={businessMode === 'executive'}
        style={{
          background: isDark ? '#000' : '#001529',
          boxShadow: 'var(--shadow-sm)',
          zIndex: 10,
        }}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            overflow: 'hidden'
          }}
        >
          <CalendarOutlined style={{ fontSize: 24, marginRight: businessMode === 'executive' ? 0 : 12 }} />
          {businessMode !== 'executive' && <span style={{ fontSize: 18, fontWeight: 600 }}>智会 SaaS</span>}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[currentKey]}
          items={menuItems}
          style={{ background: 'transparent' }}
        />
      </Sider>

      <AntLayout style={{ background: 'transparent' }}>
        <Header
          style={{
            background: 'var(--card-bg)',
            padding: '0 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid var(--border-color)',
            boxShadow: businessMode === 'executive' ? 'var(--shadow-sm)' : 'none'
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 500, color: 'var(--text-primary)' }}>
            {pageTitle}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* 企业切换下拉 */}
            <Dropdown 
              menu={{ items: tenantMenuItems }} 
              placement="bottomRight"
              disabled={switching || availableTenants?.length <= 1}
            >
              <div 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  cursor: availableTenants?.length > 1 ? 'pointer' : 'default',
                  padding: '4px 12px',
                  background: 'var(--background-color)',
                  borderRadius: 6,
                  gap: 8,
                  border: '1px solid var(--border-color)'
                }}
              >
                <BankOutlined style={{ color: 'var(--brand-primary)' }} />
                {switching ? (
                  <Spin size="small" />
                ) : (
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500, lineHeight: 1.2, color: 'var(--text-primary)' }}>
                      {currentTenant?.name || '未选择企业'}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.2 }}>
                      {currentTenant?.role && ROLE_NAMES[currentTenant.role]}
                    </div>
                  </div>
                )}
                {availableTenants?.length > 1 && !switching && (
                  <SwapOutlined style={{ color: 'var(--text-secondary)' }} />
                )}
              </div>
            </Dropdown>

            <Badge count={3}>
              <Button type="text" icon={<BellOutlined style={{ fontSize: 18, color: 'var(--text-primary)' }} />} />
            </Badge>
            
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <div style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: 8 }}>
                <Avatar
                  icon={(!currentTenant?.role || currentTenant?.role === 'employee') ? <UserOutlined /> : undefined}
                  style={{ 
                    backgroundColor: currentTenant?.role === 'super_admin' ? '#f56a00' : 
                                     currentTenant?.role === 'admin' ? '#87d068' : 'var(--brand-primary)' 
                  }}
                >
                  {currentTenant?.role === 'super_admin' ? '总部' : 
                   currentTenant?.role === 'admin' ? '企' : null}
                </Avatar>
                <div style={{ display: businessMode === 'executive' ? 'none' : 'block' }}>
                  <div style={{ fontSize: 14, maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-primary)' }}>{user?.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {currentTenant?.role && ROLE_NAMES[currentTenant.role]}
                  </div>
                </div>
              </div>
            </Dropdown>
          </div>
        </Header>

        <Content
          style={{
            margin: businessMode === 'executive' ? '40px' : '24px',
            padding: businessMode === 'executive' ? 0 : 24,
            background: businessMode === 'executive' ? 'transparent' : 'var(--card-bg)',
            borderRadius: 8,
            minHeight: 280,
            transition: 'all 0.3s ease'
          }}
        >
          {/* Outlet 渲染子路由 */}
          <Outlet />
        </Content>
      </AntLayout>

      {/* Theme Playground 触发器 */}
      <ThemePlayground />
    </AntLayout>
  );
};
