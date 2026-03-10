import React, { useState } from 'react';
import { Card, Button, Space, Select, DatePicker, Tag, Tooltip, Modal, Descriptions, Badge, App } from 'antd';
import {
  LeftOutlined,
  RightOutlined,
  ArrowLeftOutlined,
  PlusOutlined,
  UserOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { motion } from 'motion/react';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router';

/**
 * 会议室日历视图页面
 * Y轴：会议室列表
 * X轴：时间轴（以天为单位，显示一周）
 */
export const BookingCalendarPage = () => {
  const navigate = useNavigate();
  const { message } = App.useApp();
  
  const [viewMode, setViewMode] = useState('week'); // 'week' or 'day'
  const [currentDate, setCurrentDate] = useState(dayjs());
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);

  // Mock 会议室数据
  const rooms = [
    { id: 1, name: '301会议室', capacity: 10 },
    { id: 2, name: '302会议室', capacity: 8 },
    { id: 3, name: '小型洽谈室A', capacity: 6 },
    { id: 4, name: '大型会议厅', capacity: 50 },
    { id: 5, name: '培训室', capacity: 30 },
  ];

  // Mock 预订数据（一周的预订）
  const bookingsData = [
    {
      id: 1,
      roomId: 1,
      title: '产品需求评审会',
      startTime: currentDate.format('YYYY-MM-DD') + ' 14:00',
      endTime: currentDate.format('YYYY-MM-DD') + ' 16:00',
      creator: '张三',
      participants: 8,
      status: 'approved',
      color: '#1890ff',
    },
    {
      id: 2,
      roomId: 2,
      title: '技术方案评审',
      startTime: currentDate.add(1, 'day').format('YYYY-MM-DD') + ' 10:00',
      endTime: currentDate.add(1, 'day').format('YYYY-MM-DD') + ' 12:00',
      creator: '李四',
      participants: 6,
      status: 'approved',
      color: '#52c41a',
    },
    {
      id: 3,
      roomId: 1,
      title: '客户需求沟通会',
      startTime: currentDate.add(2, 'day').format('YYYY-MM-DD') + ' 09:00',
      endTime: currentDate.add(2, 'day').format('YYYY-MM-DD') + ' 11:00',
      creator: '王五',
      participants: 12,
      status: 'pending_approval',
      color: '#faad14',
    },
    {
      id: 4,
      roomId: 4,
      title: '新员工培训',
      startTime: currentDate.add(2, 'day').format('YYYY-MM-DD') + ' 14:00',
      endTime: currentDate.add(2, 'day').format('YYYY-MM-DD') + ' 17:00',
      creator: '赵六',
      participants: 20,
      status: 'approved',
      color: '#722ed1',
    },
    {
      id: 5,
      roomId: 3,
      title: '部门周例会',
      startTime: currentDate.add(3, 'day').format('YYYY-MM-DD') + ' 10:00',
      endTime: currentDate.add(3, 'day').format('YYYY-MM-DD') + ' 11:00',
      creator: '孙七',
      participants: 5,
      status: 'approved',
      color: '#13c2c2',
    },
    {
      id: 6,
      roomId: 5,
      title: '季度总结会',
      startTime: currentDate.add(4, 'day').format('YYYY-MM-DD') + ' 15:00',
      endTime: currentDate.add(4, 'day').format('YYYY-MM-DD') + ' 17:00',
      creator: '周八',
      participants: 25,
      status: 'approved',
      color: '#eb2f96',
    },
  ];

  // 获取一周的日期数组
  const getWeekDays = () => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      days.push(currentDate.startOf('week').add(i, 'day'));
    }
    return days;
  };

  const weekDays = getWeekDays();

  // 获取指定会议室在指定日期的预订
  const getBookingsForRoomAndDate = (roomId, date) => {
    return bookingsData.filter(booking => {
      return (
        booking.roomId === roomId &&
        dayjs(booking.startTime).format('YYYY-MM-DD') === date.format('YYYY-MM-DD')
      );
    });
  };

  // 计算预订块的样式
  const getBookingStyle = (booking) => {
    const start = dayjs(booking.startTime);
    const end = dayjs(booking.endTime);
    const startHour = start.hour() + start.minute() / 60;
    const endHour = end.hour() + end.minute() / 60;
    
    // 假设日历显示时间为 8:00 - 20:00 (12小时)
    const dayStartHour = 8;
    const dayEndHour = 20;
    const totalHours = dayEndHour - dayStartHour;
    
    const top = ((startHour - dayStartHour) / totalHours) * 100;
    const height = ((endHour - startHour) / totalHours) * 100;
    
    return {
      position: 'absolute',
      top: `${Math.max(0, top)}%`,
      left: '2px',
      right: '2px',
      height: `${Math.max(5, height)}%`,
      background: booking.color,
      borderRadius: '4px',
      padding: '4px 8px',
      color: '#fff',
      fontSize: '12px',
      overflow: 'hidden',
      cursor: 'pointer',
      border: booking.status === 'pending_approval' ? '2px dashed #fff' : 'none',
      zIndex: 1,
    };
  };

  // 查看预订详情
  const handleBookingClick = (booking) => {
    setSelectedBooking(booking);
    setDetailModalVisible(true);
  };

  // 点击空白区域快速创建预订
  const handleEmptySlotClick = (roomId, date, hour) => {
    message.info(`快速创建预订：${rooms.find(r => r.id === roomId).name} - ${date.format('YYYY-MM-DD')} ${hour}:00`);
    // 可以跳转到创建页面，并预填信息
    // navigate('/booking-create', { state: { roomId, date, hour } });
  };

  // 切换到上周/下周
  const handlePrevWeek = () => {
    setCurrentDate(currentDate.subtract(7, 'day'));
  };

  const handleNextWeek = () => {
    setCurrentDate(currentDate.add(7, 'day'));
  };

  // 切换到今天
  const handleToday = () => {
    setCurrentDate(dayjs());
  };

  return (
    <div style={{ padding: 24 }}>
      {/* 顶部导航 */}
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/booking-list')}
            style={{ marginBottom: 8 }}
          >
            返回列表
          </Button>
          <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>会议室日历视图</h2>
        </div>
        
        <Space>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate('/booking-create')}
          >
            新建预订
          </Button>
        </Space>
      </div>

      <Card>
        {/* 日历控制栏 */}
        <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Space size="large">
            <Space>
              <Button icon={<LeftOutlined />} onClick={handlePrevWeek} />
              <Button onClick={handleToday}>今天</Button>
              <Button icon={<RightOutlined />} onClick={handleNextWeek} />
            </Space>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>
              {weekDays[0].format('YYYY年MM月DD日')} - {weekDays[6].format('MM月DD日')}
            </h3>
          </Space>

          <Space>
            <Select
              value={viewMode}
              onChange={setViewMode}
              style={{ width: 120 }}
              options={[
                { label: '周视图', value: 'week' },
                { label: '日视图', value: 'day' },
              ]}
            />
          </Space>
        </div>

        {/* 日历网格 */}
        <div style={{ overflow: 'auto' }}>
          <div style={{ minWidth: 1000 }}>
            {/* 表头 - 日期 */}
            <div style={{ display: 'grid', gridTemplateColumns: '120px repeat(7, 1fr)', gap: 0, borderBottom: '2px solid #f0f0f0' }}>
              <div style={{ padding: '12px', background: '#fafafa', fontWeight: 600 }}>
                会议室
              </div>
              {weekDays.map((day, index) => {
                const isToday = day.isSame(dayjs(), 'day');
                return (
                  <div
                    key={index}
                    style={{
                      padding: '12px',
                      textAlign: 'center',
                      background: isToday ? '#e6f7ff' : '#fafafa',
                      fontWeight: 600,
                      borderLeft: '1px solid #f0f0f0',
                    }}
                  >
                    <div style={{ fontSize: 12, color: '#8c8c8c' }}>{day.format('ddd')}</div>
                    <div style={{ fontSize: 16, color: isToday ? '#1890ff' : '#000' }}>
                      {day.format('DD')}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 表体 - 会议室行 */}
            {rooms.map((room) => (
              <div
                key={room.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '120px repeat(7, 1fr)',
                  gap: 0,
                  borderBottom: '1px solid #f0f0f0',
                  minHeight: '150px',
                }}
              >
                {/* 会议室名称 */}
                <div
                  style={{
                    padding: '12px',
                    background: '#fafafa',
                    borderRight: '1px solid #f0f0f0',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                  }}
                >
                  <div style={{ fontWeight: 600 }}>{room.name}</div>
                  <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 4 }}>
                    <UserOutlined /> {room.capacity}人
                  </div>
                </div>

                {/* 每天的时间格子 */}
                {weekDays.map((day, dayIndex) => {
                  const bookings = getBookingsForRoomAndDate(room.id, day);
                  const isToday = day.isSame(dayjs(), 'day');
                  
                  return (
                    <div
                      key={dayIndex}
                      style={{
                        position: 'relative',
                        background: isToday ? '#f0f9ff' : '#fff',
                        borderLeft: '1px solid #f0f0f0',
                        minHeight: '150px',
                      }}
                      onClick={(e) => {
                        // 如果点击的不是预订块，则触发快速创建
                        if (e.target === e.currentTarget) {
                          handleEmptySlotClick(room.id, day, 10);
                        }
                      }}
                    >
                      {/* 时间参考线（每3小时一条虚线） */}
                      {[25, 50, 75].map((percent) => (
                        <div
                          key={percent}
                          style={{
                            position: 'absolute',
                            top: `${percent}%`,
                            left: 0,
                            right: 0,
                            height: '1px',
                            background: '#f0f0f0',
                            borderTop: '1px dashed #e8e8e8',
                          }}
                        />
                      ))}

                      {/* 预订块 */}
                      {bookings.map((booking) => (
                        <motion.div
                          key={booking.id}
                          style={getBookingStyle(booking)}
                          onClick={() => handleBookingClick(booking)}
                          whileHover={{ scale: 1.02, zIndex: 10 }}
                          transition={{ duration: 0.2 }}
                        >
                          <Tooltip
                            title={
                              <div>
                                <div><strong>{booking.title}</strong></div>
                                <div>{dayjs(booking.startTime).format('HH:mm')} - {dayjs(booking.endTime).format('HH:mm')}</div>
                                <div>发起人：{booking.creator}</div>
                                <div>参会人数：{booking.participants}人</div>
                              </div>
                            }
                            placement="top"
                          >
                            <div>
                              <div style={{ fontWeight: 600, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {booking.title}
                              </div>
                              <div style={{ fontSize: 11, opacity: 0.9 }}>
                                <ClockCircleOutlined style={{ marginRight: 4 }} />
                                {dayjs(booking.startTime).format('HH:mm')} - {dayjs(booking.endTime).format('HH:mm')}
                              </div>
                            </div>
                          </Tooltip>
                        </motion.div>
                      ))}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* 时间轴标签 */}
        <div style={{ marginTop: 16, padding: '8px 0', borderTop: '1px solid #f0f0f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-around', color: '#8c8c8c', fontSize: 12 }}>
            <span>8:00</span>
            <span>11:00</span>
            <span>14:00</span>
            <span>17:00</span>
            <span>20:00</span>
          </div>
        </div>

        {/* 图例 */}
        <div style={{ marginTop: 24, padding: 16, background: '#fafafa', borderRadius: 8 }}>
          <div style={{ fontWeight: 600, marginBottom: 12 }}>操作说明</div>
          <Space size="large">
            <div>
              <Tag color="blue">实线</Tag>
              <span style={{ fontSize: 12 }}>已批准的预订</span>
            </div>
            <div>
              <Tag color="orange" style={{ border: '2px dashed #fff' }}>虚线</Tag>
              <span style={{ fontSize: 12 }}>待审批的预订</span>
            </div>
            <div>
              <span style={{ fontSize: 12 }}>💡 点击预订查看详情 · 点击空白区域快速创建预订</span>
            </div>
          </Space>
        </div>
      </Card>

      {/* 预订详情弹窗 */}
      <Modal
        title="预订详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
          <Button
            key="edit"
            type="primary"
            onClick={() => {
              setDetailModalVisible(false);
              message.info('跳转到编辑页面');
            }}
          >
            编辑
          </Button>,
        ]}
        width={600}
      >
        {selectedBooking && (
          <Descriptions column={2} bordered>
            <Descriptions.Item label="会议主题" span={2}>
              {selectedBooking.title}
            </Descriptions.Item>
            <Descriptions.Item label="会议室">
              {rooms.find(r => r.id === selectedBooking.roomId)?.name}
            </Descriptions.Item>
            <Descriptions.Item label="状态">
              <Badge
                status={selectedBooking.status === 'approved' ? 'success' : 'processing'}
                text={selectedBooking.status === 'approved' ? '已批准' : '待审批'}
              />
            </Descriptions.Item>
            <Descriptions.Item label="开始时间">
              {dayjs(selectedBooking.startTime).format('YYYY-MM-DD HH:mm')}
            </Descriptions.Item>
            <Descriptions.Item label="结束时间">
              {dayjs(selectedBooking.endTime).format('YYYY-MM-DD HH:mm')}
            </Descriptions.Item>
            <Descriptions.Item label="发起人">
              {selectedBooking.creator}
            </Descriptions.Item>
            <Descriptions.Item label="参会人数">
              {selectedBooking.participants}人
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};