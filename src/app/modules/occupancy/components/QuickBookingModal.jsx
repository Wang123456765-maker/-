import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, DatePicker, Select, Alert, App } from 'antd';
import { ClockCircleOutlined, UserOutlined, FileTextOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { RangePicker } = DatePicker;
const { Option } = Select;

/**
 * 快速预订弹窗组件
 */
export const QuickBookingModal = ({ visible, room, onCancel, onSuccess }) => {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const [conflictCheck, setConflictCheck] = useState(null);
  const [loading, setLoading] = useState(false);

  // 重置表单
  useEffect(() => {
    if (visible && room) {
      // 检查房间状态
      if (room.status === 'maintenance' || room.status === 'fault') {
        message.warning(`该会议室处于${room.status === 'maintenance' ? '维护中' : '故障'}状态，无法预订`);
        onCancel();
        return;
      }

      const now = dayjs();
      const defaultStart = now.add(5, 'minute').startOf('minute');
      const defaultEnd = defaultStart.add(1, 'hour');
      
      form.setFieldsValue({
        room: room.name,
        timeRange: [defaultStart, defaultEnd],
        title: '',
        participants: [],
        description: '',
      });
      
      // 检查冲突
      checkConflict(defaultStart, defaultEnd);
    }
  }, [visible, room, form]);

  // 模拟冲突检测
  const checkConflict = (start, end) => {
    if (!room) return;
    
    // 模拟检测逻辑
    const hasConflict = Math.random() < 0.2; // 20% 概率有冲突
    
    if (hasConflict) {
      setConflictCheck({
        hasConflict: true,
        message: '该时段已有预订，请选择其他时间',
        conflictMeeting: {
          title: '产品评审会',
          time: '14:00 - 15:30'
        }
      });
    } else {
      setConflictCheck({
        hasConflict: false,
        message: '该时段可用',
      });
    }
  };

  // 时间范围变化
  const handleTimeRangeChange = (dates) => {
    if (dates && dates[0] && dates[1]) {
      checkConflict(dates[0], dates[1]);
    } else {
      setConflictCheck(null);
    }
  };

  // 提交预订
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      if (conflictCheck?.hasConflict) {
        message.error('请选择其他时间段');
        return;
      }

      setLoading(true);
      
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      message.success('预订成功！');
      setLoading(false);
      onSuccess();
      form.resetFields();
    } catch (error) {
      console.error('预订失败:', error);
      setLoading(false);
    }
  };

  return (
    <Modal
      title={
        <div>
          <div style={{ fontSize: 16, fontWeight: 600 }}>⚡ 快速预订</div>
          <div style={{ fontSize: 13, fontWeight: 'normal', color: 'var(--text-secondary)', marginTop: 4 }}>
            {room?.name}
          </div>
        </div>
      }
      open={visible}
      onCancel={onCancel}
      onOk={handleSubmit}
      confirmLoading={loading}
      okText="确认预订"
      cancelText="取消"
      width={560}
      destroyOnClose
    >
      {/* 会议室信息提示 */}
      <Alert
        message={
          <div style={{ fontSize: 13 }}>
            <div><strong>会议室：</strong>{room?.name}</div>
            <div><strong>容量：</strong>{room?.capacity} 人</div>
            <div><strong>设备：</strong>{room?.equipment.join('、')}</div>
          </div>
        }
        type="info"
        showIcon
        style={{ marginBottom: 24 }}
      />

      <Form
        form={form}
        layout="vertical"
        requiredMark="optional"
      >
        {/* 会议室（只读） */}
        <Form.Item
          name="room"
          label="会议室"
        >
          <Input disabled prefix={<UserOutlined />} />
        </Form.Item>

        {/* 时间范围 */}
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
            onChange={handleTimeRangeChange}
            disabledDate={(current) => {
              // 不能选择过去的日期
              return current && current < dayjs().startOf('day');
            }}
          />
        </Form.Item>

        {/* 冲突检测提示 */}
        {conflictCheck && (
          <Alert
            message={conflictCheck.hasConflict ? '时间冲突' : '时间可用'}
            description={
              conflictCheck.hasConflict ? (
                <div>
                  {conflictCheck.message}
                  <div style={{ marginTop: 4, fontSize: 12 }}>
                    冲突会议: {conflictCheck.conflictMeeting.title} ({conflictCheck.conflictMeeting.time})
                  </div>
                </div>
              ) : (
                conflictCheck.message
              )
            }
            type={conflictCheck.hasConflict ? 'error' : 'success'}
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}

        {/* 会议主题 */}
        <Form.Item
          name="title"
          label="会议主题"
          rules={[{ required: true, message: '请输入会议主题' }]}
        >
          <Input 
            placeholder="请输入会议主题" 
            prefix={<FileTextOutlined />}
            maxLength={50}
            showCount
          />
        </Form.Item>

        {/* 参会人 */}
        <Form.Item
          name="participants"
          label="参会人"
        >
          <Select
            mode="multiple"
            placeholder="选择参会人（可选）"
            maxTagCount={3}
            filterOption={(input, option) =>
              option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
            }
          >
            <Option value="user1">张三 (技术部)</Option>
            <Option value="user2">李四 (产品部)</Option>
            <Option value="user3">王五 (设计部)</Option>
            <Option value="user4">赵六 (市场部)</Option>
            <Option value="user5">孙七 (运营部)</Option>
          </Select>
        </Form.Item>

        {/* 会议描述 */}
        <Form.Item
          name="description"
          label="会议描述"
        >
          <TextArea
            rows={3}
            placeholder="请输入会议描述（可选）"
            maxLength={200}
            showCount
          />
        </Form.Item>
      </Form>

      {/* 提示信息 */}
      <div style={{ 
        marginTop: 16, 
        padding: 12, 
        background: 'var(--hover-bg)',
        borderRadius: 8,
        fontSize: 12,
        color: 'var(--text-secondary)'
      }}>
        <ClockCircleOutlined style={{ marginRight: 6 }} />
        提交后将立即创建预订，请确认信息准确无误
      </div>
    </Modal>
  );
};