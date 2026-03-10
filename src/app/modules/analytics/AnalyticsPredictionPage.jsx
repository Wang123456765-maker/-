import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Select,
  Button,
  Space,
  Progress,
  Skeleton,
  Empty,
  Modal,
  Tag,
  Statistic,
} from 'antd';
import {
  ReloadOutlined,
  HomeOutlined,
  FullscreenOutlined,
  ClockCircleOutlined,
  TeamOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from '@ant-design/icons';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';

// 生成预测数据
const generatePredictionData = () => {
  const rooms = [
    { id: 1, name: '多功能会议室A', capacity: 20, type: '大型' },
    { id: 2, name: '行政会议室', capacity: 12, type: '中型' },
    { id: 3, name: '培训室B', capacity: 30, type: '大型' },
    { id: 4, name: '小型讨论室1', capacity: 6, type: '小型' },
    { id: 5, name: '小型讨论室2', capacity: 6, type: '小型' },
    { id: 6, name: '视频会议室', capacity: 8, type: '小型' },
    { id: 7, name: '董事会议室', capacity: 15, type: '中型' },
    { id: 8, name: '培训室A', capacity: 25, type: '大型' },
  ];

  return rooms.map(room => {
    // 生成未来7天的预测数据
    const weeklyTrend = Array.from({ length: 7 }, (_, i) => ({
      day: `周${['一', '二', '三', '四', '五', '六', '日'][i]}`,
      utilization: Math.floor(Math.random() * 40) + 50, // 50-90%
      bookingCount: Math.floor(Math.random() * 8) + 2,
    }));

    const avgUtilization = Math.floor(
      weeklyTrend.reduce((sum, d) => sum + d.utilization, 0) / 7
    );

    return {
      ...room,
      avgUtilization,
      weeklyTrend,
      peakDay: weeklyTrend.reduce((max, d) => 
        d.utilization > max.utilization ? d : max
      ),
      lowDay: weeklyTrend.reduce((min, d) => 
        d.utilization < min.utilization ? d : min
      ),
    };
  });
};

// 预测卡片组件
const PredictionCard = ({ room, onExpand }) => {
  const getUtilizationColor = (rate) => {
    if (rate >= 80) return '#f5222d';
    if (rate >= 60) return '#faad14';
    if (rate >= 40) return '#52c41a';
    return '#1890ff';
  };

  const getUtilizationStatus = (rate) => {
    if (rate >= 80) return 'exception';
    if (rate >= 60) return 'active';
    return 'success';
  };

  return (
    <Card
      hoverable
      onClick={onExpand}
      style={{ height: '100%' }}
    >
      <div style={{ marginBottom: 16 }}>
        <Space>
          <HomeOutlined style={{ fontSize: 20, color: '#1890ff' }} />
          <span style={{ fontSize: 16, fontWeight: 600 }}>{room.name}</span>
        </Space>
        <div style={{ marginTop: 8 }}>
          <Space>
            <Tag color="blue">{room.type}</Tag>
            <Tag icon={<TeamOutlined />}>{room.capacity}人</Tag>
          </Space>
        </div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <div style={{ marginBottom: 8, display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#666' }}>未来一周平均利用率</span>
          <span style={{ fontSize: 20, fontWeight: 600, color: getUtilizationColor(room.avgUtilization) }}>
            {room.avgUtilization}%
          </span>
        </div>
        <Progress
          percent={room.avgUtilization}
          strokeColor={getUtilizationColor(room.avgUtilization)}
          status={getUtilizationStatus(room.avgUtilization)}
          showInfo={false}
        />
      </div>

      <div style={{ height: 80 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={room.weeklyTrend}>
            <Line
              type="monotone"
              dataKey="utilization"
              stroke={getUtilizationColor(room.avgUtilization)}
              strokeWidth={2}
              dot={false}
            />
            <Tooltip />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #f0f0f0' }}>
        <Row gutter={8}>
          <Col span={12}>
            <div style={{ fontSize: 12, color: '#999' }}>高峰时段</div>
            <div style={{ fontSize: 14, fontWeight: 500 }}>
              {room.peakDay.day} {room.peakDay.utilization}%
            </div>
          </Col>
          <Col span={12}>
            <div style={{ fontSize: 12, color: '#999' }}>低谷时段</div>
            <div style={{ fontSize: 14, fontWeight: 500 }}>
              {room.lowDay.day} {room.lowDay.utilization}%
            </div>
          </Col>
        </Row>
      </div>
    </Card>
  );
};

export const AnalyticsPredictionPage = () => {
  const [loading, setLoading] = useState(false);
  const [predictionRange, setPredictionRange] = useState('week');
  const [selectedRooms, setSelectedRooms] = useState(null);
  const [roomType, setRoomType] = useState(null);
  const [data, setData] = useState([]);
  const [expandedRoom, setExpandedRoom] = useState(null);

  // 加载预测数据
  const loadData = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setData(generatePredictionData());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [predictionRange, selectedRooms, roomType]);

  // 筛选数据
  const filteredData = data.filter(room => {
    if (roomType && room.type !== roomType) return false;
    if (selectedRooms && !selectedRooms.includes(room.id)) return false;
    return true;
  });

  // 计算整体预测摘要
  const summary = {
    avgUtilization: filteredData.length > 0
      ? Math.floor(filteredData.reduce((sum, r) => sum + r.avgUtilization, 0) / filteredData.length)
      : 0,
    highUtilizationRooms: filteredData.filter(r => r.avgUtilization >= 80).length,
    peakDay: (() => {
      const dayCounts = {};
      filteredData.forEach(room => {
        const day = room.peakDay.day;
        dayCounts[day] = (dayCounts[day] || 0) + 1;
      });
      const maxDay = Object.entries(dayCounts).sort((a, b) => b[1] - a[1])[0];
      return maxDay ? maxDay[0] : '-';
    })(),
  };

  return (
    <div style={{ padding: 24, background: 'var(--background-color)', minHeight: '100vh' }}>
      {/* 顶部筛选器 */}
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16} align="middle">
          <Col flex="auto">
            <Space size="middle">
              <Select
                placeholder="预测时间范围"
                style={{ width: 180 }}
                value={predictionRange}
                onChange={setPredictionRange}
              >
                <Select.Option value="week">未来一周</Select.Option>
                <Select.Option value="2weeks">未来两周</Select.Option>
                <Select.Option value="month">未来一月</Select.Option>
              </Select>
              <Select
                placeholder="会议室类型"
                style={{ width: 150 }}
                value={roomType}
                onChange={setRoomType}
                allowClear
              >
                <Select.Option value="大型">大型会议室</Select.Option>
                <Select.Option value="中型">中型会议室</Select.Option>
                <Select.Option value="小型">小型会议室</Select.Option>
              </Select>
              <Select
                mode="multiple"
                placeholder="选择会议室"
                style={{ width: 280 }}
                value={selectedRooms}
                onChange={setSelectedRooms}
                allowClear
                maxTagCount={2}
              >
                {data.map(room => (
                  <Select.Option key={room.id} value={room.id}>
                    {room.name}
                  </Select.Option>
                ))}
              </Select>
            </Space>
          </Col>
          <Col>
            <Button
              icon={<ReloadOutlined />}
              onClick={loadData}
              loading={loading}
            >
              刷新预测
            </Button>
          </Col>
        </Row>
      </Card>

      {/* 预测摘要 */}
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          <Col xs={24} sm={8}>
            <Statistic
              title="整体平均预测利用率"
              value={summary.avgUtilization}
              suffix="%"
              valueStyle={{ color: summary.avgUtilization >= 80 ? '#f5222d' : '#1890ff' }}
              prefix={<ClockCircleOutlined />}
            />
          </Col>
          <Col xs={24} sm={8}>
            <Statistic
              title="高利用率会议室"
              value={summary.highUtilizationRooms}
              suffix="间"
              valueStyle={{ color: '#faad14' }}
              prefix={<HomeOutlined />}
            />
          </Col>
          <Col xs={24} sm={8}>
            <div>
              <div style={{ color: '#666', fontSize: 14, marginBottom: 8 }}>预测高峰时段</div>
              <div style={{ fontSize: 24, fontWeight: 600, color: '#52c41a' }}>
                {summary.peakDay}
              </div>
              <div style={{ color: '#999', fontSize: 12, marginTop: 4 }}>
                建议提前规划预订
              </div>
            </div>
          </Col>
        </Row>
      </Card>

      {/* 预测卡片网格 */}
      {loading ? (
        <Row gutter={[16, 16]}>
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Col xs={24} sm={12} lg={8} xl={6} key={i}>
              <Card>
                <Skeleton active />
              </Card>
            </Col>
          ))}
        </Row>
      ) : filteredData.length === 0 ? (
        <Card>
          <Empty description="暂无预测数据" />
        </Card>
      ) : (
        <Row gutter={[16, 16]}>
          {filteredData.map(room => (
            <Col xs={24} sm={12} lg={8} xl={6} key={room.id}>
              <PredictionCard
                room={room}
                onExpand={() => setExpandedRoom(room)}
              />
            </Col>
          ))}
        </Row>
      )}

      {/* 详细预测弹窗 */}
      <Modal
        title={
          <Space>
            <HomeOutlined />
            <span>{expandedRoom?.name} - 详细预测</span>
          </Space>
        }
        open={!!expandedRoom}
        onCancel={() => setExpandedRoom(null)}
        footer={null}
        width={900}
      >
        {expandedRoom && (
          <div>
            <Row gutter={16} style={{ marginBottom: 24 }}>
              <Col span={8}>
                <Card size="small">
                  <Statistic
                    title="会议室容量"
                    value={expandedRoom.capacity}
                    suffix="人"
                    prefix={<TeamOutlined />}
                  />
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small">
                  <Statistic
                    title="平均利用率"
                    value={expandedRoom.avgUtilization}
                    suffix="%"
                    valueStyle={{ 
                      color: expandedRoom.avgUtilization >= 80 ? '#f5222d' : '#52c41a' 
                    }}
                  />
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small">
                  <Statistic
                    title="类型"
                    value={expandedRoom.type}
                  />
                </Card>
              </Col>
            </Row>

            <Card title="未来一周利用率趋势" style={{ marginBottom: 16 }}>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={expandedRoom.weeklyTrend}>
                  <defs>
                    <linearGradient id="colorUtil" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1890ff" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#1890ff" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="utilization"
                    stroke="#1890ff"
                    fillOpacity={1}
                    fill="url(#colorUtil)"
                    name="利用率(%)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Card>

            <Card title="预订次数分布">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={expandedRoom.weeklyTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="bookingCount" fill="#52c41a" name="预订次数" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
};
