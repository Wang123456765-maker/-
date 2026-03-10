import React, { useState, useEffect, useRef } from 'react';
import {
  Card,
  Row,
  Col,
  Badge,
  Tag,
  Modal,
  Descriptions,
  Space,
  Button,
  Empty,
  Timeline,
  Tooltip,
} from 'antd';
import {
  ClockCircleOutlined,
  UserOutlined,
  TeamOutlined,
  HomeOutlined,
  PlayCircleOutlined,
  StopOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import './AnalyticsRealtimePage.css';

// 生成实时数据
const generateRealtimeData = () => {
  const rooms = [
    '多功能会议室A',
    '行政会议室',
    '培训室B',
    '小型讨论室1',
    '小型讨论室2',
    '视频会议室',
    '董事会议室',
    '培训室A',
  ];

  const currentHour = new Date().getHours();
  const timeSlots = [];
  
  // 生成接下来4小时的时间段，每30分钟一个
  for (let i = 0; i < 8; i++) {
    const hour = currentHour + Math.floor(i / 2);
    const minute = (i % 2) * 30;
    timeSlots.push(`${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`);
  }

  const occupancyData = rooms.map((room, roomIndex) => ({
    room,
    slots: timeSlots.map((time, timeIndex) => {
      const isOccupied = Math.random() > 0.5;
      return {
        time,
        isOccupied,
        meeting: isOccupied ? {
          title: ['产品评审会', '部门周会', '项目启动会', '技术分享', '客户沟通会'][Math.floor(Math.random() * 5)],
          organizer: ['张三', '李四', '王五', '赵六'][Math.floor(Math.random() * 4)],
          participants: Math.floor(Math.random() * 10) + 3,
          startTime: time,
          endTime: timeSlots[Math.min(timeIndex + 1, timeSlots.length - 1)],
        } : null,
      };
    }),
  }));

  return { rooms, timeSlots, occupancyData };
};

// 生成事件流数据
const generateEventStream = () => {
  const events = [
    { id: 1, type: 'start', room: '多功能会议室A', meeting: '产品评审会', time: '10:00', timestamp: Date.now() - 5000 },
    { id: 2, type: 'end', room: '视频会议室', meeting: '客户沟通会', time: '09:45', timestamp: Date.now() - 15000 },
    { id: 3, type: 'start', room: '小型讨论室1', meeting: '技术分享', time: '09:30', timestamp: Date.now() - 30000 },
    { id: 4, type: 'end', room: '行政会议室', meeting: '部门周会', time: '09:20', timestamp: Date.now() - 40000 },
    { id: 5, type: 'start', room: '培训室B', meeting: '新员工培训', time: '09:00', timestamp: Date.now() - 60000 },
  ];
  return events;
};

// 实时事件流组件
const EventStream = ({ events }) => {
  return (
    <Card
      title={
        <Space>
          <ClockCircleOutlined />
          <span>实时事件流</span>
        </Space>
      }
      style={{ height: '100%' }}
      bodyStyle={{ padding: 16, maxHeight: 600, overflowY: 'auto' }}
    >
      <Timeline>
        {events.map(event => (
          <Timeline.Item
            key={event.id}
            dot={
              event.type === 'start' ? (
                <PlayCircleOutlined style={{ fontSize: 16, color: '#52c41a' }} />
              ) : (
                <StopOutlined style={{ fontSize: 16, color: '#999' }} />
              )
            }
            color={event.type === 'start' ? 'green' : 'gray'}
          >
            <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>
              {new Date(event.timestamp).toLocaleTimeString('zh-CN')}
            </div>
            <div style={{ fontSize: 14, fontWeight: 500 }}>
              {event.type === 'start' ? '会议开始' : '会议结束'}
            </div>
            <div style={{ fontSize: 13, marginTop: 4 }}>
              <Space size={4}>
                <HomeOutlined />
                <span>{event.room}</span>
              </Space>
            </div>
            <div style={{ fontSize: 13, color: '#666', marginTop: 2 }}>
              {event.meeting}
            </div>
          </Timeline.Item>
        ))}
      </Timeline>
    </Card>
  );
};

// 占用网格单元格组件
const GridCell = ({ slot, onClick }) => {
  if (!slot.isOccupied) {
    return (
      <div className="grid-cell empty">
        <span className="cell-label">空闲</span>
      </div>
    );
  }

  return (
    <div
      className="grid-cell occupied"
      onClick={() => onClick(slot.meeting)}
      style={{ cursor: 'pointer' }}
    >
      <Tooltip title={`${slot.meeting.title} (${slot.meeting.participants}人)`}>
        <div className="meeting-info">
          <div className="meeting-title">{slot.meeting.title}</div>
          <div className="meeting-meta">
            <TeamOutlined /> {slot.meeting.participants}人
          </div>
        </div>
      </Tooltip>
    </div>
  );
};

export const AnalyticsRealtimePage = () => {
  const [data, setData] = useState(generateRealtimeData());
  const [events, setEvents] = useState(generateEventStream());
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const intervalRef = useRef(null);

  // 模拟实时更新
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setCurrentTime(new Date());
      
      // 模拟数据更新（10%概率）
      if (Math.random() < 0.1) {
        setData(generateRealtimeData());
        
        // 添加新事件
        const newEvent = {
          id: Date.now(),
          type: Math.random() > 0.5 ? 'start' : 'end',
          room: data.rooms[Math.floor(Math.random() * data.rooms.length)],
          meeting: ['产品评审会', '部门周会', '项目启动会'][Math.floor(Math.random() * 3)],
          time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
          timestamp: Date.now(),
        };
        
        setEvents(prev => [newEvent, ...prev].slice(0, 10));
      }
    }, 5000); // 每5秒更新一次

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [data.rooms]);

  // 计算当前占用统计
  const occupancyStats = {
    total: data.rooms.length,
    occupied: data.occupancyData.filter(r => r.slots.some(s => s.isOccupied)).length,
    available: data.occupancyData.filter(r => r.slots.every(s => !s.isOccupied)).length,
  };

  return (
    <div style={{ padding: 24, background: 'var(--background-color)', minHeight: '100vh' }}>
      {/* 顶部信息栏 */}
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16} align="middle">
          <Col flex="auto">
            <Space size="large">
              <div>
                <ClockCircleOutlined style={{ marginRight: 8, fontSize: 18, color: '#1890ff' }} />
                <span style={{ fontSize: 16, fontWeight: 500 }}>
                  当前时间：{currentTime.toLocaleTimeString('zh-CN')}
                </span>
              </div>
              <div>
                <Badge status="success" />
                <span>空闲：{occupancyStats.available} 间</span>
              </div>
              <div>
                <Badge status="error" />
                <span>占用：{occupancyStats.occupied} 间</span>
              </div>
              <div>
                <Badge status="default" />
                <span>总计：{occupancyStats.total} 间</span>
              </div>
            </Space>
          </Col>
          <Col>
            <Tag color="processing" icon={<PlayCircleOutlined />}>
              实时更新中
            </Tag>
          </Col>
        </Row>
      </Card>

      {/* 主内容区 */}
      <Row gutter={16}>
        {/* 左侧：实时占用网格 */}
        <Col xs={24} lg={16}>
          <Card
            title={
              <Space>
                <CalendarOutlined />
                <span>实时占用网格（接下来4小时）</span>
              </Space>
            }
            bodyStyle={{ padding: 0, overflowX: 'auto' }}
          >
            <div className="realtime-grid">
              {/* 表头 */}
              <div className="grid-header">
                <div className="grid-cell header-cell room-header">会议室</div>
                {data.timeSlots.map((time, index) => (
                  <div key={index} className="grid-cell header-cell time-header">
                    {time}
                  </div>
                ))}
              </div>

              {/* 网格内容 */}
              {data.occupancyData.map((roomData, roomIndex) => (
                <div key={roomIndex} className="grid-row">
                  <div className="grid-cell room-cell">
                    <Space>
                      <HomeOutlined />
                      <span>{roomData.room}</span>
                    </Space>
                  </div>
                  {roomData.slots.map((slot, slotIndex) => (
                    <GridCell
                      key={slotIndex}
                      slot={slot}
                      onClick={setSelectedMeeting}
                    />
                  ))}
                </div>
              ))}
            </div>
          </Card>
        </Col>

        {/* 右侧：实时事件流 */}
        <Col xs={24} lg={8}>
          <EventStream events={events} />
        </Col>
      </Row>

      {/* 会议详情弹窗 */}
      <Modal
        title={
          <Space>
            <CalendarOutlined />
            <span>会议详情</span>
          </Space>
        }
        open={!!selectedMeeting}
        onCancel={() => setSelectedMeeting(null)}
        footer={[
          <Button key="close" onClick={() => setSelectedMeeting(null)}>
            关闭
          </Button>,
        ]}
      >
        {selectedMeeting && (
          <Descriptions bordered column={1}>
            <Descriptions.Item label="会议主题">
              {selectedMeeting.title}
            </Descriptions.Item>
            <Descriptions.Item label="组织者">
              <Space>
                <UserOutlined />
                {selectedMeeting.organizer}
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="参会人数">
              <Space>
                <TeamOutlined />
                {selectedMeeting.participants} 人
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="开始时间">
              <Space>
                <ClockCircleOutlined />
                {selectedMeeting.startTime}
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="结束时间">
              <Space>
                <ClockCircleOutlined />
                {selectedMeeting.endTime}
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="状态">
              <Badge status="processing" text="进行中" />
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};
