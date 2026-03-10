import React, { useState } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Segmented, 
  Radio, 
  Switch, 
  ColorPicker, 
  Slider, 
  Button, 
  Space, 
  Typography, 
  Divider, 
  Tag,
  Alert,
  Statistic,
  Progress,
  Table,
  Form,
  Input,
  Select,
  DatePicker,
  Checkbox,
  Tabs,
} from 'antd';
import { 
  DesktopOutlined, 
  EyeOutlined, 
  MoonOutlined, 
  SunOutlined,
  LayoutOutlined,
  BgColorsOutlined,
  DashboardOutlined,
  UserOutlined,
  TeamOutlined,
  CalendarOutlined,
  HomeOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { useTheme } from '../../context/TenantAwareThemeProvider';
import { motion } from 'motion/react';

const { Title, Text, Paragraph } = Typography;

/**
 * Theme Playground 页面 - 主题调试与设计令牌实验室
 */
export const ThemePlaygroundPage = () => {
  const { 
    themeMode, 
    switchThemeMode, 
    businessMode, 
    setBusinessMode, 
    customBrandColor, 
    setCustomBrandColor 
  } = useTheme();
  
  const [gridVisible, setGridVisible] = useState(false);
  const [gridOpacity, setGridOpacity] = useState(0.1);

  const onColorChange = (color) => {
    setCustomBrandColor(color.toHexString());
  };

  const handleReset = () => {
    setCustomBrandColor(null);
    setBusinessMode('operations');
    switchThemeMode('light');
    setGridVisible(false);
  };

  // 示例数据
  const tableData = [
    { key: '1', name: '张三', dept: '技术部', status: '在职' },
    { key: '2', name: '李四', dept: '产品部', status: '在职' },
    { key: '3', name: '王五', dept: '市场部', status: '休假' },
  ];

  const tableColumns = [
    { title: '姓名', dataIndex: 'name', key: 'name' },
    { title: '部门', dataIndex: 'dept', key: 'dept' },
    { title: '状态', dataIndex: 'status', key: 'status', 
      render: (status) => (
        <Tag color={status === '在职' ? 'success' : 'warning'}>{status}</Tag>
      )
    },
  ];

  return (
    <div style={{ padding: 24, background: 'var(--background-color)', minHeight: '100vh', position: 'relative' }}>
      {/* 12列网格叠加层 */}
      {gridVisible && (
        <div 
          className="grid-overlay" 
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            pointerEvents: 'none',
            display: 'flex',
            padding: '0 24px',
            gap: '16px'
          }}
        >
          {Array.from({ length: 12 }).map((_, i) => (
            <div 
              key={i} 
              style={{
                flex: 1,
                background: `rgba(245, 34, 45, ${gridOpacity})`,
                borderLeft: '1px solid rgba(245, 34, 45, 0.2)',
                borderRight: '1px solid rgba(245, 34, 45, 0.2)'
              }}
            />
          ))}
        </div>
      )}

      {/* 页面标题 */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: 24 }}
      >
        <Title level={2}>
          <DashboardOutlined /> Theme Playground
        </Title>
        <Paragraph type="secondary">
          实时调试设计令牌、业务模式与响应式布局的交互实验室
        </Paragraph>
      </motion.div>

      {/* 控制面板 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {/* 业务模式 */}
        <Col xs={24} md={12} lg={8}>
          <Card 
            title={
              <Space>
                <LayoutOutlined />
                <span>业务模式切换</span>
              </Space>
            }
            styles={{ body: { padding: 16 } }}
          >
            <Segmented
              block
              value={businessMode}
              onChange={(val) => setBusinessMode(val)}
              options={[
                { label: '运营模式', value: 'operations', icon: <DesktopOutlined /> },
                { label: '高管模式', value: 'executive', icon: <EyeOutlined /> },
              ]}
            />
            <Paragraph type="secondary" style={{ marginTop: 12, marginBottom: 0, fontSize: 12 }}>
              {businessMode === 'executive' 
                ? '高管模式：侧重宏观数据概览、可视化看板与敏捷决策。' 
                : '运营模式：侧重精细化操作、多维列表与流程管理。'}
            </Paragraph>
          </Card>
        </Col>

        {/* 主题偏好 */}
        <Col xs={24} md={12} lg={8}>
          <Card 
            title={
              <Space>
                {themeMode === 'dark' ? <MoonOutlined /> : <SunOutlined />}
                <span>主题偏好</span>
              </Space>
            }
            styles={{ body: { padding: 16 } }}
          >
            <Radio.Group 
              value={themeMode} 
              onChange={e => switchThemeMode(e.target.value)}
              optionType="button"
              buttonStyle="solid"
              style={{ width: '100%', display: 'flex' }}
            >
              <Radio.Button value="light" style={{ flex: 1, textAlign: 'center' }}>
                <SunOutlined /> 亮色
              </Radio.Button>
              <Radio.Button value="dark" style={{ flex: 1, textAlign: 'center' }}>
                <MoonOutlined /> 暗色
              </Radio.Button>
              <Radio.Button value="auto" style={{ flex: 1, textAlign: 'center' }}>
                自动
              </Radio.Button>
            </Radio.Group>
          </Card>
        </Col>

        {/* 品牌色彩 */}
        <Col xs={24} md={12} lg={8}>
          <Card 
            title={
              <Space>
                <BgColorsOutlined />
                <span>品牌色彩</span>
                <Tag color="blue">Multi-tenant</Tag>
              </Space>
            }
            styles={{ body: { padding: 16 } }}
          >
            <Space orientation="vertical" style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text>主品牌色</Text>
                <ColorPicker 
                  value={customBrandColor || '#1890ff'} 
                  onChange={onColorChange} 
                  showText 
                />
              </div>
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>快速选择：</Text>
                <Space wrap style={{ marginTop: 8 }}>
                  {['#1890ff', '#722ed1', '#eb2f96', '#52c41a', '#faad14', '#13c2c2'].map(c => (
                    <div 
                      key={c}
                      onClick={() => setCustomBrandColor(c)}
                      style={{ 
                        width: 24, 
                        height: 24, 
                        borderRadius: 4, 
                        backgroundColor: c, 
                        cursor: 'pointer',
                        border: customBrandColor === c ? '3px solid var(--border-color)' : '1px solid var(--border-color)',
                        boxShadow: customBrandColor === c ? '0 0 8px rgba(0,0,0,0.3)' : 'none',
                      }} 
                    />
                  ))}
                </Space>
              </div>
            </Space>
          </Card>
        </Col>

        {/* 网格调试 */}
        <Col xs={24} md={12} lg={8}>
          <Card 
            title={
              <Space>
                <LayoutOutlined />
                <span>12列网格调试</span>
                <Tag color="blue">V4</Tag>
              </Space>
            }
            styles={{ body: { padding: 16 } }}
          >
            <Space orientation="vertical" style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text>显示辅助线</Text>
                <Switch checked={gridVisible} onChange={setGridVisible} />
              </div>
              {gridVisible && (
                <>
                  <Text type="secondary" style={{ fontSize: 12 }}>透明度 ({Math.round(gridOpacity * 100)}%)</Text>
                  <Slider 
                    min={0.05} 
                    max={0.5} 
                    step={0.05} 
                    value={gridOpacity} 
                    onChange={setGridOpacity} 
                  />
                </>
              )}
            </Space>
          </Card>
        </Col>

        {/* 重置按钮 */}
        <Col xs={24} md={12} lg={8}>
          <Card styles={{ body: { padding: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' } }}>
            <Button 
              type="primary" 
              danger 
              icon={<SettingOutlined />} 
              onClick={handleReset}
              size="large"
              block
            >
              重置所有设置
            </Button>
          </Card>
        </Col>
      </Row>

      <Divider />

      {/* 组件预览区域 */}
      <Title level={3} style={{ marginBottom: 16 }}>组件预览</Title>
      
      <Alert 
        message="实时预览"
        description="以下组件会随着上方的主题设置实时变化，展示多租户品牌色和业务模式的效果。"
        type="info"
        showIcon
        style={{ marginBottom: 24 }}
      />

      <Tabs
        items={[
          {
            key: 'stats',
            label: <span><DashboardOutlined /> 统计卡片</span>,
            children: (
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} md={8} lg={6}>
                  <Card>
                    <Statistic 
                      title="总会议数" 
                      value={1248} 
                      prefix={<CalendarOutlined />}
                      valueStyle={{ color: 'var(--brand-primary)' }}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={8} lg={6}>
                  <Card>
                    <Statistic 
                      title="活跃用户" 
                      value={365} 
                      prefix={<UserOutlined />}
                      suffix="人"
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={8} lg={6}>
                  <Card>
                    <Statistic 
                      title="会议室利用率" 
                      value={78.5} 
                      precision={1}
                      suffix="%"
                      prefix={<HomeOutlined />}
                    />
                    <Progress percent={78.5} showInfo={false} />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={8} lg={6}>
                  <Card>
                    <Statistic 
                      title="团队数量" 
                      value={23} 
                      prefix={<TeamOutlined />}
                    />
                  </Card>
                </Col>
              </Row>
            ),
          },
          {
            key: 'form',
            label: <span><SettingOutlined /> 表单组件</span>,
            children: (
              <Card>
                <Form layout="vertical">
                  <Row gutter={16}>
                    <Col xs={24} md={12}>
                      <Form.Item label="会议主题" required>
                        <Input placeholder="请输入会议主题" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="会议类型" required>
                        <Select placeholder="请选择会议类型">
                          <Select.Option value="1">部门例会</Select.Option>
                          <Select.Option value="2">项目评审</Select.Option>
                          <Select.Option value="3">培训</Select.Option>
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="开始时间" required>
                        <DatePicker showTime style={{ width: '100%' }} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="会议室">
                        <Select placeholder="选择会议室">
                          <Select.Option value="1">301会议室</Select.Option>
                          <Select.Option value="2">302会议室</Select.Option>
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col xs={24}>
                      <Form.Item>
                        <Checkbox>发送邮件通知</Checkbox>
                      </Form.Item>
                    </Col>
                    <Col xs={24}>
                      <Form.Item>
                        <Space>
                          <Button type="primary">提交</Button>
                          <Button>取消</Button>
                        </Space>
                      </Form.Item>
                    </Col>
                  </Row>
                </Form>
              </Card>
            ),
          },
          {
            key: 'table',
            label: <span><TeamOutlined /> 数据表格</span>,
            children: (
              <Card>
                <Table 
                  dataSource={tableData} 
                  columns={tableColumns} 
                  pagination={false}
                />
              </Card>
            ),
          },
          {
            key: 'buttons',
            label: <span>按钮组</span>,
            children: (
              <Card>
                <Space orientation="vertical" size="large" style={{ width: '100%' }}>
                  <div>
                    <Title level={5}>按钮类型</Title>
                    <Space wrap>
                      <Button type="primary">Primary</Button>
                      <Button>Default</Button>
                      <Button type="dashed">Dashed</Button>
                      <Button type="text">Text</Button>
                      <Button type="link">Link</Button>
                    </Space>
                  </div>
                  <div>
                    <Title level={5}>按钮尺寸</Title>
                    <Space wrap>
                      <Button type="primary" size="large">Large</Button>
                      <Button type="primary">Default</Button>
                      <Button type="primary" size="small">Small</Button>
                    </Space>
                  </div>
                  <div>
                    <Title level={5}>按钮状态</Title>
                    <Space wrap>
                      <Button type="primary" loading>Loading</Button>
                      <Button type="primary" disabled>Disabled</Button>
                      <Button type="primary" danger>Danger</Button>
                    </Space>
                  </div>
                </Space>
              </Card>
            ),
          },
        ]}
      />
    </div>
  );
};