import React, { useState, useMemo } from 'react';
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Space,
  Tag,
  message,
  Tabs,
  Descriptions,
  Badge,
  Tooltip,
  Empty,
  Alert,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SafetyOutlined,
  UserOutlined,
  EyeOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { ROLES, ROLE_NAMES } from '../../common/roles';
import { PERMISSIONS, ROLE_PERMISSIONS } from '../../common/permissions';
import { PermissionTree } from '../../components/PermissionTree';
import { useAuthStore } from '../../store/authStore';

const { TextArea } = Input;
const { TabPane } = Tabs;

/**
 * 角色管理页面
 * 支持角色的增删改查和权限配置
 */
export const RoleManagementPage = () => {
  const { user, permissions: userPermissions } = useAuthStore();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create', 'edit', 'view'
  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedPermissions, setSelectedPermissions] = useState([]);

  // 删除确认相关状态
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deletingRole, setDeletingRole] = useState(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState('');

  // 模拟角色数据（实际项目中应该从后端获取）
  const [roles, setRoles] = useState([
    {
      id: '1',
      code: ROLES.SUPER_ADMIN,
      name: ROLE_NAMES[ROLES.SUPER_ADMIN],
      description: '拥有系统所有权限，可以管理平台所有功能',
      permissions: ROLE_PERMISSIONS[ROLES.SUPER_ADMIN],
      userCount: 2,
      isSystem: true, // 系统内置角色，不可删除
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01',
    },
    {
      id: '2',
      code: ROLES.ADMIN,
      name: ROLE_NAMES[ROLES.ADMIN],
      description: '企业管理员，可以管理企业内的会议室、成员和账单',
      permissions: ROLE_PERMISSIONS[ROLES.ADMIN],
      userCount: 15,
      isSystem: true,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01',
    },
    {
      id: '3',
      code: ROLES.EMPLOYEE,
      name: ROLE_NAMES[ROLES.EMPLOYEE],
      description: '普通员工，可以查看会议室和管理自己的预订',
      permissions: ROLE_PERMISSIONS[ROLES.EMPLOYEE],
      userCount: 128,
      isSystem: true,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01',
    },
    {
      id: '4',
      code: 'meeting_coordinator',
      name: '会议室协调员',
      description: '负责会议室的日常管理和协调工作',
      permissions: [PERMISSIONS.BOOKING_VIEW, PERMISSIONS.BOOKING_CREATE, PERMISSIONS.ROOM_VIEW],
      userCount: 5,
      isSystem: false,
      createdAt: '2024-02-15',
      updatedAt: '2024-02-15',
    },
    {
      id: '5',
      code: 'booking_specialist',
      name: '预订专员',
      description: '专门负责会议室预订和管理',
      permissions: [PERMISSIONS.BOOKING_VIEW, PERMISSIONS.BOOKING_CREATE, PERMISSIONS.BOOKING_MANAGE],
      userCount: 8,
      isSystem: false,
      createdAt: '2024-02-20',
      updatedAt: '2024-02-20',
    },
    {
      id: '6',
      code: 'finance_specialist',
      name: '财务专员',
      description: '负责账单和财务相关工作',
      permissions: [PERMISSIONS.BILLING_VIEW, PERMISSIONS.BILLING_MANAGE],
      userCount: 3,
      isSystem: false,
      createdAt: '2024-03-01',
      updatedAt: '2024-03-01',
    },
  ]);

  // 检查用户是否有管理权限
  const canManageRoles = useMemo(() => {
    return userPermissions.includes(PERMISSIONS.ROLE_MANAGE);
  }, [userPermissions]);

  // 打开创建角色弹窗
  const handleCreate = () => {
    setModalMode('create');
    setSelectedRole(null);
    setSelectedPermissions([]);
    form.resetFields();
    setIsModalVisible(true);
  };

  // 打开编辑角色弹窗
  const handleEdit = (record) => {
    setModalMode('edit');
    setSelectedRole(record);
    setSelectedPermissions(record.permissions || []);
    form.setFieldsValue({
      name: record.name,
      code: record.code,
      description: record.description,
    });
    setIsModalVisible(true);
  };

  // 打开查看角色弹窗
  const handleView = (record) => {
    setModalMode('view');
    setSelectedRole(record);
    setSelectedPermissions(record.permissions || []);
    form.setFieldsValue({
      name: record.name,
      code: record.code,
      description: record.description,
    });
    setIsModalVisible(true);
  };

  // 打开删除确认弹窗
  const handleDeleteClick = (record) => {
    if (record.isSystem) {
      message.error('系统内置角色不可删除');
      return;
    }

    if (record.userCount > 0) {
      message.error(`该角色下还有 ${record.userCount} 个用户，无法删除`);
      return;
    }

    setDeletingRole(record);
    setDeleteConfirmName('');
    setDeleteModalVisible(true);
  };

  // 删除角色
  const handleDelete = async () => {
    if (!deletingRole) return;

    if (deleteConfirmName !== deletingRole.name) {
      message.error('角色名称输入不正确');
      return;
    }

    setLoading(true);
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setRoles(prevRoles => prevRoles.filter(r => r.id !== deletingRole.id));
      message.success('角色删除成功');
      setDeleteModalVisible(false);
      setDeletingRole(null);
      setDeleteConfirmName('');
    } catch (error) {
      message.error('角色删除失败');
    } finally {
      setLoading(false);
    }
  };

  // 取消删除
  const handleCancelDelete = () => {
    setDeleteModalVisible(false);
    setDeletingRole(null);
    setDeleteConfirmName('');
  };

  // 保存角色
  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));

      if (modalMode === 'create') {
        const newRole = {
          id: Date.now().toString(),
          code: values.code,
          name: values.name,
          description: values.description,
          permissions: selectedPermissions,
          userCount: 0,
          isSystem: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setRoles(prevRoles => [...prevRoles, newRole]);
        message.success('角色创建成功');
      } else if (modalMode === 'edit') {
        setRoles(prevRoles =>
          prevRoles.map(role =>
            role.id === selectedRole.id
              ? {
                  ...role,
                  name: values.name,
                  code: values.code,
                  description: values.description,
                  permissions: selectedPermissions,
                  updatedAt: new Date().toISOString(),
                }
              : role
          )
        );
        message.success('角色更新成功');
      }

      setIsModalVisible(false);
      form.resetFields();
      setSelectedPermissions([]);
    } catch (error) {
      console.error('表单验证失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 关闭弹窗
  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
    setSelectedPermissions([]);
    setSelectedRole(null);
  };

  // 权限变化
  const handlePermissionChange = (permissions) => {
    setSelectedPermissions(permissions);
  };

  // 表格列配置
  const columns = [
    {
      title: '角色名称',
      dataIndex: 'name',
      key: 'name',
      width: 180,
      render: (text, record) => (
        <Space>
          <SafetyOutlined style={{ color: '#1890ff' }} />
          <span className="font-medium">{text}</span>
          {record.isSystem && (
            <Tag color="blue" style={{ marginLeft: 4 }}>
              系统
            </Tag>
          )}
        </Space>
      ),
    },
    {
      title: '角色编码',
      dataIndex: 'code',
      key: 'code',
      width: 150,
      render: (text) => <code className="bg-gray-100 px-2 py-1 rounded">{text}</code>,
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: {
        showTitle: false,
      },
      render: (text) => (
        <Tooltip placement="topLeft" title={text}>
          {text}
        </Tooltip>
      ),
    },
    {
      title: '权限数量',
      dataIndex: 'permissions',
      key: 'permissionCount',
      width: 120,
      align: 'center',
      render: (permissions) => (
        <Badge count={permissions?.length || 0} showZero color="#52c41a" />
      ),
    },
    {
      title: '用户数量',
      dataIndex: 'userCount',
      key: 'userCount',
      width: 120,
      align: 'center',
      render: (count) => (
        <Space>
          <UserOutlined />
          <span>{count}</span>
        </Space>
      ),
    },
    {
      title: '更新时间',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      width: 180,
      render: (date) => new Date(date).toLocaleString('zh-CN'),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
          >
            查看
          </Button>
          {canManageRoles && (
            <>
              <Button
                type="link"
                size="small"
                icon={<EditOutlined />}
                onClick={() => handleEdit(record)}
                disabled={record.isSystem}
              >
                编辑
              </Button>
              <Button
                type="link"
                size="small"
                danger
                icon={<DeleteOutlined />}
                onClick={() => handleDeleteClick(record)}
                disabled={record.isSystem || record.userCount > 0}
              >
                删除
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className="role-management-page p-6">
      <Card
        title={
          <Space>
            <SafetyOutlined style={{ fontSize: 20 }} />
            <span className="text-lg font-semibold">角色管理</span>
          </Space>
        }
        extra={
          canManageRoles && (
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
              创建角色
            </Button>
          )
        }
      >
        <Table
          columns={columns}
          dataSource={roles}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 个角色`,
          }}
          scroll={{ x: 1200 }}
        />
      </Card>

      {/* 角色编辑/创建/查看弹窗 */}
      <Modal
        title={
          modalMode === 'create'
            ? '创建角色'
            : modalMode === 'edit'
            ? '编辑角色'
            : '查看角色详情'
        }
        open={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        width={800}
        confirmLoading={loading}
        okText={modalMode === 'view' ? '关闭' : '保存'}
        cancelText="取消"
        okButtonProps={{
          style: modalMode === 'view' ? {} : undefined,
        }}
        cancelButtonProps={{
          style: modalMode === 'view' ? { display: 'none' } : undefined,
        }}
      >
        <Tabs defaultActiveKey="basic" className="mt-4">
          <TabPane tab="基本信息" key="basic">
            <Form
              form={form}
              layout="vertical"
              disabled={modalMode === 'view'}
            >
              <Form.Item
                label="角色名称"
                name="name"
                rules={[
                  { required: true, message: '请输入角色名称' },
                  { max: 50, message: '角色名称不能超过50个字符' },
                ]}
              >
                <Input placeholder="请输入角色名称" />
              </Form.Item>

              <Form.Item
                label="角色编码"
                name="code"
                rules={[
                  { required: true, message: '请输入角色编码' },
                  {
                    pattern: /^[a-z_]+$/,
                    message: '角色编码只能包含小写字母和下划线',
                  },
                ]}
                extra="角色编码用于系统内部识别，只能包含小写字母和下划线"
              >
                <Input
                  placeholder="例如: custom_role"
                  disabled={modalMode === 'edit'}
                />
              </Form.Item>

              <Form.Item
                label="角色描述"
                name="description"
                rules={[{ max: 200, message: '描述不能超过200个字符' }]}
              >
                <TextArea
                  rows={4}
                  placeholder="请输入角色描述"
                  showCount
                  maxLength={200}
                />
              </Form.Item>
            </Form>

            {modalMode === 'view' && selectedRole && (
              <Descriptions bordered column={1} className="mt-4">
                <Descriptions.Item label="创建时间">
                  {new Date(selectedRole.createdAt).toLocaleString('zh-CN')}
                </Descriptions.Item>
                <Descriptions.Item label="更新时间">
                  {new Date(selectedRole.updatedAt).toLocaleString('zh-CN')}
                </Descriptions.Item>
                <Descriptions.Item label="用户数量">
                  {selectedRole.userCount}
                </Descriptions.Item>
                <Descriptions.Item label="系统角色">
                  {selectedRole.isSystem ? '是' : '否'}
                </Descriptions.Item>
              </Descriptions>
            )}
          </TabPane>

          <TabPane tab={`权限配置 (${selectedPermissions.length})`} key="permissions">
            <div className="py-4">
              <PermissionTree
                checkedPermissions={selectedPermissions}
                onChange={handlePermissionChange}
                disabled={modalMode === 'view'}
              />
            </div>
          </TabPane>
        </Tabs>
      </Modal>

      {/* 删除确认弹窗 */}
      <Modal
        title={
          <Space>
            <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />
            <span>删除角色</span>
          </Space>
        }
        open={deleteModalVisible}
        onOk={handleDelete}
        onCancel={handleCancelDelete}
        confirmLoading={loading}
        okText="删除"
        cancelText="取消"
        okButtonProps={{ danger: true }}
      >
        <Alert
          message="此操作不可恢复"
          description="删除角色后，该角色的所有配置和权限设置将永久丢失，请谨慎操作。"
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
        />
        
        <div style={{ marginBottom: 8 }}>
          确定要删除角色 <strong style={{ color: '#ff4d4f' }}>{deletingRole?.name}</strong> 吗？
        </div>
        
        <div style={{ marginBottom: 8 }}>
          请输入角色名称 <code style={{ background: '#f5f5f5', padding: '2px 6px', borderRadius: 2 }}>{deletingRole?.name}</code> 以确认删除：
        </div>
        
        <Input
          value={deleteConfirmName}
          onChange={(e) => setDeleteConfirmName(e.target.value)}
          placeholder="请输入角色名称"
          autoFocus
        />
      </Modal>
    </div>
  );
};