import React, { useState, useEffect, useMemo } from 'react';
import {
  Card,
  Row,
  Col,
  Select,
  Button,
  Space,
  Statistic,
  Table,
  Modal,
  Empty,
  Spin,
  Tag,
  Radio,
} from 'antd';
import {
  ReloadOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  TeamOutlined,
  HomeOutlined,
  FullscreenOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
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
} from 'recharts';
import { ChartContainer } from '../../components/dashboard/ChartContainer';
import { MeetingMetricCard } from '../../components/dashboard/MeetingMetricCard';

// 模拟数据生成
const generateMockData = () => {
  // 核心指标数据
  const metrics = {
    totalMeetings: { value: 1248, change: 12.5, trend: 'up' },
    avgDuration: { value: 45, change: -3.2, trend: 'down' },
    totalParticipants: { value: 3267, change: 8.7, trend: 'up' },
    roomUtilization: { value: 67.8, change: 5.3, trend: 'up' },
  };

  // 会议时长趋势数据（近7天）
  const durationTrend = [
    { date: '03-01', avgDuration: 42, meetingCount: 156 },
    { date: '03-02', avgDuration: 48, meetingCount: 178 },
    { date: '03-03', avgDuration: 45, meetingCount: 189 },
    { date: '03-04', avgDuration: 51, meetingCount: 167 },
    { date: '03-05', avgDuration: 43, meetingCount: 203 },
    { date: '03-06', avgDuration: 46, meetingCount: 198 },
    { date: '03-07', avgDuration: 45, meetingCount: 157 },
  ];

  // 热门会议室排行
  const topRooms = [
    { name: '多功能会议室A', bookingCount: 89, utilizationRate: 85 },
    { name: '行政会议室', bookingCount: 76, utilizationRate: 78 },
    { name: '培训室B', bookingCount: 68, utilizationRate: 72 },
    { name: '小型讨论室1', bookingCount: 64, utilizationRate: 68 },
    { name: '视频会议室', bookingCount: 57, utilizationRate: 65 },
  ];

  // 部门会议统计
  const departmentStats = [
    { id: 'tech', name: '技术部', value: 389, color: '#1890ff' },
    { id: 'market', name: '市场部', value: 267, color: '#52c41a' },
    { id: 'admin', name: '行政部', value: 198, color: '#faad14' },
    { id: 'finance', name: '财务部', value: 145, color: '#722ed1' },
    { id: 'hr', name: '人力资源部', value: 123, color: '#eb2f96' },
    { id: 'other', name: '其他', value: 126, color: '#13c2c2' },
  ];

  // 参会人活跃度排行
  const activeParticipants = [
    { id: 1, name: '张三', department: '技术部', meetingCount: 45, totalHours: 78 },
    { id: 2, name: '李四', department: '市场部', meetingCount: 42, totalHours: 72 },
    { id: 3, name: '王五', department: '行政部', meetingCount: 38, totalHours: 65 },
    { id: 4, name: '赵六', department: '技术部', meetingCount: 36, totalHours: 61 },
    { id: 5, name: '孙七', department: '财务部', meetingCount: 34, totalHours: 58 },
    { id: 6, name: '周八', department: '市场部', meetingCount: 32, totalHours: 55 },
    { id: 7, name: '吴九', department: '技术部', meetingCount: 30, totalHours: 52 },
    { id: 8, name: '郑十', department: '人力资源部', meetingCount: 28, totalHours: 48 },
    { id: 9, name: '陈十一', department: '技术部', meetingCount: 26, totalHours: 45 },
    { id: 10, name: '刘十二', department: '行政部', meetingCount: 24, totalHours: 42 },
  ];

  // 会议室利用率热力图数据
  const heatmapData = generateHeatmapData();

  return {
    metrics,
    durationTrend,
    topRooms,
    departmentStats,
    activeParticipants,
    heatmapData,
  };
};

// 生成热力图数据
const generateHeatmapData = () => {
  const rooms = ['会议室A', '会议室B', '会议室C', '培训室', '讨论室'];
  const timeSlots = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];
  
  const data = [];
  rooms.forEach((room, roomIndex) => {
    timeSlots.forEach((time, timeIndex) => {
      data.push({
        room,
        time,
        value: Math.floor(Math.random() * 100),
      });
    });
  });
  
  return data;
};

export const AnalyticsOverviewPage = () => {
  const [loading, setLoading] = useState(false);
  const [timeRange, setTimeRange] = useState('week');
  const [department, setDepartment] = useState(null);
  const [data, setData] = useState(generateMockData());
  const [fullscreenChart, setFullscreenChart] = useState(null);

  // 加载数据
  const loadData = async () => {
    setLoading(true);
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 800));
      setData(generateMockData());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [timeRange, department]);

  // 热力图颜色映射
  const getHeatmapColor = (value) => {
    if (value >= 80) return '#f5222d';
    if (value >= 60) return '#faad14';
    if (value >= 40) return '#52c41a';
    return '#1890ff';
  };

  // 参会人排行表格列
  const participantColumns = [
    {
      title: '排名',
      dataIndex: 'id',
      key: 'rank',
      width: 80,
      render: (id) => (
        <Space>
          {id <= 3 && <TrophyOutlined style={{ color: id === 1 ? '#ffd700' : id === 2 ? '#c0c0c0' : '#cd7f32' }} />}
          <span className="font-medium">#{id}</span>
        </Space>
      ),
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      width: 120,
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department',
      width: 120,
      render: (dept) => <Tag color="blue">{dept}</Tag>,
    },
    {
      title: '参会次数',
      dataIndex: 'meetingCount',
      key: 'meetingCount',
      width: 100,
      sorter: (a, b) => a.meetingCount - b.meetingCount,
    },
    {
      title: '累计时长(h)',
      dataIndex: 'totalHours',
      key: 'totalHours',
      width: 120,
      sorter: (a, b) => a.totalHours - b.totalHours,
    },
  ];

  return (
    <div style={{ padding: 24, background: 'var(--background-color)', minHeight: '100vh' }}>
      {/* 顶部筛选器 */}
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16} align="middle">
          <Col flex="auto">
            <Space size="middle">
              <Radio.Group value={timeRange} onChange={(e) => setTimeRange(e.target.value)} buttonStyle="solid">
                <Radio.Button value="today">今天</Radio.Button>
                <Radio.Button value="week">本周</Radio.Button>
                <Radio.Button value="month">本月</Radio.Button>
                <Radio.Button value="quarter">本季度</Radio.Button>
              </Radio.Group>
              <Select
                placeholder="选择部门"
                style={{ width: 180 }}
                value={department}
                onChange={setDepartment}
                allowClear
              >
                <Select.Option value="tech">技术部</Select.Option>
                <Select.Option value="market">市场部</Select.Option>
                <Select.Option value="admin">行政部</Select.Option>
                <Select.Option value="finance">财务部</Select.Option>
                <Select.Option value="hr">人力资源部</Select.Option>
              </Select>
            </Space>
          </Col>
          <Col>
            <Button
              icon={<ReloadOutlined />}
              onClick={loadData}
              loading={loading}
            >
              刷新数据
            </Button>
          </Col>
        </Row>
      </Card>

      <Spin spinning={loading}>
        {/* 第一行：核心指标卡片 */}
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={12} lg={6}>
            <MeetingMetricCard
              title="会议总数"
              value={data.metrics.totalMeetings.value}
              unit="场"
              trend={{ value: data.metrics.totalMeetings.change, direction: data.metrics.totalMeetings.trend }}
              description="较上周"
              icon={<CalendarOutlined />}
              color="#1890ff"
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <MeetingMetricCard
              title="平均时长"
              value={data.metrics.avgDuration.value}
              unit="分钟"
              trend={{ value: data.metrics.avgDuration.change, direction: data.metrics.avgDuration.trend }}
              description="较上周"
              icon={<ClockCircleOutlined />}
              color="#52c41a"
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <MeetingMetricCard
              title="参会总人次"
              value={data.metrics.totalParticipants.value}
              unit="人次"
              trend={{ value: data.metrics.totalParticipants.change, direction: data.metrics.totalParticipants.trend }}
              description="较上周"
              icon={<TeamOutlined />}
              color="#faad14"
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <MeetingMetricCard
              title="会议室利用率"
              value={data.metrics.roomUtilization.value}
              unit="%"
              trend={{ value: data.metrics.roomUtilization.change, direction: data.metrics.roomUtilization.trend }}
              description="较上周"
              icon={<HomeOutlined />}
              color="#722ed1"
            />
          </Col>
        </Row>

        {/* 第二行：会议时长趋势 */}
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col xs={24} lg={24}>
            <ChartContainer
              title="会议时长分布趋势"
              loading={loading}
              extra={
                <Button
                  type="text"
                  icon={<FullscreenOutlined />}
                  onClick={() => setFullscreenChart('duration')}
                />
              }
            >
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={data.durationTrend}>
                  <defs>
                    <linearGradient id="colorDuration" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1890ff" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#1890ff" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="avgDuration"
                    stroke="#1890ff"
                    fillOpacity={1}
                    fill="url(#colorDuration)"
                    name="平均时长(分钟)"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="meetingCount"
                    stroke="#52c41a"
                    name="会议数量"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          </Col>
        </Row>

        {/* 第三行：热门会议室排行 */}
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col xs={24}>
            <ChartContainer
              title="热门会议室排行榜"
              loading={loading}
              extra={
                <Button
                  type="text"
                  icon={<FullscreenOutlined />}
                  onClick={() => setFullscreenChart('topRooms')}
                />
              }
            >
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.topRooms} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={120} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="bookingCount" fill="#1890ff" name="预订次数" />
                  <Bar dataKey="utilizationRate" fill="#52c41a" name="利用率(%)" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </Col>
        </Row>

        {/* 第四行：部门统计 + 参会人排行 */}
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col xs={24} lg={12}>
            <ChartContainer
              title="部门会议统计"
              loading={loading}
              extra={
                <Button
                  type="text"
                  icon={<FullscreenOutlined />}
                  onClick={() => setFullscreenChart('department')}
                />
              }
            >
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={data.departmentStats}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {data.departmentStats.map((entry) => (
                      <Cell key={entry.id} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </Col>
          <Col xs={24} lg={12}>
            <ChartContainer
              title="参会人活跃度排行 Top 10"
              loading={loading}
            >
              <Table
                columns={participantColumns}
                dataSource={data.activeParticipants}
                rowKey="id"
                pagination={false}
                size="small"
                scroll={{ y: 280 }}
              />
            </ChartContainer>
          </Col>
        </Row>
      </Spin>

      {/* 全屏图表 Modal */}
      <Modal
        title={
          fullscreenChart === 'duration' ? '会议时长分布趋势' :
          fullscreenChart === 'topRooms' ? '热门会议室排行榜' :
          fullscreenChart === 'department' ? '部门会议统计' : ''
        }
        open={!!fullscreenChart}
        onCancel={() => setFullscreenChart(null)}
        footer={null}
        width="90%"
        style={{ top: 20 }}
      >
        <div style={{ height: '70vh' }}>
          {fullscreenChart === 'duration' && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.durationTrend}>
                <defs>
                  <linearGradient id="colorDuration2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1890ff" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#1890ff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="avgDuration"
                  stroke="#1890ff"
                  fillOpacity={1}
                  fill="url(#colorDuration2)"
                  name="平均时长(分钟)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="meetingCount"
                  stroke="#52c41a"
                  name="会议数量"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
          {fullscreenChart === 'topRooms' && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.topRooms} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={150} />
                <Tooltip />
                <Legend />
                <Bar dataKey="bookingCount" fill="#1890ff" name="预订次数" />
                <Bar dataKey="utilizationRate" fill="#52c41a" name="利用率(%)" />
              </BarChart>
            </ResponsiveContainer>
          )}
          {fullscreenChart === 'department' && (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.departmentStats}
                  cx="50%"
                  cy="50%"
                  labelLine={true}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={200}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {data.departmentStats.map((entry) => (
                    <Cell key={entry.id} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </Modal>
    </div>
  );
};