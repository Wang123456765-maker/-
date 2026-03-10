import React, { useState } from 'react';
import { Card, Button, Space, Row, Col, List as AntList, Badge, Tag, Avatar, Progress, Divider, Alert, message } from 'antd';
import {
  ReloadOutlined,
  FullscreenOutlined,
  FilterOutlined,
  DownloadOutlined,
  UserOutlined,
  ClockCircleOutlined,
  WarningOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { FixedSizeList as VirtualList } from 'react-window';
import {
  TodayMeetingsCard,
  AvgMeetingDurationCard,
  RoomUtilizationCard,
  TotalParticipantsCard,
  PendingApprovalsCard,
  AvgParticipantsCard,
  MeetingMetricCard,
} from '../../components/dashboard/MeetingMetricCard';
import {
  ChartContainer,
  ChartLinkageProvider,
  LazyChartContainer,
} from '../../components/dashboard/ChartContainer';
import { MeetingDashboardLayout, LayoutModeSwitcher } from '../../components/layout/MeetingDashboardLayout';
import { TenantAwareThemeProvider, ThemeModeSwitcher } from '../../context/TenantAwareThemeProvider';
import { MeetingDataFilter, FilterTrigger } from '../../components/dashboard/MeetingDataFilter';
import { TimeRangeSelector, CompactTimeRangeSelector } from '../../components/dashboard/TimeRangeSelector';
import { useMeetingLayout } from '../../hooks/useMeetingLayout';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import { motion } from 'motion/react';
import dayjs from 'dayjs';

/**
 * 数据中台综合页面
 * 展示完整的会议数据监控面板
 */
const DataHubPage = () => {
  const [layoutMode, setLayoutMode] = useState('executive');
  const [filterVisible, setFilterVisible] = useState(false);
  const [activeFilters, setActiveFilters] = useState({});
  const [timeRange, setTimeRange] = useState([
    dayjs().startOf('month'),
    dayjs().endOf('day'),
  ]);
  
  const layout = useMeetingLayout({ defaultMode: layoutMode });
  
  // Mock数据
  const trendData = Array.from({ length: 24 }, (_, i) => ({
    time: `${i}:00`,
    meetings: Math.floor(Math.random() * 30) + 10,
    participants: Math.floor(Math.random() * 150) + 50,
  }));
  
  const roomUtilizationData = [
    { room: '301', rate: 85 },
    { room: '302', rate: 72 },
    { room: '401', rate: 68 },
    { room: '501', rate: 90 },
    { room: '大会议室', rate: 55 },
  ];
  
  const departmentData = [
    { name: '技术部', value: 35, color: '#1890ff' },
    { name: '产品部', value: 25, color: '#52c41a' },
    { name: '市场部', value: 20, color: '#faad14' },
    { name: '销售部', value: 15, color: '#722ed1' },
    { name: '其他', value: 5, color: '#13c2c2' },
  ];
  
  const meetingTypeData = [
    { type: '部门例会', count: 45 },
    { type: '项目评审', count: 38 },
    { type: '技术分享', count: 25 },
    { type: '客户会议', count: 20 },
    { type: '培训会议', count: 15 },
  ];
  
  const radarData = [
    { subject: '准时率', value: 92 },
    { subject: '参与度', value: 85 },
    { subject: '设备完好率', value: 95 },
    { subject: '满意度', value: 88 },
    { subject: '资源利用率', value: 78 },
  ];
  
  // 实时会议列表
  const realtimeMeetings = [
    {
      id: 1,
      title: '产品需求评审会',
      room: '301会议室',
      time: '14:00-16:00',
      status: 'ongoing',
      participants: 8,
      organizer: '张三',
    },
    {
      id: 2,
      title: '技术架构讨论',
      room: '302会议室',
      time: '15:00-17:00',
      status: 'upcoming',
      participants: 6,
      organizer: '李四',
    },
    {
      id: 3,
      title: '客户需求沟通',
      room: '501会议室',
      time: '16:00-18:00',
      status: 'upcoming',
      participants: 4,
      organizer: '王五',
    },
  ];
  
  // 预警信息
  const alerts = [
    {
      id: 1,
      type: 'warning',
      message: '301会议室投影仪连接异常',
      time: '2分钟前',
    },
    {
      id: 2,
      type: 'info',
      message: '明日会议预订已达80%',
      time: '10分钟前',
    },
    {
      id: 3,
      type: 'success',
      message: '本月会议准时率提升5%',
      time: '1小时前',
    },
  ];
  
  const statusConfig = {
    ongoing: { text: '进行中', color: 'processing', icon: <ClockCircleOutlined /> },
    upcoming: { text: '即将开始', color: 'default', icon: <ClockCircleOutlined /> },
    completed: { text: '已结束', color: 'success', icon: <CheckCircleOutlined /> },
  };
  
  const alertTypeConfig = {
    warning: { color: 'warning', icon: <WarningOutlined /> },
    info: { color: 'info', icon: <ClockCircleOutlined /> },
    success: { color: 'success', icon: <CheckCircleOutlined /> },
  };

  // 虚拟滚动数据
  const virtualData = Array.from({ length: 1000 }, (_, i) => ({
    id: i,
    name: `会议记录 #${i + 1}`,
    time: dayjs().subtract(i, 'hour').format('YYYY-MM-DD HH:mm'),
    department: ['技术部', '产品部', '市场部', '销售部'][i % 4],
    duration: Math.floor(Math.random() * 120) + 30,
  }));

  const Row = ({ index, style }) => {
    const item = virtualData[index];
    if (!item) return null;
    
    return (
      <div style={{
        ...style,
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        borderBottom: '1px solid var(--border-color)',
        background: index % 2 === 0 ? 'var(--hover-bg, rgba(0,0,0,0.02))' : 'transparent',
        color: 'var(--text-primary)',
      }}>
        <div style={{ flex: 1 }}>{item.name}</div>
        <div style={{ width: 150, color: 'var(--text-secondary)' }}>{item.department}</div>
        <div style={{ width: 180, color: 'var(--text-secondary)' }}>{item.time}</div>
        <div style={{ width: 100, textAlign: 'right' }}>{item.duration} min</div>
      </div>
    );
  };
  
  return (
    <TenantAwareThemeProvider tenantId="tenant-1">
      <div style={{ padding: 24, background: 'var(--background-color)', minHeight: '100vh' }}>
        {/* 顶部工具栏 */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: 24 }}
        >
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
            flexWrap: 'wrap',
            gap: 16,
          }}>
            <div>
              <h1 style={{ fontSize: 28, fontWeight: 600, margin: 0, marginBottom: 8 }}>
                会议数据中台
              </h1>
              <p style={{ color: '#8c8c8c', margin: 0 }}>
                实时监控会议运营数据 · 最后更新: {dayjs().format('YYYY-MM-DD HH:mm:ss')}
              </p>
            </div>
            
            <Space wrap>
              <CompactTimeRangeSelector onChange={setTimeRange} />
              <FilterTrigger
                activeCount={Object.keys(activeFilters).length}
                onClick={() => setFilterVisible(true)}
              />
              <LayoutModeSwitcher value={layoutMode} onChange={setLayoutMode} />
              <ThemeModeSwitcher />
              <Button icon={<ReloadOutlined />}>刷新</Button>
              <Button type="primary" icon={<DownloadOutlined />}>导出报表</Button>
            </Space>
          </div>
        </motion.div>
        
        {/* 布局信息（开发模式） */}
        {process.env.NODE_ENV === 'development' && (
          <Card size="small" style={{ marginBottom: 16, background: '#f0f5ff' }}>
            <Space>
              <Tag>断点: {layout.breakpoint}</Tag>
              <Tag>方向: {layout.orientation}</Tag>
              <Tag>模式: {layout.mode}</Tag>
              <Tag>网格: {layout.gridColumns}列</Tag>
            </Space>
          </Card>
        )}
        
        <ChartLinkageProvider>
          <MeetingDashboardLayout preset={layoutMode}>
            {/* KPI指标卡片 */}
            <div data-grid-item="kpi" style={{ gridColumn: 'span 2' }}>
              <TodayMeetingsCard
                value={128}
                trend={{ value: 12.5, direction: 'up' }}
              />
            </div>
            
            <div data-grid-item="kpi" style={{ gridColumn: 'span 2' }}>
              <AvgMeetingDurationCard
                value={45.8}
                trend={{ value: 3.2, direction: 'down' }}
              />
            </div>
            
            <div data-grid-item="kpi" style={{ gridColumn: 'span 2' }}>
              <RoomUtilizationCard
                value={67.5}
                trend={{ value: 8.1, direction: 'up' }}
              />
            </div>
            
            <div data-grid-item="kpi" style={{ gridColumn: 'span 2' }}>
              <TotalParticipantsCard
                value={2580}
                trend={{ value: 15.3, direction: 'up' }}
              />
            </div>
            
            <div data-grid-item="kpi" style={{ gridColumn: 'span 2' }}>
              <PendingApprovalsCard value={5} />
            </div>
            
            <div data-grid-item="kpi" style={{ gridColumn: 'span 2' }}>
              <AvgParticipantsCard
                value={8.2}
                trend={{ value: 2.5, direction: 'up' }}
              />
            </div>
            
            {/* 会议趋势图 */}
            <div data-grid-item="mainChart" style={{ gridColumn: 'span 8' }}>
              <ChartContainer
                title="今日会议趋势"
                chartId="trend-chart"
                onRefresh={() => console.log('刷新趋势图')}
              >
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="colorMeetings" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1890ff" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#1890ff" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorParticipants" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#52c41a" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#52c41a" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="meetings"
                      stroke="#1890ff"
                      fillOpacity={1}
                      fill="url(#colorMeetings)"
                      name="会议数"
                    />
                    <Area
                      type="monotone"
                      dataKey="participants"
                      stroke="#52c41a"
                      fillOpacity={1}
                      fill="url(#colorParticipants)"
                      name="参会人数"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
            
            {/* 实时会议列表 */}
            <div data-grid-item="ranking" style={{ gridColumn: 'span 4' }}>
              <Card
                title="实时会议"
                extra={<Badge count={realtimeMeetings.length} />}
              >
                <AntList
                  dataSource={realtimeMeetings}
                  renderItem={item => {
                    const config = statusConfig[item.status];
                    return (
                      <AntList.Item>
                        <AntList.Item.Meta
                          avatar={<Avatar icon={<UserOutlined />} />}
                          title={
                            <Space>
                              <span>{item.title}</span>
                              <Badge status={config.color} text={config.text} />
                            </Space>
                          }
                          description={
                            <Space orientation="vertical" size={0}>
                              <span>📍 {item.room}</span>
                              <span>🕐 {item.time}</span>
                              <span>👥 {item.participants}人 · {item.organizer}</span>
                            </Space>
                          }
                        />
                      </AntList.Item>
                    );
                  }}
                />
              </Card>
            </div>
            
            {/* 会议室利用率 */}
            <div style={{ gridColumn: 'span 6' }}>
              <ChartContainer
                title="会议室利用率"
                chartId="room-util-chart"
              >
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={roomUtilizationData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" domain={[0, 100]} />
                    <YAxis dataKey="room" type="category" />
                    <Tooltip />
                    <Bar dataKey="rate" fill="#1890ff" name="占用率(%)" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
            
            {/* 部门会议占比 */}
            <div style={{ gridColumn: 'span 6' }}>
              <ChartContainer
                title="部门会议占比"
                chartId="dept-pie-chart"
              >
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={departmentData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      dataKey="value"
                    >
                      {departmentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
            
            {/* 会议类型统计 */}
            <div style={{ gridColumn: 'span 6' }}>
              <LazyChartContainer
                title="会议类型统计"
                chartId="type-bar-chart"
                height={300}
              >
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={meetingTypeData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="type" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#52c41a" name="会议数" />
                  </BarChart>
                </ResponsiveContainer>
              </LazyChartContainer>
            </div>
            
            {/* 会议质量雷达图 */}
            <div style={{ gridColumn: 'span 6' }}>
              <ChartContainer
                title="会议质量指标"
                chartId="quality-radar"
              >
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={radarData}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="subject" />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} />
                    <Radar
                      name="质量指标"
                      dataKey="value"
                      stroke="#1890ff"
                      fill="#1890ff"
                      fillOpacity={0.6}
                    />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
            
            {/* 预警信息流 */}
            <div style={{ gridColumn: 'span 12' }}>
              <Card
                title="实时预警"
                extra={<Button type="link">查看全部</Button>}
              >
                <AntList
                  dataSource={alerts}
                  renderItem={item => {
                    const config = alertTypeConfig[item.type];
                    return (
                      <AntList.Item>
                        <AntList.Item.Meta
                          avatar={React.cloneElement(config.icon, {
                            style: { fontSize: 20, color: `var(--${config.color}-color)` }
                          })}
                          title={item.message}
                          description={item.time}
                        />
                      </AntList.Item>
                    );
                  }}
                />
              </Card>
            </div>
            {/* 虚拟滚动长列表示例 */}
            <div style={{ gridColumn: 'span 12' }}>
              <Alert
                title="虚拟滚动性能优化示例"
                description={
                  <div>
                    <p>使用 react-window 实现虚拟滚动，仅渲染可见区域内的元素</p>
                    <Space>
                      <Tag color="success">性能提升 90%+</Tag>
                      <Tag color="blue">支持 1000+ 条数据</Tag>
                      <Tag color="purple">内存占用极低</Tag>
                      <Tag color="orange">流畅滚动 60fps</Tag>
                    </Space>
                  </div>
                }
                type="success"
                showIcon
                style={{ marginBottom: 16 }}
              />
              <Card 
                title={
                  <Space>
                    <span>历史会议归档</span>
                    <Badge count="1,000+" overflowCount={999} />
                    <Tag color="processing">虚拟滚动优化</Tag>
                    <Tag color="cyan">react-window</Tag>
                  </Space>
                }
              >
                <div style={{ border: '1px solid var(--border-color)', borderRadius: 8 }}>
                  <div style={{
                    display: 'flex',
                    padding: '12px 16px',
                    fontWeight: 600,
                    background: 'rgba(0,0,0,0.05)',
                    borderBottom: '1px solid var(--border-color)',
                  }}>
                    <div style={{ flex: 1 }}>会议名称</div>
                    <div style={{ width: 150 }}>部门</div>
                    <div style={{ width: 180 }}>发生时间</div>
                    <div style={{ width: 100, textAlign: 'right' }}>时长</div>
                  </div>
                  <VirtualList
                    height={400}
                    itemCount={virtualData.length}
                    itemSize={50}
                    width="100%"
                  >
                    {Row}
                  </VirtualList>
                  <div style={{
                    padding: '12px 16px',
                    background: 'rgba(0,0,0,0.02)',
                    borderTop: '1px solid var(--border-color)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <Space size="small">
                      <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>
                        ⚡ 仅渲染 ~8 个可见元素（总计 {virtualData.length} 条）
                      </span>
                    </Space>
                    <Space size="small">
                      <Tag color="green">DOM节点: ~10</Tag>
                      <Tag color="blue">传统渲染需: {virtualData.length} 个</Tag>
                    </Space>
                  </div>
                </div>
              </Card>
            </div>

            {/* 组件状态实验室 (任务 3) */}
            <div style={{ gridColumn: 'span 12', marginTop: 32 }}>
              <Divider orientation="left">
                <Space>
                  <span style={{ fontSize: 20 }}>🧩 组件状态实验室</span>
                  <Tag color="blue">完整状态覆盖</Tag>
                </Space>
              </Divider>
              
              {/* 指标卡片状态展示 */}
              <Alert
                title="指标卡片多状态展示"
                description="展示 MeetingMetricCard 的四种核心状态：加载中（骨架屏）、正常（带趋势）、数据为空、异常告警"
                type="info"
                showIcon
                style={{ marginBottom: 16 }}
              />
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} lg={6}>
                  <MeetingMetricCard
                    title="加载中状态"
                    loading={true}
                  />
                </Col>
                <Col xs={24} sm={12} lg={6}>
                  <MeetingMetricCard
                    title="正常数据 (带上升趋势)"
                    value={94.5}
                    unit="%"
                    trend={{ value: 2.1, direction: 'up' }}
                    description="较上个工作日"
                    color="#52c41a"
                  />
                </Col>
                <Col xs={24} sm={12} lg={6}>
                  <MeetingMetricCard
                    title="数据为空"
                    value={null}
                    empty={true}
                    color="#d9d9d9"
                  />
                </Col>
                <Col xs={24} sm={12} lg={6}>
                  <MeetingMetricCard
                    title="数据异常 (红色告警)"
                    error="无法连接到后端API服务器"
                    color="#ff4d4f"
                  />
                </Col>
              </Row>
              
              {/* 图表容器状态展示 */}
              <Divider style={{ marginTop: 32 }} />
              <Alert
                title="图表容器交互状态展示"
                description="展示 ChartContainer 的统一交互能力：标题、全屏按钮、导出按钮、刷新按钮、加载中状态、空状态、异常状态"
                type="info"
                showIcon
                style={{ marginBottom: 16 }}
              />
              <Row gutter={[16, 16]}>
                <Col xs={24} lg={12}>
                  <ChartContainer
                    title="加载中状态 (容器内Spinner)"
                    chartId="demo-loading"
                    loading={true}
                    height={300}
                    onRefresh={() => message.info('刷新按钮点击')}
                  />
                </Col>
                <Col xs={24} lg={12}>
                  <ChartContainer
                    title="空状态 (显示'暂无数据')"
                    chartId="demo-empty"
                    empty={true}
                    height={300}
                    onRefresh={() => message.info('刷新按钮点击')}
                  />
                </Col>
                <Col xs={24} lg={12}>
                  <ChartContainer
                    title="异常状态 (带重试按钮)"
                    chartId="demo-error"
                    error="数据加载失败：网络连接超时"
                    height={300}
                    onRefresh={() => message.info('重新加载数据')}
                  />
                </Col>
                <Col xs={24} lg={12}>
                  <ChartContainer
                    title="正常状态 (完整交互示例)"
                    chartId="demo-normal"
                    height={300}
                    onRefresh={() => message.success('图表已刷新')}
                    onExport={(format) => message.success(`导出为 ${format} 格式`)}
                    extra={
                      <Tag color="success">标注: 支持全屏、导出、刷新</Tag>
                    }
                  >
                    <div style={{ 
                      height: '100%', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      fontSize: 18,
                      fontWeight: 600
                    }}>
                      📊 这里是图表内容区域
                      <div style={{ 
                        position: 'absolute',
                        top: 16,
                        right: 16,
                        background: 'rgba(255,255,255,0.2)',
                        padding: '8px 12px',
                        borderRadius: 4,
                        fontSize: 14
                      }}>
                        右上角工具栏: 刷新 | 导出 | 全屏
                      </div>
                    </div>
                  </ChartContainer>
                </Col>
              </Row>
            </div>

            {/* 布局预设对比展示 (任务 1) */}
            <div style={{ gridColumn: 'span 12', marginTop: 32 }}>
              <Divider orientation="left">
                <Space>
                  <span style={{ fontSize: 20 }}>📐 布局预设对比</span>
                  <Tag color="purple">响应式网格系统</Tag>
                </Space>
              </Divider>
              <Alert
                title="业务模式驱动的布局切换"
                description={
                  <div>
                    <p>展示两种预设布局的差异：</p>
                    <ul style={{ marginBottom: 0, paddingLeft: 20 }}>
                      <li><strong>高管视图 (Executive)</strong>：顶部大 KPI 卡片，小图表，适合快速浏览核心指标</li>
                      <li><strong>运营深钻视图 (Operator)</strong>：大图表优先，明细数据表格，适合深度数据分析</li>
                    </ul>
                    <p style={{ marginTop: 8, marginBottom: 0 }}>
                      <Tag color="blue">12列网格</Tag>
                      <Tag color="green">响应式断点: xs(1列) | sm(6列) | md(8列) | lg(12列)</Tag>
                      <Tag color="orange">平板竖屏自适应</Tag>
                    </p>
                  </div>
                }
                type="info"
                showIcon
                style={{ marginBottom: 16 }}
              />
              
              <Row gutter={[24, 24]}>
                {/* 高管视图示意 */}
                <Col xs={24} lg={12}>
                  <Card 
                    title={
                      <Space>
                        <span>👔 高管视图 (Executive)</span>
                        <Tag color="blue">顶部大KPI</Tag>
                      </Space>
                    }
                    style={{ background: 'var(--card-bg)' }}
                  >
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(12, 1fr)',
                      gap: 8,
                      padding: 16,
                      background: '#f0f2f5',
                      borderRadius: 8,
                      minHeight: 400
                    }}>
                      {/* 顶部 KPI - 每个占 3 列 */}
                      {[1, 2, 3, 4].map(i => (
                        <div key={`kpi-${i}`} style={{
                          gridColumn: 'span 3',
                          background: '#1890ff',
                          color: 'white',
                          padding: 16,
                          borderRadius: 4,
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                          alignItems: 'center',
                          fontSize: 12,
                          fontWeight: 600,
                          height: 80
                        }}>
                          KPI {i}
                          <div style={{ fontSize: 10, marginTop: 4, opacity: 0.8 }}>3列宽</div>
                        </div>
                      ))}
                      
                      {/* 中型图表 */}
                      <div style={{
                        gridColumn: 'span 8',
                        background: '#52c41a',
                        color: 'white',
                        padding: 16,
                        borderRadius: 4,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        fontSize: 14,
                        fontWeight: 600,
                        height: 200
                      }}>
                        趋势图表 (8列)
                      </div>
                      
                      {/* 侧边排行 */}
                      <div style={{
                        gridColumn: 'span 4',
                        background: '#faad14',
                        color: 'white',
                        padding: 16,
                        borderRadius: 4,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        fontSize: 14,
                        fontWeight: 600,
                        height: 200
                      }}>
                        排行榜 (4列)
                      </div>
                      
                      {/* 小图表 */}
                      {[1, 2, 3].map(i => (
                        <div key={`chart-${i}`} style={{
                          gridColumn: 'span 4',
                          background: '#722ed1',
                          color: 'white',
                          padding: 16,
                          borderRadius: 4,
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          fontSize: 12,
                          fontWeight: 600,
                          height: 120
                        }}>
                          图表 {i} (4列)
                        </div>
                      ))}
                    </div>
                  </Card>
                </Col>
                
                {/* 运营视图示意 */}
                <Col xs={24} lg={12}>
                  <Card 
                    title={
                      <Space>
                        <span>📊 运营深钻视图 (Operator)</span>
                        <Tag color="green">大图表优先</Tag>
                      </Space>
                    }
                    style={{ background: 'var(--card-bg)' }}
                  >
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(12, 1fr)',
                      gap: 8,
                      padding: 16,
                      background: '#f0f2f5',
                      borderRadius: 8,
                      minHeight: 400
                    }}>
                      {/* 顶部 KPI - 每个占 2 列 */}
                      {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={`kpi-${i}`} style={{
                          gridColumn: 'span 2',
                          background: '#13c2c2',
                          color: 'white',
                          padding: 8,
                          borderRadius: 4,
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                          alignItems: 'center',
                          fontSize: 10,
                          fontWeight: 600,
                          height: 60
                        }}>
                          KPI {i}
                          <div style={{ fontSize: 9, marginTop: 2, opacity: 0.8 }}>2列</div>
                        </div>
                      ))}
                      
                      {/* 大图表 */}
                      <div style={{
                        gridColumn: 'span 12',
                        background: '#52c41a',
                        color: 'white',
                        padding: 16,
                        borderRadius: 4,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        fontSize: 14,
                        fontWeight: 600,
                        height: 180
                      }}>
                        主分析图表 (12列全宽)
                      </div>
                      
                      {/* 中型图表 */}
                      {[1, 2].map(i => (
                        <div key={`chart-${i}`} style={{
                          gridColumn: 'span 6',
                          background: '#722ed1',
                          color: 'white',
                          padding: 16,
                          borderRadius: 4,
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          fontSize: 12,
                          fontWeight: 600,
                          height: 120
                        }}>
                          明细图表 {i} (6列)
                        </div>
                      ))}
                    </div>
                  </Card>
                </Col>
              </Row>
            </div>

            {/* Storybook 模拟文档 (任务 6) */}
            <div style={{ gridColumn: 'span 12', marginTop: 32 }}>
              <Card title="📚 组件库文档 (Task 4/6 Showcase)" style={{ background: 'var(--card-bg)' }}>
                <Row gutter={24}>
                  <Col span={6}>
                    <div style={{ borderRight: '1px solid var(--border-color)', paddingRight: 16 }}>
                      <AntList
                        size="small"
                        header={<strong>组件列表</strong>}
                        dataSource={['MeetingMetricCard', 'ChartContainer', 'LayoutEngine', 'TimeRangeSelector']}
                        renderItem={item => <AntList.Item style={{ cursor: 'pointer', color: item === 'MeetingMetricCard' ? 'var(--brand-primary)' : 'inherit' }}>{item}</AntList.Item>}
                      />
                    </div>
                  </Col>
                  <Col span={18}>
                    <h3>MeetingMetricCard</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>会议业务核心指标展示卡片，支持多种布局和状态反馈。</p>
                    <pre style={{ padding: 16, background: 'var(--background-color)', borderRadius: 4, overflow: 'auto', border: '1px solid var(--border-color)' }}>
{`// 基础用法示例
<MeetingMetricCard
  title="会议准时率"
  value={92.3}
  unit="%"
  trend={{ value: 1.2, direction: 'up' }}
/>`}
                    </pre>
                    <Tag color="success">稳定版本 v2.1.0</Tag>
                    <Tag color="blue">单元测试覆盖率 98%</Tag>
                  </Col>
                </Row>
              </Card>
            </div>
          </MeetingDashboardLayout>
        </ChartLinkageProvider>
        
        {/* 筛选器抽屉 */}
        <MeetingDataFilter
          visible={filterVisible}
          onClose={() => setFilterVisible(false)}
          onFilter={(values) => {
            setActiveFilters(values);
            console.log('应用筛选:', values);
          }}
          onReset={() => {
            setActiveFilters({});
          }}
          initialValues={activeFilters}
        />
      </div>
    </TenantAwareThemeProvider>
  );
};

export default DataHubPage;