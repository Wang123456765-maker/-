import React from 'react';
import { Result, Button, Space } from 'antd';
import { useNavigate, useLocation } from 'react-router';
import { LockOutlined, HomeOutlined, MailOutlined } from '@ant-design/icons';
import { useAuthStore } from '../../store/authStore';
import { getMenusByPermissions } from '../../routes';

/**
 * 403 Forbidden 页面
 * 当用户尝试访问没有权限的页面时显示
 */
export const Forbidden403 = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { permissions, currentTenant } = useAuthStore();

  // 获取用户有权限访问的第一个页面
  const getFirstAvailablePage = () => {
    const menus = getMenusByPermissions(permissions);
    if (menus && menus.length > 0) {
      return menus[0].path;
    }
    // 如果没有任何菜单权限，返回一个安全页面
    return '/dashboard';
  };

  const handleBackHome = () => {
    const safePage = getFirstAvailablePage();
    navigate(safePage, { replace: true });
  };

  const handleGoBack = () => {
    // 返回到有权限的页面，而不是简单的 navigate(-1)
    const safePage = getFirstAvailablePage();
    navigate(safePage, { replace: true });
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
      }}
    >
      <div
        style={{
          maxWidth: 600,
          width: '100%',
          textAlign: 'center',
          background: '#fff',
          borderRadius: 16,
          padding: 48,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
        }}
      >
        {/* 图标和标题 */}
        <div
          style={{
            width: 120,
            height: 120,
            margin: '0 auto 24px',
            background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <LockOutlined style={{ fontSize: 56, color: '#fff' }} />
        </div>

        <h1
          style={{
            fontSize: 48,
            fontWeight: 700,
            color: '#262626',
            marginBottom: 16,
          }}
        >
          403
        </h1>

        <h2
          style={{
            fontSize: 24,
            fontWeight: 600,
            color: '#595959',
            marginBottom: 16,
          }}
        >
          无权访问此页面
        </h2>

        <p style={{ fontSize: 16, color: '#8c8c8c', marginBottom: 32 }}>
          抱歉，您当前的角色没有访问此页面的权限
        </p>

        {/* 当前企业信息 */}
        {currentTenant && (
          <div
            style={{
              background: '#f5f5f5',
              borderRadius: 8,
              padding: 16,
              marginBottom: 32,
            }}
          >
            <div style={{ fontSize: 14, color: '#8c8c8c', marginBottom: 4 }}>
              当前企业
            </div>
            <div style={{ fontSize: 16, fontWeight: 500, color: '#262626' }}>
              {currentTenant.name}
            </div>
          </div>
        )}

        {/* 操作按钮 */}
        <Space size="large" style={{ marginBottom: 32 }}>
          <Button
            size="large"
            icon={<HomeOutlined />}
            onClick={handleBackHome}
          >
            返回首页
          </Button>
          <Button
            type="primary"
            size="large"
            icon={<MailOutlined />}
            onClick={() => {
              // 可以在这里添加联系管理员的逻辑
              alert('请联系企业管理员申请相应权限');
            }}
          >
            联系管理员
          </Button>
        </Space>

        {/* 帮助信息 */}
        <div
          style={{
            borderTop: '1px solid #f0f0f0',
            paddingTop: 24,
            fontSize: 14,
            color: '#8c8c8c',
          }}
        >
          <p style={{ marginBottom: 8, fontWeight: 500 }}>可能的原因：</p>
          <div style={{ textAlign: 'left', display: 'inline-block' }}>
            <div style={{ marginBottom: 4 }}>
              • 您当前的角色没有访问此功能的权限
            </div>
            <div style={{ marginBottom: 4 }}>
              • 该功能需要更高级别的权限
            </div>
            <div>• 您可以联系管理员申请相应权限</div>
          </div>
        </div>
      </div>
    </div>
  );
};
