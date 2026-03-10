import React, { useState, useEffect } from 'react';
import {
  Modal,
  Steps,
  Form,
  Input,
  DatePicker,
  Select,
  Button,
  Space,
  Alert,
  Card,
  Tag,
  TreeSelect,
  Checkbox,
  Row,
  Col,
  Divider,
  message,
  Spin,
} from 'antd';
import {
  CalendarOutlined,
  ClockCircleOutlined,
  UserOutlined,
  HomeOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  MailOutlined,
  MessageOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { motion, AnimatePresence } from 'motion/react';
import { OrgCascader } from './OrgCascader';
import './StepBookingForm.css';

const { RangePicker } = DatePicker;
const { TextArea } = Input;
const { Option } = Select;

/**
 * 分步预订表单组件
 * 
 * 第一步：选择会议室与时间
 * - 时间选择（DateTimePicker）
 * - 会议室下拉框（联动时间，显示可用会议室）
 * - 冲突提示
 * - 校验规则
 * 
 * 第二步：填写会议详情与参会人
 * - 会议主题
 * - 参会人选择（组织架构树）
 * - 通知选项
 */
export const StepBookingForm = ({
  visible,
  onCancel,
  onSubmit,
  initialData = null,
  mode = 'create', // 'create' | 'edit'
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [checkingConflict, setCheckingConflict] = useState(false);
  const [conflictInfo, setConflictInfo] = useState(null);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [selectedTimeRange, setSelectedTimeRange] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);

  // Mock 数据 - 会议室列表
  const allRooms = [
    {
      id: 1,
      name: '301会议室',
      capacity: 10,
      devices: ['投影仪', '白板', '视频会议'],
      floor: 3,
    },
    {
      id: 2,
      name: '302会议室',
      capacity: 8,
      devices: ['投影仪', '白板'],
      floor: 3,
    },
    {
      id: 3,
      name: '小型洽谈室A',
      capacity: 6,
      devices: ['白板'],
      floor: 2,
    },
    {
      id: 4,
      name: '大型会议厅',
      capacity: 50,
      devices: ['投影仪', '白板', '音响', '视频会议'],
      floor: 1,
    },
    {
      id: 5,
      name: '培训室',
      capacity: 30,
      devices: ['投影仪', '白板', '音响'],
      floor: 2,
    },
  ];

  // Mock 数据 - 组织架构
  const organizationTree = [
    {
      value: 'user-1',
      title: '张三 (产品经理)',
      department: '产品部',
    },
    {
      value: 'user-2',
      title: '李四 (技术总监)',
      department: '技术部',
    },
    {
      value: 'user-3',
      title: '王五 (设计师)',
      department: '设计部',
    },
    {
      value: 'user-4',
      title: '赵六 (销售经理)',
      department: '销售部',
    },
    {
      value: 'user-5',
      title: '田七 (市场专员)',
      department: '市场部',
    },
  ];

  // 初始化表单
  useEffect(() => {
    if (visible && initialData) {
      form.setFieldsValue({
        timeRange: [dayjs(initialData.startTime), dayjs(initialData.endTime)],
        roomId: initialData.roomId,
        title: initialData.title,
        participants: initialData.participants || [],
        purpose: initialData.purpose,
      });
      setSelectedTimeRange([dayjs(initialData.startTime), dayjs(initialData.endTime)]);
      setSelectedRoom(initialData.roomId);
    } else {
      setAvailableRooms(allRooms);
    }
  }, [visible, initialData, form]);

  // 监听时间范围变化
  useEffect(() => {
    if (selectedTimeRange && selectedTimeRange.length === 2) {
      checkRoomAvailability(selectedTimeRange);
    }
  }, [selectedTimeRange]);

  // 检查会议室可用性
  const checkRoomAvailability = async (timeRange) => {
    if (!timeRange || timeRange.length !== 2) {
      setAvailableRooms(allRooms);
      return;
    }

    setCheckingConflict(true);
    
    // Mock: 模拟 API 调用
    setTimeout(() => {
      const [start, end] = timeRange;
      
      // 模拟：某些时间段某些会议室被占用
      const conflicts = [];
      
      // 如果选择的是工作日下午2-4点，301会议室被占用
      if (start.day() >= 1 && start.day() <= 5 && start.hour() >= 14 && start.hour() < 16) {
        conflicts.push({
          roomId: 1,
          roomName: '301会议室',
          conflictMeeting: '产品需求评审会',
          conflictTime: '14:00-16:00',
        });
      }

      const conflictRoomIds = conflicts.map(c => c.roomId);
      const available = allRooms.filter(room => !conflictRoomIds.includes(room.id));
      
      setAvailableRooms(available);
      
      // 检查已选会议室是否冲突
      if (selectedRoom && conflictRoomIds.includes(selectedRoom)) {
        const conflict = conflicts.find(c => c.roomId === selectedRoom);
        setConflictInfo(conflict);
      } else {
        setConflictInfo(null);
      }
      
      setCheckingConflict(false);
    }, 500);
  };

  // 时间范围变化处理
  const handleTimeRangeChange = (dates) => {
    setSelectedTimeRange(dates);
    
    // 如果已选会议室，重新检查冲突
    if (dates && selectedRoom) {
      checkConflictForSelectedRoom(dates, selectedRoom);
    }
  };

  // 会议室变化处理
  const handleRoomChange = (roomId) => {
    setSelectedRoom(roomId);
    
    // 检查选中会议室的冲突
    if (selectedTimeRange) {
      checkConflictForSelectedRoom(selectedTimeRange, roomId);
    }
  };

  // 检查特定会议室的冲突
  const checkConflictForSelectedRoom = (timeRange, roomId) => {
    // Mock: 检查冲突
    const room = allRooms.find(r => r.id === roomId);
    if (!room) return;

    const [start] = timeRange;
    
    // 模拟冲突检查
    if (roomId === 1 && start.day() >= 1 && start.day() <= 5 && start.hour() >= 14 && start.hour() < 16) {
      setConflictInfo({
        roomId: 1,
        roomName: '301会议室',
        conflictMeeting: '产品需求评审会',
        conflictTime: '14:00-16:00',
      });
    } else {
      setConflictInfo(null);
    }
  };

  // 验证第一步
  const validateStep1 = async () => {
    try {
      await form.validateFields(['timeRange', 'roomId']);
      
      // 检查时间范围
      const timeRange = form.getFieldValue('timeRange');
      if (!timeRange || timeRange.length !== 2) {
        message.error('请选择会议时间');
        return false;
      }

      const [start, end] = timeRange;
      
      // 验证结束时间大于开始时间
      if (!end.isAfter(start)) {
        message.error('结束时间必须大于开始时间');
        return false;
      }

      // 验证时长不超过4小时
      const duration = end.diff(start, 'hour', true);
      if (duration > 4) {
        message.error('会议时长不能超过4小时');
        return false;
      }

      // 验证至少提前1小时预订
      const now = dayjs();
      if (start.diff(now, 'hour', true) < 1) {
        message.error('会议预订需至少提前1小时');
        return false;
      }

      // 检查冲突
      if (conflictInfo) {
        message.error('所选会议室在该时间段已被占用，请调整时间或更换会议室');
        return false;
      }

      return true;
    } catch (error) {
      return false;
    }
  };

  // 下一步
  const handleNext = async () => {
    if (currentStep === 0) {
      const valid = await validateStep1();
      if (valid) {
        setCurrentStep(1);
      }
    }
  };

  // 上一步
  const handlePrev = () => {
    setCurrentStep(currentStep - 1);
  };

  // 提交表单
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      setLoading(true);
      
      const bookingData = {
        ...values,
        startTime: values.timeRange[0].format('YYYY-MM-DD HH:mm'),
        endTime: values.timeRange[1].format('YYYY-MM-DD HH:mm'),
        room: allRooms.find(r => r.id === values.roomId),
      };

      // Mock: 模拟 API 调用
      setTimeout(() => {
        onSubmit?.(bookingData);
        message.success(mode === 'create' ? '预订创建成功' : '预订更新成功');
        handleClose();
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('表单验证失败', error);
      setLoading(false);
    }
  };

  // 关闭弹窗
  const handleClose = () => {
    form.resetFields();
    setCurrentStep(0);
    setConflictInfo(null);
    setSelectedTimeRange(null);
    setSelectedRoom(null);
    onCancel?.();
  };

  // 禁用日期（过去的日期）
  const disabledDate = (current) => {
    return current && current < dayjs().startOf('day');
  };

  // 禁用时间（工作时间之外）
  const disabledTime = (date, type) => {
    if (type === 'start') {
      return {
        disabledHours: () => [0, 1, 2, 3, 4, 5, 6, 7, 19, 20, 21, 22, 23],
      };
    }
    return {
      disabledHours: () => [0, 1, 2, 3, 4, 5, 6, 7, 19, 20, 21, 22, 23],
    };
  };

  // 步骤配置
  const steps = [
    {
      title: '选择时间与会议室',
      icon: <CalendarOutlined />,
    },
    {
      title: '填写会议详情',
      icon: <UserOutlined />,
    },
  ];

  // 渲染第一步
  const renderStep1 = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
    >
      <Alert
        message="提示"
        description="请选择会议时间和会议室。系统会自动检查可用性并提示冲突。"
        type="info"
        showIcon
        style={{ marginBottom: 24 }}
      />

      <Form.Item
        name="timeRange"
        label="会议时间"
        rules={[{ required: true, message: '请选择会议时间' }]}
      >
        <RangePicker
          showTime={{
            format: 'HH:mm',
            minuteStep: 15,
          }}
          format="YYYY-MM-DD HH:mm"
          style={{ width: '100%' }}
          placeholder={['开始时间', '结束时间']}
          disabledDate={disabledDate}
          disabledTime={disabledTime}
          onChange={handleTimeRangeChange}
        />
      </Form.Item>

      <Form.Item
        label={
          <Space>
            <span>会议室</span>
            {checkingConflict && <Spin size="small" />}
            {selectedTimeRange && !checkingConflict && (
              <Tag color="blue">
                {availableRooms.length} 个可用
              </Tag>
            )}
          </Space>
        }
        name="roomId"
        rules={[{ required: true, message: '请选择会议室' }]}
      >
        <Select
          placeholder="请选择会议室"
          onChange={handleRoomChange}
          disabled={!selectedTimeRange}
          optionFilterProp="label"
        >
          {allRooms.map(room => {
            const isAvailable = availableRooms.some(r => r.id === room.id);
            return (
              <Option
                key={room.id}
                value={room.id}
                label={room.name}
                disabled={!isAvailable && selectedTimeRange}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Space>
                    <HomeOutlined style={{ color: isAvailable ? '#52c41a' : '#d9d9d9' }} />
                    <span>{room.name}</span>
                  </Space>
                  <Space>
                    <Tag size="small">{room.capacity}人</Tag>
                    <Tag size="small">{room.floor}楼</Tag>
                    {!isAvailable && selectedTimeRange && (
                      <Tag color="red" size="small">已占用</Tag>
                    )}
                  </Space>
                </div>
                <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 4 }}>
                  设备：{room.devices.join('、')}
                </div>
              </Option>
            );
          })}
        </Select>
      </Form.Item>

      {/* 冲突警告 */}
      {conflictInfo && (
        <Alert
          message="会议室时间冲突"
          description={
            <div>
              <p>
                <strong>{conflictInfo.roomName}</strong> 在所选时间段已被占用
              </p>
              <p>
                冲突会议：<strong>{conflictInfo.conflictMeeting}</strong>
              </p>
              <p>
                冲突时间：<strong>{conflictInfo.conflictTime}</strong>
              </p>
              <p style={{ marginBottom: 0 }}>
                请调整会议时间或选择其他会议室
              </p>
            </div>
          }
          type="error"
          showIcon
          icon={<WarningOutlined />}
        />
      )}

      {/* 已选信息预览 */}
      {selectedRoom && selectedTimeRange && !conflictInfo && (
        <Card
          size="small"
          style={{
            marginTop: 16,
            background: '#f6ffed',
            borderColor: '#b7eb8f',
          }}
        >
          <Space orientation="vertical" style={{ width: '100%' }}>
            <div>
              <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8 }} />
              <strong>预订信息确认</strong>
            </div>
            <Divider style={{ margin: '8px 0' }} />
            <Row gutter={[16, 8]}>
              <Col span={12}>
                <div style={{ color: '#8c8c8c' }}>会议室</div>
                <div style={{ fontWeight: 500 }}>
                  {allRooms.find(r => r.id === selectedRoom)?.name}
                </div>
              </Col>
              <Col span={12}>
                <div style={{ color: '#8c8c8c' }}>容纳人数</div>
                <div style={{ fontWeight: 500 }}>
                  {allRooms.find(r => r.id === selectedRoom)?.capacity} 人
                </div>
              </Col>
              <Col span={12}>
                <div style={{ color: '#8c8c8c' }}>开始时间</div>
                <div style={{ fontWeight: 500 }}>
                  {selectedTimeRange[0].format('YYYY-MM-DD HH:mm')}
                </div>
              </Col>
              <Col span={12}>
                <div style={{ color: '#8c8c8c' }}>结束时间</div>
                <div style={{ fontWeight: 500 }}>
                  {selectedTimeRange[1].format('YYYY-MM-DD HH:mm')}
                </div>
              </Col>
              <Col span={24}>
                <div style={{ color: '#8c8c8c' }}>时长</div>
                <div style={{ fontWeight: 500 }}>
                  {selectedTimeRange[1].diff(selectedTimeRange[0], 'hour', true).toFixed(1)} 小时
                </div>
              </Col>
            </Row>
          </Space>
        </Card>
      )}
    </motion.div>
  );

  // 渲染第二步
  const renderStep2 = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
    >
      <Alert
        message="提示"
        description="请填写会议详情并选择参会人员。系统会自动发送会议通知。"
        type="info"
        showIcon
        style={{ marginBottom: 24 }}
      />

      <Form.Item
        name="title"
        label="会议主题"
        rules={[
          { required: true, message: '请输入会议主题' },
          { min: 4, message: '会议主题至少4个字符' },
          { max: 50, message: '会议主题最多50个字符' },
        ]}
      >
        <Input
          placeholder="请输入会议主题"
          maxLength={50}
          showCount
        />
      </Form.Item>

      <Form.Item
        name="purpose"
        label="会议目的"
        rules={[{ max: 200, message: '会议目的最多200个字符' }]}
      >
        <TextArea
          placeholder="请简要描述会议目的和议程"
          rows={4}
          maxLength={200}
          showCount
        />
      </Form.Item>

      <Form.Item
        name="participantsData"
        label="参会人员"
        rules={[
          { required: true, message: '请选择参会人员' },
        ]}
      >
        <OrgCascader placeholder="搜索并添加参会人" />
      </Form.Item>

      <Divider>通知设置</Divider>

      <Form.Item
        name="sendEmail"
        valuePropName="checked"
        initialValue={true}
      >
        <Checkbox>
          <Space>
            <MailOutlined />
            <span>发送邮件通知</span>
          </Space>
        </Checkbox>
      </Form.Item>

      <Form.Item
        name="sendSMS"
        valuePropName="checked"
        initialValue={false}
      >
        <Checkbox>
          <Space>
            <MessageOutlined />
            <span>发送短信通知</span>
          </Space>
        </Checkbox>
      </Form.Item>
    </motion.div>
  );

  return (
    <Modal
      title={
        <Space>
          <CalendarOutlined />
          <span>{mode === 'create' ? '新建会议预订' : '编辑会议预订'}</span>
        </Space>
      }
      open={visible}
      onCancel={handleClose}
      width={700}
      footer={null}
      destroyOnHidden
    >
      <div className="step-booking-form">
        <Steps
          current={currentStep}
          items={steps}
          style={{ marginBottom: 32 }}
        />

        <Form
          form={form}
          layout="vertical"
          autoComplete="off"
        >
          <AnimatePresence mode="wait">
            {currentStep === 0 && renderStep1()}
            {currentStep === 1 && renderStep2()}
          </AnimatePresence>
        </Form>

        <Divider />

        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button onClick={handleClose}>
            取消
          </Button>
          
          <Space>
            {currentStep > 0 && (
              <Button onClick={handlePrev}>
                上一步
              </Button>
            )}
            
            {currentStep < steps.length - 1 && (
              <Button
                type="primary"
                onClick={handleNext}
                disabled={!!conflictInfo}
              >
                下一步
              </Button>
            )}
            
            {currentStep === steps.length - 1 && (
              <Button
                type="primary"
                onClick={handleSubmit}
                loading={loading}
              >
                {mode === 'create' ? '提交预订' : '保存修改'}
              </Button>
            )}
          </Space>
        </div>
      </div>
    </Modal>
  );
};