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
  Empty,
  InputNumber,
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
import { useNavigate } from 'react-router';

const { RangePicker } = DatePicker;
const { TextArea } = Input;
const { Step } = Steps;

/**
 * 新建会议预订页面 - 分步表单
 * 第一步：选择会议室与时间
 * 第二步：填写会议详情与参会人
 */
export const BookingCreatePage = () => {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [form] = Form.useForm();
  
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [checkingConflict, setCheckingConflict] = useState(false);
  const [conflictInfo, setConflictInfo] = useState(null);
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
    {
      id: 3,
      name: '小型洽谈室A',
      location: '2楼',
      capacity: 6,
      equipment: ['白板', '视频会议'],
      hourlyRate: 60,
      available: false, // 时间冲突，不可用
      conflictWith: '技术评审会（14:00-16:00）',
    },
    {
      id: 4,
      name: '大型会议厅',
      location: '1楼',
      capacity: 50,
      equipment: ['投影仪', '白板', '视频会议', '音响系统', 'LED屏幕'],
      hourlyRate: 200,
      available: true,
    },
    {
      id: 5,
      name: '培训室',
      location: '4楼',
      capacity: 30,
      equipment: ['投影仪', '白板', '音响系统'],
      hourlyRate: 150,
      available: true,
    },
  ];

  // Mock 组织架构数据（用于选择参会人）
  const organizationTree = [
    {
      title: '技术部',
      value: 'dept-1',
      selectable: false,
      children: [
        { title: '张三 - 前端开发', value: 'user-1', email: 'zhangsan@example.com', phone: '13800138001' },
        { title: '李四 - 后端开发', value: 'user-2', email: 'lisi@example.com', phone: '13800138002' },
        { title: '王五 - 测试工程师', value: 'user-3', email: 'wangwu@example.com', phone: '13800138003' },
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
    {
      title: '市场部',
      value: 'dept-3',
      selectable: false,
      children: [
        { title: '周八 - 市场总监', value: 'user-6', email: 'zhouba@example.com', phone: '13800138006' },
        { title: '吴九 - 运营专员', value: 'user-7', email: 'wujiu@example.com', phone: '13800138007' },
      ],
    },
  ];

  // 获取用户详情
  const getUserByValue = (value) => {
    for (const dept of organizationTree) {
      const user = dept.children.find(u => u.value === value);
      if (user) return user;
    }
    return null;
  };

  // 时间变化时检查可用会议室
  const handleTimeChange = async (dates) => {
    if (!dates || dates.length !== 2) {
      setAvailableRooms([]);
      setSelectedTime(null);
      return;
    }

    setSelectedTime(dates);
    setCheckingConflict(true);
    
    // 模拟API调用检查冲突
    setTimeout(() => {
      // 根据选择的时间过滤可用会议室
      const available = allRooms.map(room => ({
        ...room,
        available: room.id !== 3, // 模拟：小型洽谈室A在这个时段不可用
      }));
      setAvailableRooms(available);
      setCheckingConflict(false);
    }, 800);
  };

  // 会议室选择变化
  const handleRoomChange = (roomId) => {
    const room = availableRooms.find(r => r.id === roomId);
    setSelectedRoom(room);
  };

  // 自定义校验：结束时间必须晚于开始时间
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
    
    // 检查是否提前预订（至少提前1小时）
    const now = dayjs();
    if (start.diff(now, 'hour', true) < 1) {
      return Promise.reject(new Error('请至少提前1小时预订会议'));
    }
    
    return Promise.resolve();
  };

  // 参会人选择变化
  const handleParticipantChange = (values) => {
    const participants = values.map(value => getUserByValue(value)).filter(Boolean);
    setSelectedParticipants(participants);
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
      setLoading(true);
      
      // 模拟API调用
      setTimeout(() => {
        message.success('会议预订申请已提交，等待审批');
        navigate('/bookings');
      }, 1000);
    } catch (error) {
      console.error('提交失败', error);
      setLoading(false);
    }
  };

  // 计算会议时长和费用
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
        <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>新建会议预订</h2>
      </div>

      <Card>
        {/* 步骤条 */}
        <Steps current={currentStep} style={{ marginBottom: 32 }}>
          <Step
            title="选择会议室与时间"
            description="选择合适的会议室和时间段"
            icon={<HomeOutlined />}
          />
          <Step
            title="填写会议详情"
            description="填写会议信息并邀请参会人"
            icon={<TeamOutlined />}
          />
          <Step
            title="完成"
            description="确认信息并提交"
            icon={<CheckCircleOutlined />}
          />
        </Steps>

        <Form
          form={form}
          layout="vertical"
          initialValues={{
            notifyByEmail: true,
            notifyBySms: false,
          }}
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
                  <Alert
                    message={`找到 ${availableRooms.filter(r => r.available).length} 个可用会议室`}
                    type="success"
                    showIcon
                    style={{ marginBottom: 16 }}
                  />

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
                        <Select.Option
                          key={room.id}
                          value={room.id}
                          disabled={!room.available}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                              <div style={{ fontWeight: 500 }}>
                                {room.name}
                                {!room.available && (
                                  <Tag color="red" style={{ marginLeft: 8 }}>占用中</Tag>
                                )}
                              </div>
                              <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                                {room.location} · 容纳{room.capacity}人 · ¥{room.hourlyRate}/小时
                              </div>
                            </div>
                          </div>
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>

                  {/* 会议室详情卡片 */}
                  {selectedRoom && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <Card
                        size="small"
                        style={{ background: '#f5f5f5', marginBottom: 16 }}
                        title="会议室详情"
                      >
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
                          <div>
                            <div style={{ color: '#8c8c8c', marginBottom: 4 }}>位置</div>
                            <div>{selectedRoom.location}</div>
                          </div>
                          <div>
                            <div style={{ color: '#8c8c8c', marginBottom: 4 }}>容纳人数</div>
                            <div>{selectedRoom.capacity}人</div>
                          </div>
                          <div style={{ gridColumn: 'span 2' }}>
                            <div style={{ color: '#8c8c8c', marginBottom: 4 }}>设备</div>
                            <Space wrap>
                              {selectedRoom.equipment.map(eq => (
                                <Tag key={eq} color="blue">{eq}</Tag>
                              ))}
                            </Space>
                          </div>
                          {meetingInfo && (
                            <>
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
                            </>
                          )}
                        </div>
                      </Card>
                    </motion.div>
                  )}

                  {/* 冲突提示 */}
                  {availableRooms.some(r => !r.available) && (
                    <Alert
                      message="部分会议室不可用"
                      description={
                        <div>
                          {availableRooms.filter(r => !r.available).map(room => (
                            <div key={room.id} style={{ marginTop: 8 }}>
                              <WarningOutlined style={{ color: '#faad14', marginRight: 8 }} />
                              <strong>{room.name}</strong> 在该时段被占用：{room.conflictWith}
                            </div>
                          ))}
                        </div>
                      }
                      type="warning"
                      showIcon
                      style={{ marginTop: 16 }}
                    />
                  )}
                </>
              )}

              {!checkingConflict && selectedTime && availableRooms.filter(r => r.available).length === 0 && (
                <Empty
                  description="该时段暂无可用会议室，请选择其他时间"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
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

              {/* 已选参会人员列表 */}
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

              {/* 预订摘要 */}
              <Card
                title="预订摘要"
                style={{ marginTop: 24, background: '#e6f7ff', border: '1px solid #91d5ff' }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
                  <div>
                    <div style={{ color: '#8c8c8c', marginBottom: 4 }}>会议室</div>
                    <div style={{ fontWeight: 500 }}>{selectedRoom?.name}</div>
                  </div>
                  <div>
                    <div style={{ color: '#8c8c8c', marginBottom: 4 }}>会议时间</div>
                    <div style={{ fontWeight: 500 }}>
                      {selectedTime && `${selectedTime[0].format('YYYY-MM-DD HH:mm')} - ${selectedTime[1].format('HH:mm')}`}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: '#8c8c8c', marginBottom: 4 }}>时长</div>
                    <div style={{ fontWeight: 500, color: '#1890ff' }}>{meetingInfo?.duration} 小时</div>
                  </div>
                  <div>
                    <div style={{ color: '#8c8c8c', marginBottom: 4 }}>预计费用</div>
                    <div style={{ fontWeight: 500, color: '#52c41a' }}>¥ {meetingInfo?.cost}</div>
                  </div>
                </div>
              </Card>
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
              <Button onClick={() => navigate('/bookings')}>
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
                loading={loading}
              >
                提交预订
              </Button>
            )}
          </Space>
        </div>
      </Card>
    </div>
  );
};