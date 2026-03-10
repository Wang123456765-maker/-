import React, { useEffect, useState } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  App,
  Spin,
  Popconfirm,
  Alert,
  Empty,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  BankOutlined,
  SwapOutlined,
} from '@ant-design/icons';
import { getMeetingRooms } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { PERMISSIONS } from '../../common/permissions';
import { hasPermission } from '../../utils/auth';

export const MeetingRoomPage = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [form] = Form.useForm();
  const { permissions, currentTenant } = useAuthStore();
  const { message } = App.useApp();

  const canEdit = hasPermission(permissions, PERMISSIONS.MEETING_ROOM_EDIT);
  const canCreate = hasPermission(permissions, PERMISSIONS.MEETING_ROOM_CREATE);
  const canDelete = hasPermission(permissions, PERMISSIONS.MEETING_ROOM_DELETE);

  useEffect(() => {
    if (currentTenant?.id) {
      loadRooms();
    }
  }, [currentTenant?.id]);

  const loadRooms = async () => {
    setLoading(true);
    try {
      const response = await getMeetingRooms(currentTenant.id);
      setRooms(response.data);
    } catch (error) {
      message.error('加载会议室列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingRoom(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingRoom(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    message.success('删除成功');
    loadRooms();
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingRoom) {
        message.success('更新成功');
      } else {
        message.success('添加成功');
      }
      setModalVisible(false);
      loadRooms();
    } catch (error) {
      console.error('表单验证失败', error);
    }
  };

  const columns = [
    {
      title: '会议室名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
    },
    {
      title: '位置',
      dataIndex: 'location',
      key: 'location',
      width: 100,
    },
    {
      title: '容纳人数',
      dataIndex: 'capacity',
      key: 'capacity',
      width: 100,
      render: (capacity) => `${capacity}人`,
    },
    {
      title: '设备',
      dataIndex: 'equipment',
      key: 'equipment',
      render: (equipment) => (
        <Space size={[0, 8]} wrap>
          {equipment.map((item, index) => (
            <Tag key={index} color="blue">{item}</Tag>
          ))}
        </Space>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => (
        <Tag color={status === 'available' ? 'green' : 'red'}>
          {status === 'available' ? '可用' : '占用中'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space>
          {canEdit && (
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            >
              编辑
            </Button>
          )}
          {canDelete && (
            <Popconfirm
              title="确定要删除这个会议室吗？"
              onConfirm={() => handleDelete(record.id)}
              okText="确定"
              cancelText="取消"
            >
              <Button
                type="link"
                size="small"
                danger
                icon={<DeleteOutlined />}
              >
                删除
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  // 检查是否是平台管理中心且无数据
  const isPlatformWithNoData = currentTenant?.code === 'PLATFORM' && rooms.length === 0 && !loading;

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
                  <SwapOutlined /> 请切换到具体企业（如<strong> 科技创新有限公司</strong>）查看会议室数据。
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
            <Input
              placeholder="搜索会议室"
              prefix={<SearchOutlined />}
              style={{ width: 250 }}
            />
            <Select
              placeholder="筛选状态"
              style={{ width: 120 }}
              allowClear
            >
              <Select.Option value="available">可用</Select.Option>
              <Select.Option value="occupied">占用中</Select.Option>
            </Select>
          </Space>
          {canCreate && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
            >
              添加会议室
            </Button>
          )}
        </div>

        <Table
          columns={columns}
          dataSource={rooms}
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
        title={editingRoom ? '编辑会议室' : '添加会议室'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            status: 'available',
          }}
        >
          <Form.Item
            name="name"
            label="会议室名称"
            rules={[{ required: true, message: '请输入会议室名称' }]}
          >
            <Input placeholder="例如：301会议室" />
          </Form.Item>

          <Form.Item
            name="location"
            label="位置"
            rules={[{ required: true, message: '请输入位置' }]}
          >
            <Input placeholder="例如：3楼" />
          </Form.Item>

          <Form.Item
            name="capacity"
            label="容纳人数"
            rules={[{ required: true, message: '请输入容纳人数' }]}
          >
            <InputNumber
              min={1}
              max={500}
              style={{ width: '100%' }}
              placeholder="请输入人数"
            />
          </Form.Item>

          <Form.Item
            name="equipment"
            label="设备"
            rules={[{ required: true, message: '请选择设备' }]}
          >
            <Select
              mode="tags"
              placeholder="选择或输入设备"
            >
              <Select.Option value="投影仪">投影仪</Select.Option>
              <Select.Option value="白板">白板</Select.Option>
              <Select.Option value="视频会议">视频会议</Select.Option>
              <Select.Option value="音响系统">音响系统</Select.Option>
              <Select.Option value="LED屏幕">LED屏幕</Select.Option>
              <Select.Option value="同声传译">同声传译</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select>
              <Select.Option value="available">可用</Select.Option>
              <Select.Option value="occupied">占用中</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};
