import React, { useState, useEffect } from 'react';
import {
  Card,
  Steps,
  Form,
  Select,
  DatePicker,
  Input,
  Button,
  Space,
  Alert,
  Tag,
  List,
  Avatar,
  Checkbox,
  Divider,
  App,
  Spin,
  TreeSelect,
} from 'antd';
import {
  ClockCircleOutlined,
  UserOutlined,
  HomeOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  ArrowLeftOutlined,
  TeamOutlined,
  MailOutlined,
  PhoneOutlined,
} from '@ant-design/icons';
import { motion } from 'motion/react';
import dayjs from 'dayjs';
import { useNavigate, useParams } from 'react-router';

const { RangePicker } = DatePicker;
const { TextArea } = Input;

/**
 * 编辑预订页面
 * 支持编辑草稿和待审批的预订
 */
export const BookingEditPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { message } = App.useApp();
  const [form] = Form.useForm();
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [checkingConflict, setCheckingConflict] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedParticipants, setSelectedParticipants] = useState([]);

  // Mock 会议室数据
  const allRooms = [
    {
      id: 1,
      name: '301会议室',
      location: '3楼东侧',
      capacity: 10,
      equipment: ['投影仪', '白板', '视频会议'],
      hourlyRate: 100,
      available: true,
    },
    {
      id: 2,
      name: '302会议室',
      location: '3楼西侧',
      capacity: 8,
      equipment: ['投影仪', '白板'],
      hourlyRate: 80,
      available: true,
    },
  ];

  // Mock 组织架构数据
  const organizationTree = [
    {
      title: '技术部',
      value: 'dept-1',
      selectable: false,
      children: [
        { title: '张三 - 前端开发', value: 'user-1', email: 'zhangsan@example.com', phone: '13800138001' },
        { title: '李四 - 后端开发', value: 'user-2', email: 'lisi@example.com', phone: '13800138002' },
      ],
    },
    {
      title: '产品部',
      value: 'dept-2',
      selectable: false,
      children: [
        { title: '赵六 - 产品经理', value: 'user-4', email: 'zhaoliu@example.com', phone: '13800138004' },
        { title: '孙七 - UI设计师', value: 'user-5', email: 'sunqi@example.com', phone: '13800138005' },
      ],
    },
  ];

  // Mock 加载预订数据
  useEffect(() => {
    setTimeout(() => {
      const mockBooking = {
        id: 1,
        title: '产品需求评审会',
        roomId: 1,
        startTime: '2026-03-08 14:00',
        endTime: '2026-03-08 16:00',
        purpose: '讨论Q2产品规划和需求优先级',
        participants: ['user-1', 'user-2', 'user-4'],
        notifyByEmail: true,
        notifyBySms: false,
      };

      // 设置表单初始值
      form.setFieldsValue({
        title: mockBooking.title,
        roomId: mockBooking.roomId,
        timeRange: [dayjs(mockBooking.startTime), dayjs(mockBooking.endTime)],
        purpose: mockBooking.purpose,
        participants: mockBooking.participants,
        notifyByEmail: mockBooking.notifyByEmail,
        notifyBySms: mockBooking.notifyBySms,
      });

      // 设置选中状态
      setSelectedRoom(allRooms.find(r => r.id === mockBooking.roomId));
      setSelectedTime([dayjs(mockBooking.startTime), dayjs(mockBooking.endTime)]);
      setAvailableRooms(allRooms);
      
      // 设置参会人
      const participants = mockBooking.participants.map(value => getUserByValue(value)).filter(Boolean);
      setSelectedParticipants(participants);

      setLoading(false);
    }, 800);
  }, [id]);

  // 获取用户详情
  const getUserByValue = (value) => {
    for (const dept of organizationTree) {
      const user = dept.children.find(u => u.value === value);
      if (user) return user;
    }
    return null;
  };

  // 时间变化处理
  const handleTimeChange = async (dates) => {
    if (!dates || dates.length !== 2) {
      setAvailableRooms([]);
      setSelectedTime(null);
      return;
    }

    setSelectedTime(dates);
    setCheckingConflict(true);
    
    setTimeout(() => {
      setAvailableRooms(allRooms);
      setCheckingConflict(false);
    }, 800);
  };

  // 会议室选择变化
  const handleRoomChange = (roomId) => {
    const room = availableRooms.find(r => r.id === roomId);
    setSelectedRoom(room);
  };

  // 参会人选择变化
  const handleParticipantChange = (values) => {
    const participants = values.map(value => getUserByValue(value)).filter(Boolean);
    setSelectedParticipants(participants);
  };

  // 自定义校验
  const validateTimeRange = (_, value) => {
    if (!value || value.length !== 2) {
      return Promise.reject(new Error('请选择会议时间'));
    }
    
    const [start, end] = value;
    const duration = end.diff(start, 'hour', true);
    
    if (duration <= 0) {
      return Promise.reject(new Error('结束时间必须晚于开始时间'));
    }
    
    if (duration > 4) {
      return Promise.reject(new Error('单次会议时长不得超过4小时'));
    }
    
    return Promise.resolve();
  };

  // 下一步
  const handleNext = async () => {
    try {
      await form.validateFields(['timeRange', 'roomId']);
      setCurrentStep(1);
    } catch (error) {
      console.error('验证失败', error);
    }
  };

  // 上一步
  const handlePrev = () => {
    setCurrentStep(0);
  };

  // 提交表单
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      
      setTimeout(() => {
        message.success('预订已更新');
        navigate('/booking-list');
      }, 1000);
    } catch (error) {
      console.error('提交失败', error);
      setSubmitting(false);
    }
  };

  // 计算会议信息
  const getMeetingInfo = () => {
    if (!selectedTime || !selectedRoom) return null;
    
    const [start, end] = selectedTime;
    const duration = end.diff(start, 'hour', true);
    const cost = Math.ceil(duration * selectedRoom.hourlyRate);
    
    return {
      duration: duration.toFixed(1),
      cost,
    };
  };

  const meetingInfo = getMeetingInfo();

  if (loading) {
    return (
      <div style={{ padding: 100, textAlign: 'center' }}>
        <Spin size="large" description="加载中..." />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      {/* 顶部导航 */}
      <div style={{ marginBottom: 24 }}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/booking-list')}
          style={{ marginBottom: 16 }}
        >
          返回列表
        </Button>
        <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>编辑预订</h2>
      </div>

      <Alert
        message="提示"
        description="修改预订信息后需要重新提交审批"
        type="info"
        showIcon
        style={{ marginBottom: 24 }}
      />

      <Card>
        {/* 步骤条 */}
        <Steps current={currentStep} style={{ marginBottom: 32 }}>
          <Steps.Step
            title="选择会议室与时间"
            description="修改会议室和时间段"
            icon={<HomeOutlined />}
          />
          <Steps.Step
            title="填写会议详情"
            description="修改会议信息和参会人"
            icon={<TeamOutlined />}
          />
          <Steps.Step
            title="完成"
            description="确认信息并提交"
            icon={<CheckCircleOutlined />}
          />
        </Steps>

        <Form
          form={form}
          layout="vertical"
        >
          {/* 第一步：选择会议室与时间 */}
          {currentStep === 0 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Form.Item
                name="timeRange"
                label="会议时间"
                rules={[
                  { required: true, message: '请选择会议时间' },
                  { validator: validateTimeRange },
                ]}
              >
                <RangePicker
                  showTime={{ format: 'HH:mm' }}
                  format="YYYY-MM-DD HH:mm"
                  style={{ width: '100%' }}
                  placeholder={['开始时间', '结束时间']}
                  onChange={handleTimeChange}
                  disabledDate={(current) => {
                    return current && current < dayjs().startOf('day');
                  }}
                />
              </Form.Item>

              {checkingConflict && (
                <div style={{ textAlign: 'center', padding: 40 }}>
                  <Spin description="正在查询可用会议室..." />
                </div>
              )}

              {!checkingConflict && availableRooms.length > 0 && (
                <>
                  <Form.Item
                    name="roomId"
                    label="选择会议室"
                    rules={[{ required: true, message: '请选择会议室' }]}
                  >
                    <Select
                      placeholder="请选择会议室"
                      onChange={handleRoomChange}
                      size="large"
                    >
                      {availableRooms.map(room => (
                        <Select.Option key={room.id} value={room.id}>
                          <div>
                            <div style={{ fontWeight: 500 }}>{room.name}</div>
                            <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                              {room.location} · 容纳{room.capacity}人 · ¥{room.hourlyRate}/小时
                            </div>
                          </div>
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>

                  {selectedRoom && meetingInfo && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <Card
                        size="small"
                        style={{ background: '#f5f5f5' }}
                        title="会议室详情"
                      >
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
                          <div>
                            <div style={{ color: '#8c8c8c', marginBottom: 4 }}>会议时长</div>
                            <div style={{ fontSize: 18, fontWeight: 600, color: '#1890ff' }}>
                              {meetingInfo.duration} 小时
                            </div>
                          </div>
                          <div>
                            <div style={{ color: '#8c8c8c', marginBottom: 4 }}>预计费用</div>
                            <div style={{ fontSize: 18, fontWeight: 600, color: '#52c41a' }}>
                              ¥ {meetingInfo.cost}
                            </div>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  )}
                </>
              )}
            </motion.div>
          )}

          {/* 第二步：填写会议详情 */}
          {currentStep === 1 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Form.Item
                name="title"
                label="会议主题"
                rules={[
                  { required: true, message: '请输入会议主题' },
                  { max: 50, message: '会议主题不超过50个字符' },
                ]}
              >
                <Input
                  placeholder="例如：产品需求评审会"
                  size="large"
                  maxLength={50}
                  showCount
                />
              </Form.Item>

              <Form.Item
                name="purpose"
                label="会议描述"
                rules={[
                  { required: true, message: '请输入会议描述' },
                  { max: 500, message: '会议描述不超过500个字符' },
                ]}
              >
                <TextArea
                  rows={4}
                  placeholder="请描述会议目的、讨论内容、预期产出等"
                  maxLength={500}
                  showCount
                />
              </Form.Item>

              <Form.Item
                name="participants"
                label="参会人员"
                rules={[{ required: true, message: '请选择参会人员' }]}
              >
                <TreeSelect
                  treeData={organizationTree}
                  placeholder="从组织架构中选择参会人员"
                  multiple
                  treeCheckable
                  showCheckedStrategy={TreeSelect.SHOW_CHILD}
                  style={{ width: '100%' }}
                  size="large"
                  onChange={handleParticipantChange}
                  maxTagCount={3}
                />
              </Form.Item>

              {selectedParticipants.length > 0 && (
                <Card
                  size="small"
                  title={`已选择 ${selectedParticipants.length} 人`}
                  style={{ marginBottom: 16 }}
                >
                  <List
                    dataSource={selectedParticipants}
                    renderItem={item => (
                      <List.Item>
                        <List.Item.Meta
                          avatar={<Avatar icon={<UserOutlined />} />}
                          title={item.title}
                          description={
                            <Space>
                              <span><MailOutlined /> {item.email}</span>
                              <span><PhoneOutlined /> {item.phone}</span>
                            </Space>
                          }
                        />
                      </List.Item>
                    )}
                  />
                </Card>
              )}

              <Divider />

              <div style={{ background: '#f5f5f5', padding: 16, borderRadius: 8 }}>
                <h4 style={{ marginTop: 0 }}>通知设置</h4>
                <Form.Item name="notifyByEmail" valuePropName="checked" style={{ marginBottom: 8 }}>
                  <Checkbox>发送邮件通知给参会人员</Checkbox>
                </Form.Item>
                <Form.Item name="notifyBySms" valuePropName="checked" style={{ marginBottom: 0 }}>
                  <Checkbox>发送短信提醒（会议开始前30分钟）</Checkbox>
                </Form.Item>
              </div>
            </motion.div>
          )}
        </Form>

        {/* 底部按钮 */}
        <div style={{ marginTop: 32, textAlign: 'right' }}>
          <Space>
            {currentStep > 0 && (
              <Button onClick={handlePrev}>
                上一步
              </Button>
            )}
            {currentStep === 0 && (
              <Button onClick={() => navigate('/booking-list')}>
                取消
              </Button>
            )}
            {currentStep === 0 && (
              <Button
                type="primary"
                onClick={handleNext}
                disabled={!selectedRoom || !selectedTime}
              >
                下一步
              </Button>
            )}
            {currentStep === 1 && (
              <Button
                type="primary"
                onClick={handleSubmit}
                loading={submitting}
              >
                保存修改
              </Button>
            )}
          </Space>
        </div>
      </Card>
    </div>
  );
};