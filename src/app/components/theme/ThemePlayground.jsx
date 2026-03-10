import React, { useState } from 'react';
import { 
  Drawer, 
  Switch, 
  Radio, 
  Space, 
  Divider, 
  ColorPicker, 
  Button, 
  Segmented, 
  Tooltip, 
  Card,
  Row,
  Col,
  Tag,
  Typography,
  Slider
} from 'antd';
import { 
  SettingOutlined, 
  DesktopOutlined, 
  MobileOutlined, 
  MoonOutlined, 
  SunOutlined,
  EyeOutlined,
  DashboardOutlined,
  LayoutOutlined
} from '@ant-design/icons';
import { useTheme } from '../../context/TenantAwareThemeProvider';
import { motion } from 'motion/react';

const { Title, Text, Paragraph } = Typography;

/**
 * Theme Playground - 实时调试设计令牌和业务模式
 */
export const ThemePlayground = () => {
  const [open, setOpen] = useState(false);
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

  const toggleDrawer = () => {
    setOpen(!open);
  };

  const onColorChange = (color) => {
    setCustomBrandColor(color.toHexString());
  };

  const handleReset = () => {
    setCustomBrandColor(null);
    setBusinessMode('operations');
    switchThemeMode('light');
    setGridVisible(false);
  };

  return (
    <>
      {/* 悬浮触发按钮 */}
      <motion.div
        initial={{ right: -40 }}
        animate={{ right: open ? -100 : 0 }}
        style={{
          position: 'fixed',
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 1001,
          transition: 'all 0.3s ease'
        }}
      >
        <Button
          type="primary"
          icon={<SettingOutlined spin={open} />}
          onClick={toggleDrawer}
          style={{
            height: 48,
            width: 48,
            borderRadius: '12px 0 0 12px',
            boxShadow: 'var(--shadow-md)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 0
          }}
        />
      </motion.div>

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

      <Drawer
        title={
          <Space>
            <DashboardOutlined />
            <span>Theme Playground (设计实验室)</span>
          </Space>
        }
        placement="right"
        onClose={toggleDrawer}
        open={open}
        size="default"
        styles={{ body: { width: 360 } }}
        extra={
          <Button type="link" onClick={handleReset}>重置</Button>
        }
      >
        <section style={{ marginBottom: 24 }}>
          <Title level={5} style={{ marginBottom: 16 }}>
            <LayoutOutlined /> 业务模式切换
          </Title>
          <Segmented
            block
            value={businessMode}
            onChange={(val) => setBusinessMode(val)}
            options={[
              { label: '运营模式', value: 'operations', icon: <DesktopOutlined /> },
              { label: '高管模式', value: 'executive', icon: <EyeOutlined /> },
            ]}
          />
          <Paragraph type="secondary" style={{ marginTop: 8, fontSize: 12 }}>
            {businessMode === 'executive' 
              ? '高管模式：侧重宏观数据概览、可视化看板与敏捷决策，界面更简约尊贵。' 
              : '运营模式：侧重精细化操作、多维列表与流程管理，界面功能密度更高。'}
          </Paragraph>
        </section>

        <Divider />

        <section style={{ marginBottom: 24 }}>
          <Title level={5} style={{ marginBottom: 16 }}>
            <span style={{ marginRight: 8 }}>🎨</span> 品牌色彩覆盖 (Multi-tenant)
          </Title>
          <Card size="small" style={{ background: 'var(--backgroundColor)' }}>
            <Space orientation="vertical" style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text>主品牌色</Text>
                <ColorPicker 
                  value={customBrandColor || 'var(--brand-primary)'} 
                  onChange={onColorChange} 
                  showText 
                />
              </div>
              <div style={{ marginTop: 8 }}>
                <Text type="secondary" size="small">常用推荐：</Text>
                <Space wrap style={{ marginTop: 4 }}>
                  {['#1890ff', '#722ed1', '#eb2f96', '#52c41a', '#faad14'].map(c => (
                    <div 
                      key={c}
                      onClick={() => setCustomBrandColor(c)}
                      style={{ 
                        width: 20, 
                        height: 20, 
                        borderRadius: 4, 
                        backgroundColor: c, 
                        cursor: 'pointer',
                        border: customBrandColor === c ? '2px solid #fff' : 'none',
                        boxShadow: '0 0 2px rgba(0,0,0,0.2)'
                      }} 
                    />
                  ))}
                </Space>
              </div>
            </Space>
          </Card>
        </section>

        <Divider />

        <section style={{ marginBottom: 24 }}>
          <Title level={5} style={{ marginBottom: 16 }}>
            {themeMode === 'dark' ? <MoonOutlined /> : <SunOutlined />} 主题偏好
          </Title>
          <Radio.Group 
            value={themeMode} 
            onChange={e => switchThemeMode(e.target.value)}
            optionType="button"
            buttonStyle="solid"
            style={{ width: '100%' }}
          >
            <Radio.Button value="light" style={{ width: '33.3%', textAlign: 'center' }}>亮色</Radio.Button>
            <Radio.Button value="dark" style={{ width: '33.3%', textAlign: 'center' }}>暗色</Radio.Button>
            <Radio.Button value="auto" style={{ width: '33.3%', textAlign: 'center' }}>跟随系统</Radio.Button>
          </Radio.Group>
        </section>

        <Divider />

        <section style={{ marginBottom: 24 }}>
          <Title level={5} style={{ marginBottom: 16 }}>
            <Tooltip title="基于 12 列响应式网格布局">
              <Space>
                <span>网格调试 (12-Col Grid)</span>
                <Tag color="blue">V4 Engine</Tag>
              </Space>
            </Tooltip>
          </Title>
          <Space orientation="vertical" style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text>显示辅助线</Text>
              <Switch checked={gridVisible} onChange={setGridVisible} />
            </div>
            {gridVisible && (
              <>
                <Text type="secondary" style={{ fontSize: 12 }}>透明度调节</Text>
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
        </section>

        <section style={{ marginTop: 40 }}>
          <Alert
            title="调试说明"
            description="Theme Playground 用于演示 SaaS 多租户品牌覆盖能力及业务模式切换对 UI 密度的动态调整。所有更改将实时反映在当前页面。"
            type="info"
            showIcon
          />
        </section>
      </Drawer>
    </>
  );
};

// 辅助组件：信息提示
const Alert = ({ title, description, type, showIcon }) => (
  <div style={{ 
    padding: '12px 16px', 
    backgroundColor: 'var(--background-color)', 
    borderRadius: 8, 
    border: '1px solid var(--border-color)',
    display: 'flex',
    gap: 12
  }}>
    {showIcon && <span style={{ color: 'var(--brand-primary)', fontSize: 18 }}>💡</span>}
    <div>
      <div style={{ fontWeight: 600, marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{description}</div>
    </div>
  </div>
);