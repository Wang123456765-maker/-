import React, { useState } from 'react';
import {
  Card,
  Descriptions,
  Button,
  Space,
  Tag,
  Timeline,
  Avatar,
  List,
  Divider,
  Badge,
  Modal,
  Form,
  Input,
  App,
} from 'antd';
import {
  ArrowLeftOutlined,
  ClockCircleOutlined,
  UserOutlined,
  HomeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  EditOutlined,
  DeleteOutlined,
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { motion } from 'motion/react';
import dayjs from 'dayjs';
import { useNavigate, useParams } from 'react-router';

const { TextArea } = Input;

/**
 * 预订详情页面
 * 展示预订的完整信息、审批流程、参会人员等
 */
export const BookingDetailPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { message, modal } = App.useApp();
  
  const [approvalModalVisible, setApprovalModalVisible] = useState(false);
  const [approvalType, setApprovalType] = useState('approve');
  const [form] = Form.useForm();

  // Mock 预订详情数据
  const booking = {
    id: 1,
    title: '产品需求评审会',
    status: 'approved',
    room: {
      id: 1,
      name: '301会议室',
      location: '3楼东侧',
      capacity: 10,
      equipment: ['投影仪', '白板', '视频会议'],
    },
    startTime: '2026-03-08 14:00',
    endTime: '2026-03-08 16:00',
    duration: 2,
    purpose: '讨论Q2产品规划和需求优先级，评审新功能需求文档，确定开发排期。',
    creator: {
      id: 1,
      name: '张三',
      department: '技术部',
      email: 'zhangsan@example.com',
      phone: '13800138001',
    },
    participants: [
      {
        id: 1,
        name: '张三',
        department: '技术部',
        role: '前端开发',
        email: 'zhangsan@example.com',
        phone: '13800138001',
        status: 'accepted', // accepted, declined, pending
      },
      {
        id: 2,
        name: '李四',
        department: '技术部',
        role: '后端开发',
        email: 'lisi@example.com',
        phone: '13800138002',
        status: 'accepted',
      },
      {
        id: 4,
        name: '赵六',
        department: '产品部',
        role: '产品经理',
        email: 'zhaoliu@example.com',
        phone: '13800138004',
        status: 'pending',
      },
      {
        id: 5,
        name: '孙七',
        department: '产品部',
        role: 'UI设计师',
        email: 'sunqi@example.com',
        phone: '13800138005',
        status: 'accepted',
      },
    ],
    approvalFlow: [
      {
        id: 1,
        type: 'create',
        operator: '张三',
        time: '2026-03-06 10:30',
        status: 'completed',
        remark: '创建预订申请',
      },
      {
        id: 2,
        type: 'approve',
        operator: '李经理',
        time: '2026-03-06 14:20',
        status: 'completed',
        opinion: '同意，请按时参会',
      },
    ],
    notifySettings: {
      email: true,
      sms: true,
    },
    createdAt: '2026-03-06 10:30',
    updatedAt: '2026-03-06 14:20',
  };

  // 状态配置
  const statusConfig = {
    draft: { text: '草稿', color: 'default', icon: '📝' },
    pending_approval: { text: '待审批', color: 'orange', icon: '⏳' },
    approved: { text: '已批准', color: 'green', icon: '✅' },
    rejected: { text: '已拒绝', color: 'red', icon: '❌' },
    cancelled: { text: '已取消', color: 'default', icon: '🚫' },
    ongoing: { text: '进行中', color: 'blue', icon: '▶️' },
    completed: { text: '已结束', color: 'default', icon: '🏁' },
  };

  // 参会状态配置
  const participantStatusConfig = {
    accepted: { text: '已接受', color: 'success' },
    declined: { text: '已拒绝', color: 'error' },
    pending: { text: '待确认', color: 'warning' },
  };

  const currentStatus = statusConfig[booking.status];

  // 处理审批
  const handleApproval = (type) => {
    setApprovalType(type);
    setApprovalModalVisible(true);
    form.resetFields();
  };

  // 提交审批
  const handleApprovalSubmit = async () => {
    try {
      const values = await form.validateFields();
      const action = approvalType === 'approve' ? '批准' : '拒绝';
      message.success(`已${action}预订`);
      setApprovalModalVisible(false);
      // 刷新页面或更新状态
      navigate('/booking-list');
    } catch (error) {
      console.error('审批失败', error);
    }
  };

  // 删除预订
  const handleDelete = () => {
    modal.confirm({
      title: '确认删除',
      content: '确定要删除这个预订吗？删除后无法恢复。',
      okText: '确定删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: () => {
        message.success('预订已删除');
        navigate('/booking-list');
      },
    });
  };

  // 取消预订
  const handleCancel = () => {
    modal.confirm({
      title: '取消预订',
      content: '确定要取消这个预订吗？',
      okText: '确定取消',
      okType: 'danger',
      cancelText: '返回',
      onOk: () => {
        message.success('预订已取消');
        navigate('/booking-list');
      },
    });
  };

  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>
      {/* 顶部导航 */}
      <div style={{ marginBottom: 24 }}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/booking-list')}
          style={{ marginBottom: 16 }}
        >
          返回列表
        </Button>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0, marginBottom: 8 }}>
              {booking.title}
            </h2>
            <Space>
              <Tag color={currentStatus.color} style={{ fontSize: 14, padding: '4px 12px' }}>
                {currentStatus.icon} {currentStatus.text}
              </Tag>
              <span style={{ color: '#8c8c8c' }}>
                创建于 {booking.createdAt}
              </span>
            </Space>
          </div>

          <Space>
            {booking.status === 'draft' && (
              <>
                <Button
                  icon={<EditOutlined />}
                  onClick={() => navigate(`/booking-edit/${booking.id}`)}
                >
                  编辑
                </Button>
                <Button
                  danger
                  icon={<DeleteOutlined />}
                  onClick={handleDelete}
                >
                  删除
                </Button>
              </>
            )}
            {booking.status === 'pending_approval' && (
              <>
                <Button
                  type="primary"
                  icon={<CheckCircleOutlined />}
                  onClick={() => handleApproval('approve')}
                  style={{ background: '#52c41a', borderColor: '#52c41a' }}
                >
                  批准
                </Button>
                <Button
                  danger
                  icon={<CloseCircleOutlined />}
                  onClick={() => handleApproval('reject')}
                >
                  拒绝
                </Button>
                <Button onClick={handleCancel}>
                  取消预订
                </Button>
              </>
            )}
            {booking.status === 'approved' && (
              <Button type="primary">
                进入会议
              </Button>
            )}
          </Space>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        {/* 左侧：详细信息 */}
        <div>
          {/* 基本信息 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card title="基本信息" style={{ marginBottom: 24 }}>
              <Descriptions column={2} bordered>
                <Descriptions.Item label={<><HomeOutlined /> 会议室</>} span={2}>
                  <Space orientation="vertical" size={0}>
                    <span style={{ fontWeight: 600, fontSize: 16 }}>{booking.room.name}</span>
                    <span style={{ color: '#8c8c8c', fontSize: 12 }}>
                      <EnvironmentOutlined /> {booking.room.location} · 容纳{booking.room.capacity}人
                    </span>
                  </Space>
                </Descriptions.Item>
                
                <Descriptions.Item label={<><ClockCircleOutlined /> 开始时间</>}>
                  {dayjs(booking.startTime).format('YYYY-MM-DD HH:mm')}
                </Descriptions.Item>
                <Descriptions.Item label="结束时间">
                  {dayjs(booking.endTime).format('YYYY-MM-DD HH:mm')}
                </Descriptions.Item>
                
                <Descriptions.Item label="会议时长" span={2}>
                  <Tag color="blue">{booking.duration} 小时</Tag>
                </Descriptions.Item>
                
                <Descriptions.Item label="会议室设备" span={2}>
                  <Space wrap>
                    {booking.room.equipment.map(eq => (
                      <Tag key={eq} color="geekblue">{eq}</Tag>
                    ))}
                  </Space>
                </Descriptions.Item>
                
                <Descriptions.Item label={<><UserOutlined /> 发起人</>} span={2}>
                  <Space>
                    <Avatar icon={<UserOutlined />} />
                    <div>
                      <div style={{ fontWeight: 500 }}>{booking.creator.name}</div>
                      <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                        {booking.creator.department}
                      </div>
                    </div>
                  </Space>
                </Descriptions.Item>
                
                <Descriptions.Item label="会议目的" span={2}>
                  {booking.purpose}
                </Descriptions.Item>
                
                <Descriptions.Item label="通知方式" span={2}>
                  <Space>
                    {booking.notifySettings.email && (
                      <Tag icon={<MailOutlined />} color="cyan">邮件通知</Tag>
                    )}
                    {booking.notifySettings.sms && (
                      <Tag icon={<PhoneOutlined />} color="green">短信提醒</Tag>
                    )}
                  </Space>
                </Descriptions.Item>
              </Descriptions>
            </Card>
          </motion.div>

          {/* 参会人员 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card
              title={
                <Space>
                  <TeamOutlined />
                  参会人员
                  <Badge count={booking.participants.length} style={{ backgroundColor: '#52c41a' }} />
                </Space>
              }
              style={{ marginBottom: 24 }}
            >
              <List
                dataSource={booking.participants}
                renderItem={item => (
                  <List.Item>
                    <List.Item.Meta
                      avatar={<Avatar icon={<UserOutlined />} />}
                      title={
                        <Space>
                          <span>{item.name}</span>
                          <Tag color="blue" style={{ fontSize: 11 }}>{item.role}</Tag>
                          <Badge
                            status={participantStatusConfig[item.status].color}
                            text={participantStatusConfig[item.status].text}
                          />
                        </Space>
                      }
                      description={
                        <Space separator={<Divider orientation="vertical" />}>
                          <span>{item.department}</span>
                          <span><MailOutlined /> {item.email}</span>
                          <span><PhoneOutlined /> {item.phone}</span>
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            </Card>
          </motion.div>
        </div>

        {/* 右侧：审批流程 */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card title="审批流程" style={{ marginBottom: 24 }}>
            <Timeline
              items={booking.approvalFlow.map((flow, index) => {
                const isLast = index === booking.approvalFlow.length - 1;
                const icon = flow.type === 'create' ? (
                  <ClockCircleOutlined style={{ fontSize: 16 }} />
                ) : flow.status === 'completed' ? (
                  <CheckCircleOutlined style={{ fontSize: 16, color: '#52c41a' }} />
                ) : (
                  <ClockCircleOutlined style={{ fontSize: 16, color: '#faad14' }} />
                );

                return {
                  key: flow.id,
                  dot: icon,
                  color: flow.status === 'completed' ? 'green' : 'gray',
                  children: (
                    <div style={{ paddingBottom: isLast ? 0 : 16 }}>
                      <div style={{ fontWeight: 600, marginBottom: 4 }}>
                        {flow.remark || (flow.type === 'approve' ? '审批' : '创建')}
                      </div>
                      <div style={{ color: '#8c8c8c', fontSize: 12, marginBottom: 4 }}>
                        {flow.operator} · {flow.time}
                      </div>
                      {flow.opinion && (
                        <div style={{
                          background: '#f5f5f5',
                          padding: '8px 12px',
                          borderRadius: 4,
                          fontSize: 12,
                          marginTop: 8,
                        }}>
                          <strong>审批意见：</strong>{flow.opinion}
                        </div>
                      )}
                    </div>
                  )
                };
              })}
            />
          </Card>

          {/* 快捷信息卡片 */}
          <Card
            title="快捷信息"
            size="small"
            style={{ background: '#f5f5f5' }}
          >
            <Space orientation="vertical" size={12} style={{ width: '100%' }}>
              <div>
                <div style={{ color: '#8c8c8c', fontSize: 12, marginBottom: 4 }}>
                  预订编号
                </div>
                <div style={{ fontFamily: 'monospace', fontSize: 13 }}>
                  #{booking.id.toString().padStart(6, '0')}
                </div>
              </div>
              <Divider style={{ margin: 0 }} />
              <div>
                <div style={{ color: '#8c8c8c', fontSize: 12, marginBottom: 4 }}>
                  创建时间
                </div>
                <div style={{ fontSize: 13 }}>
                  {booking.createdAt}
                </div>
              </div>
              <Divider style={{ margin: 0 }} />
              <div>
                <div style={{ color: '#8c8c8c', fontSize: 12, marginBottom: 4 }}>
                  最后更新
                </div>
                <div style={{ fontSize: 13 }}>
                  {booking.updatedAt}
                </div>
              </div>
            </Space>
          </Card>
        </motion.div>
      </div>

      {/* 审批窗 */}
      <Modal
        title={approvalType === 'approve' ? '批准预订' : '拒绝预订'}
        open={approvalModalVisible}
        onOk={handleApprovalSubmit}
        onCancel={() => setApprovalModalVisible(false)}
        okText="提交"
        cancelText="取消"
      >
        <div style={{ marginBottom: 16, padding: 12, background: '#f5f5f5', borderRadius: 8 }}>
          <div><strong>会议主题：</strong>{booking.title}</div>
          <div><strong>会议室：</strong>{booking.room.name}</div>
          <div><strong>时间：</strong>{booking.startTime} - {dayjs(booking.endTime).format('HH:mm')}</div>
          <div><strong>发起人：</strong>{booking.creator.name}</div>
        </div>
        
        <Form form={form} layout="vertical">
          <Form.Item
            name="opinion"
            label="审批意见"
            rules={[{ required: true, message: '请输入审批意见' }]}
          >
            <TextArea
              rows={4}
              placeholder={approvalType === 'approve' ? '请输入批准意见（选填）' : '请输入拒绝原因'}
              maxLength={200}
              showCount
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};