import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { DashboardDataCenter } from './DashboardDataCenter';
import { Typography, Space, Button, Alert } from 'antd';
import { useNavigate } from 'react-router';
import { SwapOutlined, RocketOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

/**
 * 智会 SaaS 仪表盘页面
 */
export const DashboardPage = () => {
  const navigate = useNavigate();
  const { user, currentTenant } = useAuthStore();

  return (
    <div className="dashboard-page-container">
      <div style={{ marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <Title level={2} style={{ marginBottom: 8, marginTop: 0 }}>
            <RocketOutlined style={{ marginRight: 12, color: 'var(--brand-primary)' }} />
            工作台概览
          </Title>
          <Text type="secondary">
            欢迎回来，{user?.name}！当前企业：<Text strong>{currentTenant?.name || '智会科技'}</Text>
          </Text>
        </div>
        
        <Space>
          <Button 
            icon={<SwapOutlined />} 
            onClick={() => navigate('/tenant-select')}
          >
            切换租户
          </Button>
          <Button type="primary" onClick={() => navigate('/booking-list')}>
            预订会议室
          </Button>
        </Space>
      </div>

      <DashboardDataCenter />
    </div>
  );
};
