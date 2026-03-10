import React from 'react';
import { Modal, Form, Select, Input, Alert, List, Tag, App } from 'antd';
import { WarningOutlined, ClockCircleOutlined, HomeOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { TextArea } = Input;

/**
 * 批量取消预订弹窗组件
 * 支持选择取消原因，并展示待取消的预订列表
 */
export const BatchCancelModal = ({ visible, bookings, onCancel, onConfirm }) => {
  const { message } = App.useApp();
  const [form] = Form.useForm();

  // 取消原因选项
  const cancelReasons = [
    { label: '会议室冲突', value: 'conflict' },
    { label: '时间调整', value: 'reschedule' },
    { label: '参会人员变更', value: 'participant_change' },
    { label: '会议取消', value: 'cancelled' },
    { label: '其他原因', value: 'other' },
  ];

  // 处理确认
  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      await onConfirm(values);
      form.resetFields();
    } catch (error) {
      console.error('表单验证失败', error);
    }
  };

  // 处理取消
  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  return (
    <Modal
      title={
        <span>
          <WarningOutlined style={{ color: '#faad14', marginRight: 8 }} />
          批量取消预订
        </span>
      }
      open={visible}
      onOk={handleOk}
      onCancel={handleCancel}
      width={700}
      okText="确认取消"
      cancelText="返回"
      okButtonProps={{ danger: true }}
    >
      <Alert
        message={`即将取消 ${bookings.length} 个预订`}
        description="取消后将无法恢复，请确认操作"
        type="warning"
        showIcon
        style={{ marginBottom: 16 }}
      />

      {/* 待取消的预订列表 */}
      <div style={{ marginBottom: 16 }}>
        <h4 style={{ marginBottom: 12 }}>待取消的预订：</h4>
        <div
          style={{
            maxHeight: 200,
            overflow: 'auto',
            border: '1px solid #f0f0f0',
            borderRadius: 8,
            padding: 8,
          }}
        >
          <List
            dataSource={bookings}
            size="small"
            renderItem={item => (
              <List.Item
                style={{
                  padding: '8px 12px',
                  background: '#fafafa',
                  borderRadius: 4,
                  marginBottom: 8,
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 500, marginBottom: 4 }}>
                    {item.title}
                    {item.status === 'draft' && (
                      <Tag color="default" style={{ marginLeft: 8 }}>草稿</Tag>
                    )}
                    {item.status === 'pending_approval' && (
                      <Tag color="orange" style={{ marginLeft: 8 }}>待审批</Tag>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                    <HomeOutlined style={{ marginRight: 4 }} />
                    {item.room} ·
                    <ClockCircleOutlined style={{ marginLeft: 8, marginRight: 4 }} />
                    {item.startTime} - {item.endTime.split(' ')[1]}
                  </div>
                </div>
              </List.Item>
            )}
          />
        </div>
      </div>

      {/* 取消原因表单 */}
      <Form
        form={form}
        layout="vertical"
      >
        <Form.Item
          name="reason"
          label="取消原因"
          rules={[{ required: false, message: '请选择取消原因' }]}
        >
          <Select
            placeholder="请选择取消原因（可选）"
            options={cancelReasons}
            allowClear
          />
        </Form.Item>

        <Form.Item
          name="remark"
          label="备注说明"
          rules={[{ required: false }]}
        >
          <TextArea
            rows={4}
            placeholder="可以在此补充说明取消原因（选填）"
            maxLength={200}
            showCount
          />
        </Form.Item>
      </Form>

      <Alert
        message="操作提示"
        description={
          <ul style={{ marginBottom: 0, paddingLeft: 20 }}>
            <li>取消后相关参会人员将收到通知</li>
            <li>已批准的预订取消后会议室将被释放</li>
            <li>草稿状态的预订将被直接删除</li>
          </ul>
        }
        type="info"
        showIcon
        style={{ marginTop: 16 }}
      />
    </Modal>
  );
};
