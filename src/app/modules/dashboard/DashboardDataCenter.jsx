import React, { useState } from 'react';
import { 
  Row, 
  Col, 
  Card, 
  Statistic, 
  Progress, 
  Table, 
  Tag, 
  Avatar, 
  Space, 
  Typography, 
  Tooltip,
  Button,
  Select,
  Empty,
  Badge,
  Alert
} from 'antd';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ReTooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  UserOutlined, 
  CalendarOutlined, 
  ClockCircleOutlined, 
  CheckCircleOutlined, 
  RiseOutlined,
  FireOutlined,
  SearchOutlined,
  ReloadOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import { useTheme } from '../../context/TenantAwareThemeProvider';
import { motion } from 'motion/react';

const { Title, Text, Paragraph } = Typography;

/**
 * 响应式数据中台 - 仪表盘
 */
export const DashboardDataCenter = () => {
  const { businessMode, isDark, theme } = useTheme();
  const [loading, setLoading] = useState(false);
  const [showError, setShowError] = useState(false);

  // Mock 数据
  const stats = [
    { title: '总会议预订', value: 128, prefix: <CalendarOutlined />, color: '#1890ff', trend: '+12.5%' },
    { title: '待审批', value: 12, prefix: <ClockCircleOutlined />, color: '#faad14', trend: '+2' },
    { title: '已通过率', value: 92.4, suffix: '%', prefix: <CheckCircleOutlined />, color: '#52c41a', trend: '+0.5%' },
    { title: '活跃用户', value: 450, prefix: <UserOutlined />, color: '#722ed1', trend: '+15%' },
  ];

  const chartData = [
    { name: '周一', value: 45 },
    { name: '周二', value: 52 },
    { name: '周三', value: 38 },
    { name: '周四', value: 65 },
    { name: '周五', value: 48 },
    { name: '周六', value: 15 },
    { name: '周日', value: 10 },
  ];

  const pieData = [
    { name: '部门会议', value: 400 },
    { name: '全员大会', value: 300 },
    { name: '外部沟通', value: 300 },
    { name: '面试/培训', value: 200 },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  const handleRetry = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setShowError(false);
    }, 1500);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="dashboard-data-center" style={{ padding: '0 0 24px 0' }}>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* 12列网格布局 */}
        <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
          {stats.map((stat, index) => (
            <Col xs={24} sm={12} lg={6} key={index}>
              <motion.div variants={itemVariants}>
                <Card variant="borderless" hoverable style={{ boxShadow: 'var(--shadow-sm)' }}>
                  <Statistic
                    title={
                      <Space>
                        <span style={{ color: stat.color }}>{stat.prefix}</span>
                        <span>{stat.title}</span>
                      </Space>
                    }
                    value={stat.value}
                    suffix={stat.suffix}
                    valueStyle={{ color: 'var(--text-primary)', fontWeight: 600 }}
                  />
                  <div style={{ marginTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text type="secondary" style={{ fontSize: 12 }}>同期对比</Text>
                    <Text type="success" style={{ fontSize: 12 }}>
                      <RiseOutlined /> {stat.trend}
                    </Text>
                  </div>
                </Card>
              </motion.div>
            </Col>
          ))}
        </Row>

        {/* 错误处理示例 */}
        {showError && (
          <Alert
            title="数据加载异常"
            description="由于网络波动,部分实时会议室状态查询失败。请重试以重新同步。"
            type="error"
            showIcon
            action={
              <Button size="small" type="primary" onClick={handleRetry} loading={loading}>
                重试同步
              </Button>
            }
            style={{ marginBottom: 24 }}
          />
        )}

        <Row gutter={[24, 24]}>
          {/* 主图表 - 8列 */}
          <Col xs={24} lg={16}>
            <motion.div variants={itemVariants}>
              <Card 
                title={
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Space>
                      <RiseOutlined style={{ color: 'var(--brand-primary)' }} />
                      <span>预订趋势分析</span>
                    </Space>
                    <Select defaultValue="week" size="small" style={{ width: 100 }}>
                      <Select.Option value="week">本周</Select.Option>
                      <Select.Option value="month">本月</Select.Option>
                    </Select>
                  </div>
                }
                variant="borderless"
                style={{ height: '100%', boxShadow: 'var(--shadow-sm)' }}
              >
                <div style={{ height: 300, width: '100%' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--brand-primary)" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="var(--brand-primary)" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-secondary)' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-secondary)' }} />
                      <ReTooltip 
                        contentStyle={{ 
                          backgroundColor: 'var(--card-bg)', 
                          borderColor: 'var(--border-color)',
                          color: 'var(--text-primary)'
                        }}
                      />
                      <Area type="monotone" dataKey="value" stroke="var(--brand-primary)" fillOpacity={1} fill="url(#colorValue)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </motion.div>
          </Col>

          {/* 饼图 - 4列 */}
          <Col xs={24} lg={8}>
            <motion.div variants={itemVariants}>
              <Card 
                title="会议类型分布" 
                variant="borderless"
                style={{ height: '100%', boxShadow: 'var(--shadow-sm)' }}
              >
                <div style={{ height: 300, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <ReTooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
                    {pieData.map((d, i) => (
                      <Space key={i} size={4}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS[i] }} />
                        <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{d.name}</span>
                      </Space>
                    ))}
                  </div>
                </div>
              </Card>
            </motion.div>
          </Col>
        </Row>

        {/* 底部详细数据 */}
        <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
          <Col span={24}>
            <motion.div variants={itemVariants}>
              <Card 
                title={
                  <Space>
                    <FireOutlined style={{ color: '#ff4d4f' }} />
                    <span>热门会议室看板</span>
                  </Space>
                }
                variant="borderless"
                style={{ boxShadow: 'var(--shadow-sm)' }}
              >
                <Row gutter={[16, 16]}>
                  {[1, 2, 3, 4].map(i => (
                    <Col xs={24} sm={12} lg={6} key={i}>
                      <Card size="small" style={{ background: 'var(--backgroundColor)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                          <Space>
                            <Avatar shape="square" icon={<CalendarOutlined />} style={{ backgroundColor: 'var(--brand-primary)' }} />
                            <div>
                              <Text strong>{i + 300}会议室</Text>
                              <br />
                              <Text type="secondary" style={{ fontSize: 12 }}>容纳 1{i} 人</Text>
                            </div>
                          </Space>
                          <Badge status={i % 2 === 0 ? 'success' : 'processing'} text={i % 2 === 0 ? '空闲' : '占用'} />
                        </div>
                        <Progress percent={i * 20} size="small" strokeColor={i * 20 > 80 ? '#ff4d4f' : 'var(--brand-primary)'} />
                        <div style={{ marginTop: 8 }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>今日预订率: {i * 20}%</Text>
                        </div>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </Card>
            </motion.div>
          </Col>
        </Row>
      </motion.div>

      {/* 调试按钮 - 仅用于演示触发错误 */}
      <div style={{ position: 'fixed', bottom: 24, left: 24, zIndex: 10 }}>
        <Button 
          icon={<ExclamationCircleOutlined />} 
          onClick={() => setShowError(true)}
          size="small"
          type="text"
          style={{ opacity: 0.3 }}
        >
          模拟异常
        </Button>
      </div>
    </div>
  );
};