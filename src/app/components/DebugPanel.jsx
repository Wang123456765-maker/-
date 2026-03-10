import React, { useState } from 'react';
import { Card, Descriptions, Tag, Button, Space, Collapse } from 'antd';
import { BugOutlined, EyeOutlined, EyeInvisibleOutlined } from '@ant-design/icons';
import { useAuthStore } from '../store/authStore';
import { getMenusByPermissions } from '../routes';

/**
 * 调试面板 - 用于测试阶段查看权限和状态
 */
export const DebugPanel = () => {
  const [visible, setVisible] = useState(true);
  const { user, currentTenant, permissions, menus, isAuthenticated } = useAuthStore();
  
  // 使用实际渲染的菜单（与侧边栏一致）
  const actualMenus = getMenusByPermissions(permissions);

  if (!visible) {
    return (
      <div
        style={{
          position: 'fixed',
          bottom: 20,
          right: 20,
          zIndex: 9999,
        }}
      >
        <Button
          type="primary"
          icon={<EyeOutlined />}
          onClick={() => setVisible(true)}
        >
          显示调试面板
        </Button>
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 20,
        right: 20,
        width: 400,
        maxHeight: '80vh',
        overflowY: 'auto',
        zIndex: 9999,
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      }}
    >
      <Card
        title={
          <Space>
            <BugOutlined />
            调试面板 - 第二阶段测试
          </Space>
        }
        size="small"
        extra={
          <Button
            type="text"
            size="small"
            icon={<EyeInvisibleOutlined />}
            onClick={() => setVisible(false)}
          />
        }
      >
        <Descriptions column={1} size="small" bordered>
          <Descriptions.Item label="登录状态">
            <Tag color={isAuthenticated ? 'success' : 'error'}>
              {isAuthenticated ? '已登录' : '未登录'}
            </Tag>
          </Descriptions.Item>
          
          <Descriptions.Item label="用户名">
            {user?.name || '-'}
          </Descriptions.Item>
          
          <Descriptions.Item label="用户账号">
            {user?.username || '-'}
          </Descriptions.Item>
          
          <Descriptions.Item label="当前企业">
            {currentTenant?.name || '-'}
          </Descriptions.Item>
          
          <Descriptions.Item label="企业代码">
            {currentTenant?.code || '-'}
          </Descriptions.Item>
          
          <Descriptions.Item label="当前角色">
            <Tag color="blue">{currentTenant?.role || '-'}</Tag>
          </Descriptions.Item>
        </Descriptions>

        <div style={{ marginTop: 16 }}>
          <Collapse
            size="small"
            items={[
              {
                key: 'permissions',
                label: `权限列表 (${permissions?.length || 0})`,
                children: (
                  <div style={{ maxHeight: 200, overflowY: 'auto' }}>
                    {permissions && permissions.length > 0 ? (
                      <Space orientation="vertical" size={4} style={{ width: '100%' }}>
                        {permissions.map((perm, index) => (
                          <Tag key={index} color="green" style={{ margin: 0 }}>
                            {perm}
                          </Tag>
                        ))}
                      </Space>
                    ) : (
                      <div style={{ color: '#999', fontSize: 12 }}>
                        ⚠️ 没有权限！这可能是问题所在
                      </div>
                    )}
                  </div>
                ),
              },
              {
                key: 'menus',
                label: `菜单列表 (${actualMenus?.length || 0})`,
                children: (
                  <div>
                    {actualMenus && actualMenus.length > 0 ? (
                      <Space orientation="vertical" size={4} style={{ width: '100%' }}>
                        {actualMenus.map((menu, index) => (
                          <div key={index} style={{ fontSize: 12 }}>
                            • {menu.title}
                          </div>
                        ))}
                      </Space>
                    ) : (
                      <div style={{ color: '#999', fontSize: 12 }}>
                        没有菜单
                      </div>
                    )}
                    {menus && menus.length > actualMenus.length && (
                      <div style={{ marginTop: 8, padding: 6, background: '#fff7e6', borderRadius: 4, fontSize: 11, color: '#faad14' }}>
                        💡 API返回 {menus.length} 个菜单，但只有 {actualMenus.length} 个已实现
                      </div>
                    )}
                  </div>
                ),
              },
            ]}
          />
        </div>

        <div
          style={{
            marginTop: 12,
            padding: 8,
            background: '#fff7e6',
            border: '1px solid #ffd591',
            borderRadius: 4,
            fontSize: 12,
          }}
        >
          <div style={{ fontWeight: 600, marginBottom: 4 }}>💡 测试提示：</div>
          <div>如果权限列表为空或数量为 0，说明登录数据没有正确传递权限信息。</div>
        </div>
      </Card>
    </div>
  );
};