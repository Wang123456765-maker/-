import React, { useEffect, useState } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Select,
  DatePicker,
  Input,
  App,
  Popconfirm,
  Alert,
  Empty,
} from 'antd';
import {
  PlusOutlined,
  CheckOutlined,
  CloseOutlined,
  SearchOutlined,
  BankOutlined,
  SwapOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { getBookings, getMeetingRooms } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { PERMISSIONS } from '../../common/permissions';
import { ROLES } from '../../common/roles';
import { hasPermission } from '../../utils/auth';

const { RangePicker } = DatePicker;
const { TextArea } = Input;

export const BookingPage = () => {
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [filterStatus, setFilterStatus] = useState(null);
  const [form] = Form.useForm();
  const { user, permissions, currentTenant } = useAuthStore();
  const { message } = App.useApp();

  const canCreate = hasPermission(permissions, PERMISSIONS.BOOKING_CREATE);
  const canApprove = hasPermission(permissions, PERMISSIONS.BOOKING_APPROVE);
  const canViewAll = hasPermission(permissions, PERMISSIONS.BOOKING_VIEW_ALL);

  useEffect(() => {
    if (currentTenant?.id) {
      loadBookings();
      loadRooms();
    }
  }, [currentTenant?.id, currentTenant?.role, user?.id]);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const response = await getBookings(currentTenant.id, user?.id, currentTenant.role);
      setBookings(response.data);
    } catch (error) {
      message.error('加载预订列表失败');
    } finally {
      setLoading(false);
    }
  };

  const loadRooms = async () => {
    try {
      const response = await getMeetingRooms(currentTenant.id);
      setRooms(response.data);
    } catch (error) {
      console.error('加载会议室失败');
    }
  };

  const handleAdd = () => {
    form.resetFields();
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      message.success('预订申请已提交，等待审批');
      setModalVisible(false);
      loadBookings();
    } catch (error) {
      console.error('表单验证失败', error);
    }
  };

  const handleApprove = async (id) => {
    message.success('已批准预订');
    loadBookings();
  };

  const handleReject = async (id) => {
    message.success('已拒绝预订');
    loadBookings();
  };

  const handleCancel = async (id) => {
    message.success('已取消预订');
    loadBookings();
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'orange',
      approved: 'green',
      rejected: 'red',
    };
    return colors[status] || 'default';
  };

  const getStatusText = (status) => {
    const texts = {
      pending: '待审批',
      approved: '已批准',
      rejected: '已拒绝',
    };
    return texts[status] || status;
  };

  const columns = [
    {
      title: '会议室',
      dataIndex: 'roomName',
      key: 'roomName',
      width: 150,
    },
    ...(canViewAll ? [{
      title: '预订人',
      dataIndex: 'userName',
      key: 'userName',
      width: 100,
    }] : []),
    {
      title: '开始时间',
      dataIndex: 'startTime',
      key: 'startTime',
      width: 160,
    },
    {
      title: '结束时间',
      dataIndex: 'endTime',
      key: 'endTime',
      width: 160,
    },
    {
      title: '用途',
      dataIndex: 'purpose',
      key: 'purpose',
      width: 150,
      ellipsis: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => (
        <Tag color={getStatusColor(status)}>
          {getStatusText(status)}
        </Tag>
      ),
    },
    {
      title: '申请时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space>
          {canApprove && record.status === 'pending' && (
            <>
              <Popconfirm
                title="确定要批准这个预订吗？"
                onConfirm={() => handleApprove(record.id)}
                okText="确定"
                cancelText="取消"
              >
                <Button
                  type="link"
                  size="small"
                  icon={<CheckOutlined />}
                >
                  批准
                </Button>
              </Popconfirm>
              <Popconfirm
                title="确定要拒绝这个预订吗？"
                onConfirm={() => handleReject(record.id)}
                okText="确定"
                cancelText="取消"
              >
                <Button
                  type="link"
                  size="small"
                  danger
                  icon={<CloseOutlined />}
                >
                  拒绝
                </Button>
              </Popconfirm>
            </>
          )}
          {!canApprove && record.userId === user?.id && record.status === 'pending' && (
            <Popconfirm
              title="确定要取消这个预订吗？"
              onConfirm={() => handleCancel(record.id)}
              okText="确定"
              cancelText="取消"
            >
              <Button type="link" size="small" danger>
                取消预订
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  const filteredBookings = filterStatus
    ? bookings.filter(b => b.status === filterStatus)
    : bookings;

  // 检查是否是平台管理中心且无数据
  const isPlatformWithNoData = currentTenant?.code === 'PLATFORM' && bookings.length === 0 && !loading;

  return (
    <div>
      <Card>
        {/* 平台管理中心空状态提示 */}
        {isPlatformWithNoData && (
          <Alert
            message="平台管理中心"
            description={
              <div>
                <p style={{ marginBottom: 8 }}>
                  <BankOutlined /> 当前在平台管理模式下，不显示具体企业的业务数据。
                </p>
                <p style={{ marginBottom: 0 }}>
                  <SwapOutlined /> 请切换到具体企业（如<strong> 科技创新有限公司</strong>）查看预订数据。
                </p>
              </div>
            }
            type="info"
            showIcon
            style={{ marginBottom: 24 }}
          />
        )}

        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <Space>
            <Select
              placeholder="筛选状态"
              style={{ width: 120 }}
              allowClear
              onChange={setFilterStatus}
            >
              <Select.Option value="pending">待审批</Select.Option>
              <Select.Option value="approved">已批准</Select.Option>
              <Select.Option value="rejected">已拒绝</Select.Option>
            </Select>
            <Input
              placeholder="搜索会议室或预订人"
              prefix={<SearchOutlined />}
              style={{ width: 250 }}
            />
          </Space>
          {canCreate && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
            >
              新建预订
            </Button>
          )}
        </div>

        <Table
          columns={columns}
          dataSource={filteredBookings}
          rowKey="id"
          loading={loading}
          locale={{
            emptyText: isPlatformWithNoData ? (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="暂无数据"
              />
            ) : undefined,
          }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>

      <Modal
        title="新建预订"
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
        >
          <Form.Item
            name="roomId"
            label="选择会议室"
            rules={[{ required: true, message: '请选择会议室' }]}
          >
            <Select placeholder="请选择会议室">
              {rooms.filter(r => r.status === 'available').map(room => (
                <Select.Option key={room.id} value={room.id}>
                  {room.name} - 可容纳{room.capacity}人
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="timeRange"
            label="预订时间"
            rules={[{ required: true, message: '请选择预订时间' }]}
          >
            <RangePicker
              showTime
              format="YYYY-MM-DD HH:mm"
              style={{ width: '100%' }}
              disabledDate={(current) => {
                return current && current < dayjs().startOf('day');
              }}
            />
          </Form.Item>

          <Form.Item
            name="purpose"
            label="用途说明"
            rules={[{ required: true, message: '请输入用途说明' }]}
          >
            <TextArea
              rows={4}
              placeholder="请描述会议用途、参会人员等信息"
              maxLength={200}
              showCount
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};
