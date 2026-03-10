import React, { useState } from 'react';
import { Form, Input, Button, Card, App, Checkbox, Space, Alert, Select } from 'antd';
import { UserOutlined, LockOutlined, CalendarOutlined, BankOutlined } from '@ant-design/icons';
import { useAuthStore } from '../../store/authStore';
import { login } from '../../services/api';

export const LoginPage = () => {
  const [loading, setLoading] = useState(false);
  const { login: setAuth } = useAuthStore();
  const { message } = App.useApp();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const response = await login(
        values.tenantCode,
        values.username,
        values.password,
        values.remember
      );
      setAuth(response.data);
      message.success('登录成功！');
    } catch (error) {
      message.error(error.message || '登录失败，请检查输入信息');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: 24,
      }}
    >
      <Card
        style={{
          width: 450,
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          borderRadius: 12,
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <CalendarOutlined style={{ fontSize: 48, color: '#1890ff', marginBottom: 16 }} />
          <h1 style={{ fontSize: 28, marginBottom: 8 }}>会议预订系统</h1>
          <p style={{ color: '#999', fontSize: 14 }}>Meeting Booking Management System</p>
        </div>

        <Alert
          title="测试账号"
          description={
            <Space orientation="vertical" size={4}>
              <div><strong>企业码 PLATFORM:</strong></div>
              <div>超级管理员: super_admin / 123456</div>
              <div><strong>企业码 TECH001:</strong></div>
              <div>企业管理员: admin / 123456</div>
              <div>普通员工: employee / 123456</div>
              <div><strong>企业码 SALES001:</strong></div>
              <div>企业管理员: admin / 123456（跨企业账号）</div>
            </Space>
          }
          type="info"
          showIcon
          style={{ marginBottom: 24 }}
        />

        <Form
          name="login"
          onFinish={onFinish}
          autoComplete="off"
          size="large"
          initialValues={{ remember: true, tenantCode: 'TECH001' }}
        >
          <Form.Item
            name="tenantCode"
            rules={[{ required: true, message: '请选择或输入企业标识！' }]}
          >
            <Select
              placeholder="请选择企业"
              suffixIcon={<BankOutlined />}
              showSearch
              allowClear
            >
              <Select.Option value="PLATFORM">
                <Space>
                  <BankOutlined />
                  <span>平台管理中心 (PLATFORM)</span>
                </Space>
              </Select.Option>
              <Select.Option value="TECH001">
                <Space>
                  <BankOutlined />
                  <span>科技创新有限公司 (TECH001)</span>
                </Space>
              </Select.Option>
              <Select.Option value="SALES001">
                <Space>
                  <BankOutlined />
                  <span>销售精英集团 (SALES001)</span>
                </Space>
              </Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="username"
            rules={[{ required: true, message: '请输入用户名！' }]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="用户名"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码！' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="密码"
            />
          </Form.Item>

          <Form.Item>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Form.Item name="remember" valuePropName="checked" noStyle>
                <Checkbox>记住密码</Checkbox>
              </Form.Item>
              <a href="#" style={{ fontSize: 14 }}>忘记密码？</a>
            </div>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>
              登录
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: 'center', marginTop: 16, color: '#999', fontSize: 12 }}>
          © 2026 会议预订管理系统. All rights reserved.
        </div>
      </Card>
    </div>
  );
};