import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Card, Row, Col, Typography, Button, Space, Spin, Empty, Avatar } from 'antd';
import {
  BankOutlined,
  CheckCircleOutlined,
  ArrowRightOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '../../store/authStore';
import { switchTenant } from '../../services/api';
import { ROLE_NAMES } from '../../common/roles';

const { Title, Text } = Typography;

/**
 * 租户选择页
 * 场景：用户登录后，若账户关联多个企业且未记住上次选择，需展示此页
 */
export const TenantSelectPage = () => {
  const navigate = useNavigate();
  const { user, availableTenants, currentTenant, switchTenant: switchTenantStore, logout } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [selectedTenantId, setSelectedTenantId] = useState(null);

  const handleSelectTenant = async (tenant) => {
    if (tenant.id === currentTenant?.id) {
      // 已经是当前企业，直接跳转
      navigate('/dashboard');
      return;
    }

    setSelectedTenantId(tenant.id);
    setLoading(true);

    try {
      // 调用切换租户API
      await switchTenantStore(tenant.id, (tid) => switchTenant(tid, user?.id));
      
      // 切换成功后跳转到仪表盘
      navigate('/dashboard');
    } catch (error) {
      console.error('切换企业失败:', error);
      setSelectedTenantId(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // 如果没有可用企业，显示空状态
  if (!availableTenants || availableTenants.length === 0) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          padding: 24,
        }}
      >
        <Card
          style={{
            maxWidth: 500,
            width: '100%',
            textAlign: 'center',
            borderRadius: 12,
            boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
          }}
        >
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <div>
                <Title level={4} style={{ marginTop: 16 }}>
                  您尚未加入任何企业
                </Title>
                <Text type="secondary">
                  请联系系统管理员为您分配企业权限
                </Text>
              </div>
            }
          >
            <Space style={{ marginTop: 24 }}>
              <Button icon={<LogoutOutlined />} onClick={handleLogout}>
                返回登录
              </Button>
            </Space>
          </Empty>
        </Card>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '48px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div style={{ maxWidth: 1000, width: '100%' }}>
        {/* 页面标题 */}
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <Title
            level={2}
            style={{
              color: '#fff',
              marginBottom: 8,
              fontSize: 32,
              fontWeight: 600,
            }}
          >
            选择企业
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 16 }}>
            欢迎回来，{user?.name}！请选择要进入的企业
          </Text>
        </div>

        {/* 企业卡片列表 */}
        <Row gutter={[24, 24]} justify="center">
          {availableTenants.map((tenant) => {
            const isCurrentTenant = tenant.id === currentTenant?.id;
            const isSelecting = selectedTenantId === tenant.id && loading;

            return (
              <Col key={tenant.id} xs={24} sm={12} lg={8}>
                <Card
                  hoverable={!isSelecting}
                  onClick={() => !isSelecting && handleSelectTenant(tenant)}
                  style={{
                    borderRadius: 12,
                    border: isCurrentTenant ? '2px solid #52c41a' : '2px solid transparent',
                    boxShadow: isCurrentTenant
                      ? '0 4px 16px rgba(82, 196, 26, 0.3)'
                      : '0 4px 12px rgba(0,0,0,0.08)',
                    transition: 'all 0.3s ease',
                    cursor: isSelecting ? 'not-allowed' : 'pointer',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                  bodyStyle={{
                    padding: 24,
                    textAlign: 'center',
                  }}
                >
                  {/* 当前企业标识 */}
                  {isCurrentTenant && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                      }}
                    >
                      <CheckCircleOutlined
                        style={{
                          fontSize: 20,
                          color: '#52c41a',
                        }}
                      />
                    </div>
                  )}

                  {/* 企业Logo */}
                  <div style={{ marginBottom: 16 }}>
                    <Avatar
                      size={64}
                      style={{
                        backgroundColor: isCurrentTenant ? '#52c41a' : '#1890ff',
                      }}
                      icon={<BankOutlined />}
                    />
                  </div>

                  {/* 企业信息 */}
                  <div style={{ marginBottom: 16 }}>
                    <Title
                      level={4}
                      style={{
                        marginBottom: 8,
                        fontSize: 18,
                        fontWeight: 600,
                      }}
                    >
                      {tenant.name}
                    </Title>
                    <Text type="secondary" style={{ fontSize: 14 }}>
                      企业码：{tenant.code}
                    </Text>
                  </div>

                  {/* 角色标签 */}
                  <div
                    style={{
                      display: 'inline-block',
                      padding: '4px 12px',
                      background: isCurrentTenant ? '#f6ffed' : '#e6f7ff',
                      border: `1px solid ${isCurrentTenant ? '#b7eb8f' : '#91d5ff'}`,
                      borderRadius: 4,
                      color: isCurrentTenant ? '#52c41a' : '#1890ff',
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 16,
                    }}
                  >
                    {ROLE_NAMES[tenant.role]}
                  </div>

                  {/* 操作按钮 */}
                  {isSelecting ? (
                    <div style={{ marginTop: 16 }}>
                      <Spin size="small" />
                      <Text
                        type="secondary"
                        style={{
                          display: 'block',
                          marginTop: 8,
                          fontSize: 12,
                        }}
                      >
                        正在进入...
                      </Text>
                    </div>
                  ) : (
                    <Button
                      type={isCurrentTenant ? 'default' : 'primary'}
                      icon={<ArrowRightOutlined />}
                      block
                      style={{ marginTop: 16 }}
                    >
                      {isCurrentTenant ? '继续使用' : '进入企业'}
                    </Button>
                  )}
                </Card>
              </Col>
            );
          })}
        </Row>

        {/* 退出登录按钮 */}
        <div style={{ textAlign: 'center', marginTop: 48 }}>
          <Button
            type="text"
            icon={<LogoutOutlined />}
            onClick={handleLogout}
            style={{
              color: 'rgba(255,255,255,0.9)',
              fontSize: 14,
            }}
          >
            退出登录
          </Button>
        </div>
      </div>
    </div>
  );
};
