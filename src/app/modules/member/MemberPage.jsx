import React, { useEffect, useState, useMemo } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  App,
  Popconfirm,
  Alert,
  Empty,
  Badge,
  Dropdown,
  Upload,
  Switch,
  Row,
  Col,
  Divider,
  Tooltip,
  Drawer,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  UserAddOutlined,
  StopOutlined,
  CheckCircleOutlined,
  BankOutlined,
  SwapOutlined,
  DownOutlined,
  UploadOutlined,
  DownloadOutlined,
  FilterOutlined,
  ClearOutlined,
  UsergroupAddOutlined,
  SafetyOutlined,
} from '@ant-design/icons';
import { getMembers } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { PERMISSIONS } from '../../common/permissions';
import { ROLES, ROLE_NAMES } from '../../common/roles';
import { hasPermission } from '../../utils/auth';

export const MemberPage = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [roleFilter, setRoleFilter] = useState(null);
  const [statusFilter, setStatusFilter] = useState(null);
  const [batchRoleModalVisible, setBatchRoleModalVisible] = useState(false);
  const [importModalVisible, setImportModalVisible] = useState(false);
  
  const [form] = Form.useForm();
  const [batchRoleForm] = Form.useForm();
  const { permissions, currentTenant } = useAuthStore();
  const { message } = App.useApp();

  const canManage = hasPermission(permissions, PERMISSIONS.MEMBER_MANAGE);
  const canViewRoles = hasPermission(permissions, PERMISSIONS.ROLE_VIEW);

  // 模拟自定义角色列表（实际应从后端获取）
  const [customRoles, setCustomRoles] = useState([
    { id: '1', code: 'meeting_coordinator', name: '会议室协调员' },
    { id: '2', code: 'booking_specialist', name: '预订专员' },
    { id: '3', code: 'finance_specialist', name: '财务专员' },
  ]);

  // 合并系统角色和自定义角色
  const allRoles = useMemo(() => {
    const systemRoles = [
      { code: ROLES.ADMIN, name: ROLE_NAMES[ROLES.ADMIN], isSystem: true },
      { code: ROLES.EMPLOYEE, name: ROLE_NAMES[ROLES.EMPLOYEE], isSystem: true },
    ];
    const custom = customRoles.map(r => ({ code: r.code, name: r.name, isSystem: false }));
    return [...systemRoles, ...custom];
  }, [customRoles]);

  useEffect(() => {
    if (currentTenant?.id) {
      loadMembers();
    }
  }, [currentTenant?.id]);

  const loadMembers = async () => {
    setLoading(true);
    try {
      const response = await getMembers(currentTenant.id);
      setMembers(response.data);
    } catch (error) {
      message.error('加载成员列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 过滤后的成员列表
  const filteredMembers = useMemo(() => {
    return members.filter(member => {
      const matchSearch = !searchText || 
        member.name.toLowerCase().includes(searchText.toLowerCase()) ||
        member.email.toLowerCase().includes(searchText.toLowerCase()) ||
        member.department?.toLowerCase().includes(searchText.toLowerCase());
      
      const matchRole = !roleFilter || member.role === roleFilter;
      const matchStatus = !statusFilter || member.status === statusFilter;

      return matchSearch && matchRole && matchStatus;
    });
  }, [members, searchText, roleFilter, statusFilter]);

  // 统计信息
  const statistics = useMemo(() => {
    const total = members.length;
    const active = members.filter(m => m.status === 'active').length;
    const inactive = total - active;
    const admins = members.filter(m => m.role === ROLES.ADMIN).length;

    return { total, active, inactive, admins };
  }, [members]);

  const handleAdd = () => {
    setEditingMember(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingMember(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (editingMember) {
        setMembers(prev => prev.map(m => 
          m.id === editingMember.id ? { ...m, ...values } : m
        ));
        message.success('更新成功');
      } else {
        const newMember = {
          id: Date.now().toString(),
          ...values,
          createdAt: new Date().toLocaleDateString('zh-CN'),
        };
        setMembers(prev => [...prev, newMember]);
        message.success('添加成功');
      }
      
      setModalVisible(false);
      form.resetFields();
    } catch (error) {
      console.error('表单验证失败', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      setMembers(prev => prev.map(m => 
        m.id === id ? { ...m, status: newStatus } : m
      ));
      message.success(newStatus === 'active' ? '已启用' : '已禁用');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setMembers(prev => prev.filter(m => m.id !== id));
      message.success('删除成功');
    } finally {
      setLoading(false);
    }
  };

  // 批量删除
  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请选择要删除的成员');
      return;
    }

    Modal.confirm({
      title: '确认批量删除',
      content: `确定要删除选中的 ${selectedRowKeys.length} 个成员吗？`,
      onOk: async () => {
        setLoading(true);
        try {
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          setMembers(prev => prev.filter(m => !selectedRowKeys.includes(m.id)));
          setSelectedRowKeys([]);
          message.success(`已删除 ${selectedRowKeys.length} 个成员`);
        } finally {
          setLoading(false);
        }
      },
    });
  };

  // 批量分配角色
  const handleBatchAssignRole = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请选择要分配角色的成员');
      return;
    }
    setBatchRoleModalVisible(true);
  };

  const handleBatchRoleSubmit = async () => {
    try {
      const values = await batchRoleForm.validateFields();
      setLoading(true);
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setMembers(prev => prev.map(m => 
        selectedRowKeys.includes(m.id) ? { ...m, role: values.role } : m
      ));
      
      message.success(`已为 ${selectedRowKeys.length} 个成员分配角色`);
      setBatchRoleModalVisible(false);
      batchRoleForm.resetFields();
      setSelectedRowKeys([]);
    } catch (error) {
      console.error('表单验证失败', error);
    } finally {
      setLoading(false);
    }
  };

  // 批量启用/禁用
  const handleBatchToggleStatus = async (status) => {
    if (selectedRowKeys.length === 0) {
      message.warning('请选择要操作的成员');
      return;
    }

    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setMembers(prev => prev.map(m => 
        selectedRowKeys.includes(m.id) ? { ...m, status } : m
      ));
      
      message.success(`已${status === 'active' ? '启用' : '禁用'} ${selectedRowKeys.length} 个成员`);
      setSelectedRowKeys([]);
    } finally {
      setLoading(false);
    }
  };

  // 导出成员
  const handleExport = () => {
    const dataToExport = selectedRowKeys.length > 0
      ? members.filter(m => selectedRowKeys.includes(m.id))
      : filteredMembers;

    // 模拟导出CSV
    const headers = ['姓名', '邮箱', '角色', '部门', '状态', '创建时间'];
    const csvContent = [
      headers.join(','),
      ...dataToExport.map(m => [
        m.name,
        m.email,
        ROLE_NAMES[m.role] || allRoles.find(r => r.code === m.role)?.name,
        m.department,
        m.status === 'active' ? '启用' : '禁用',
        m.createdAt,
      ].join(','))
    ].join('\n');

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `members_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();

    message.success(`已导出 ${dataToExport.length} 条数据`);
  };

  // 导入成员
  const handleImport = (info) => {
    if (info.file.status === 'done') {
      message.success('导入成功！已添加示例数据');
      
      // 模拟导入数据
      const importedMembers = [
        {
          id: Date.now().toString(),
          name: '导入用户1',
          email: 'import1@example.com',
          role: ROLES.EMPLOYEE,
          department: '技术部',
          status: 'active',
          createdAt: new Date().toLocaleDateString('zh-CN'),
        },
        {
          id: (Date.now() + 1).toString(),
          name: '导入用户2',
          email: 'import2@example.com',
          role: ROLES.EMPLOYEE,
          department: '市场部',
          status: 'active',
          createdAt: new Date().toLocaleDateString('zh-CN'),
        },
      ];
      
      setMembers(prev => [...prev, ...importedMembers]);
      setImportModalVisible(false);
    }
  };

  // 清空筛选
  const handleClearFilters = () => {
    setSearchText('');
    setRoleFilter(null);
    setStatusFilter(null);
  };

  // 处理成员角色变更
  const handleRoleChange = async (memberId, newRole) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setMembers(prev => prev.map(m => 
        m.id === memberId ? { ...m, role: newRole } : m
      ));
      
      const roleInfo = allRoles.find(r => r.code === newRole);
      message.success(`已将角色更改为：${roleInfo?.name || newRole}`);
    } catch (error) {
      message.error('角色更改失败');
    } finally {
      setLoading(false);
    }
  };

  // 批量操作菜单
  const batchMenuItems = [
    {
      key: 'assignRole',
      icon: <SafetyOutlined />,
      label: '分配角色',
      onClick: handleBatchAssignRole,
    },
    {
      key: 'enable',
      icon: <CheckCircleOutlined />,
      label: '批量启用',
      onClick: () => handleBatchToggleStatus('active'),
    },
    {
      key: 'disable',
      icon: <StopOutlined />,
      label: '批量禁用',
      onClick: () => handleBatchToggleStatus('inactive'),
    },
    {
      type: 'divider',
    },
    {
      key: 'delete',
      icon: <DeleteOutlined />,
      label: '批量删除',
      danger: true,
      onClick: handleBatchDelete,
    },
  ];

  const columns = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      width: 120,
      fixed: 'left',
      render: (text) => <span className="font-medium">{text}</span>,
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
      width: 200,
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      width: 200,
      render: (role, record) => {
        const roleInfo = allRoles.find(r => r.code === role);
        const isSystem = roleInfo?.isSystem;
        
        // 如果有管理权限，显示下拉框
        if (canManage) {
          return (
            <Select
              value={role}
              onChange={(value) => handleRoleChange(record.id, value)}
              style={{ width: '100%' }}
              size="small"
              disabled={record.role === ROLES.SUPER_ADMIN}
            >
              <Select.OptGroup label="系统角色">
                {allRoles.filter(r => r.isSystem).map(r => (
                  <Select.Option key={r.code} value={r.code}>
                    <Space>
                      <SafetyOutlined style={{ color: r.code === ROLES.ADMIN ? '#1890ff' : '#999' }} />
                      {r.name}
                    </Space>
                  </Select.Option>
                ))}
              </Select.OptGroup>
              {allRoles.filter(r => !r.isSystem).length > 0 && (
                <Select.OptGroup label="自定义角色">
                  {allRoles.filter(r => !r.isSystem).map(r => (
                    <Select.Option key={r.code} value={r.code}>
                      <Space>
                        <SafetyOutlined style={{ color: '#722ed1' }} />
                        {r.name}
                      </Space>
                    </Select.Option>
                  ))}
                </Select.OptGroup>
              )}
            </Select>
          );
        }
        
        // 没有管理权限，只显示 Tag
        const color = role === ROLES.ADMIN ? 'blue' : isSystem ? 'default' : 'purple';
        return (
          <Tag color={color}>
            {roleInfo?.name || ROLE_NAMES[role] || role}
            {!isSystem && <span style={{ marginLeft: 4, opacity: 0.7 }}>(自定义)</span>}
          </Tag>
        );
      },
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department',
      width: 120,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => (
        <Tag 
          color={status === 'active' ? 'success' : 'default'} 
          icon={status === 'active' ? <CheckCircleOutlined /> : <StopOutlined />}
        >
          {status === 'active' ? '启用' : '禁用'}
        </Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 120,
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          {canManage && (
            <>
              <Button
                type="link"
                size="small"
                icon={<EditOutlined />}
                onClick={() => handleEdit(record)}
              >
                编辑
              </Button>
              <Tooltip title={record.status === 'active' ? '禁用成员' : '启用成员'}>
                <Switch
                  size="small"
                  checked={record.status === 'active'}
                  onChange={() => handleToggleStatus(record.id, record.status)}
                />
              </Tooltip>
              {record.role !== ROLES.SUPER_ADMIN && (
                <Popconfirm
                  title="确定要删除这个成员吗？"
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
            </>
          )}
        </Space>
      ),
    },
  ];

  // 行选择配置
  const rowSelection = {
    selectedRowKeys,
    onChange: setSelectedRowKeys,
    getCheckboxProps: (record) => ({
      disabled: record.role === ROLES.SUPER_ADMIN,
    }),
  };

  // 检查是否是平台管理中心且无数据
  const isPlatformWithNoData = currentTenant?.code === 'PLATFORM' && members.length === 0 && !loading;

  return (
    <div className="member-page-enhanced">
      {/* 统计卡片 */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ color: '#999', fontSize: 12 }}>成员总数</div>
                <div style={{ fontSize: 24, fontWeight: 600 }}>{statistics.total}</div>
              </div>
              <UsergroupAddOutlined style={{ fontSize: 32, color: '#1890ff' }} />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ color: '#999', fontSize: 12 }}>启用</div>
                <div style={{ fontSize: 24, fontWeight: 600, color: '#52c41a' }}>{statistics.active}</div>
              </div>
              <CheckCircleOutlined style={{ fontSize: 32, color: '#52c41a' }} />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ color: '#999', fontSize: 12 }}>禁用</div>
                <div style={{ fontSize: 24, fontWeight: 600, color: '#999' }}>{statistics.inactive}</div>
              </div>
              <StopOutlined style={{ fontSize: 32, color: '#999' }} />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ color: '#999', fontSize: 12 }}>管理员</div>
                <div style={{ fontSize: 24, fontWeight: 600, color: '#1890ff' }}>{statistics.admins}</div>
              </div>
              <SafetyOutlined style={{ fontSize: 32, color: '#1890ff' }} />
            </div>
          </Card>
        </Col>
      </Row>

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
                  <SwapOutlined /> 请切换到具体企业（如<strong> 科技创新有限公司</strong>）查看成员数据。
                </p>
              </div>
            }
            type="info"
            showIcon
            style={{ marginBottom: 24 }}
          />
        )}

        {/* 工具栏 */}
        <div style={{ marginBottom: 16 }}>
          <Row gutter={[16, 16]}>
            <Col xs={24} lg={16}>
              <Space wrap>
                <Input
                  placeholder="搜索姓名、邮箱或部门"
                  prefix={<SearchOutlined />}
                  style={{ width: 250 }}
                  value={searchText}
                  onChange={e => setSearchText(e.target.value)}
                  allowClear
                />
                <Select
                  placeholder="筛选角色"
                  style={{ width: 150 }}
                  value={roleFilter}
                  onChange={setRoleFilter}
                  allowClear
                >
                  {allRoles.map(role => (
                    <Select.Option key={role.code} value={role.code}>
                      {role.name}
                    </Select.Option>
                  ))}
                </Select>
                <Select
                  placeholder="筛选状态"
                  style={{ width: 120 }}
                  value={statusFilter}
                  onChange={setStatusFilter}
                  allowClear
                >
                  <Select.Option value="active">启用</Select.Option>
                  <Select.Option value="inactive">禁用</Select.Option>
                </Select>
                {(searchText || roleFilter || statusFilter) && (
                  <Button
                    icon={<ClearOutlined />}
                    onClick={handleClearFilters}
                  >
                    清空筛选
                  </Button>
                )}
              </Space>
            </Col>
            <Col xs={24} lg={8} style={{ textAlign: 'right' }}>
              <Space wrap>
                {canManage && selectedRowKeys.length > 0 && (
                  <Dropdown menu={{ items: batchMenuItems }}>
                    <Button>
                      批量操作 ({selectedRowKeys.length}) <DownOutlined />
                    </Button>
                  </Dropdown>
                )}
                <Button
                  icon={<DownloadOutlined />}
                  onClick={handleExport}
                >
                  导出
                </Button>
                {canManage && (
                  <>
                    <Button
                      icon={<UploadOutlined />}
                      onClick={() => setImportModalVisible(true)}
                    >
                      导入
                    </Button>
                    <Button
                      type="primary"
                      icon={<UserAddOutlined />}
                      onClick={handleAdd}
                    >
                      添加成员
                    </Button>
                  </>
                )}
              </Space>
            </Col>
          </Row>
        </div>

        {/* 筛选提示 */}
        {filteredMembers.length < members.length && (
          <Alert
            message={`已筛选出 ${filteredMembers.length} / ${members.length} 条记录`}
            type="info"
            showIcon
            closable
            style={{ marginBottom: 16 }}
          />
        )}

        {/* 成员表格 */}
        <Table
          columns={columns}
          dataSource={filteredMembers}
          rowKey="id"
          loading={loading}
          rowSelection={canManage ? rowSelection : undefined}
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
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          scroll={{ x: 1000 }}
        />
      </Card>

      {/* 添加/编辑成员弹窗 */}
      <Modal
        title={editingMember ? '编辑成员' : '添加成员'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        width={600}
        confirmLoading={loading}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            role: ROLES.EMPLOYEE,
            status: 'active',
          }}
        >
          <Form.Item
            name="name"
            label="姓名"
            rules={[{ required: true, message: '请输入姓名' }]}
          >
            <Input placeholder="请输入姓名" />
          </Form.Item>

          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' },
            ]}
          >
            <Input placeholder="请输入邮箱" />
          </Form.Item>

          <Form.Item
            name="role"
            label="角色"
            rules={[{ required: true, message: '请选择角色' }]}
            extra={canViewRoles && "包含系统角色和自定义角色"}
          >
            <Select placeholder="选择角色">
              <Select.OptGroup label="系统角色">
                {allRoles.filter(r => r.isSystem).map(role => (
                  <Select.Option key={role.code} value={role.code}>
                    {role.name}
                  </Select.Option>
                ))}
              </Select.OptGroup>
              {allRoles.filter(r => !r.isSystem).length > 0 && (
                <Select.OptGroup label="自定义角色">
                  {allRoles.filter(r => !r.isSystem).map(role => (
                    <Select.Option key={role.code} value={role.code}>
                      {role.name}
                    </Select.Option>
                  ))}
                </Select.OptGroup>
              )}
            </Select>
          </Form.Item>

          <Form.Item
            name="department"
            label="部门"
            rules={[{ required: true, message: '请输入部门' }]}
          >
            <Select
              mode="tags"
              placeholder="选择或输入部门"
              maxTagCount={1}
            >
              <Select.Option value="管理层">管理层</Select.Option>
              <Select.Option value="技术部">技术部</Select.Option>
              <Select.Option value="市场部">市场部</Select.Option>
              <Select.Option value="行政部">行政部</Select.Option>
              <Select.Option value="财务部">财务</Select.Option>
              <Select.Option value="人力资源部">人力资源部</Select.Option>
            </Select>
          </Form.Item>

          {!editingMember && (
            <Form.Item
              name="password"
              label="初始密码"
              rules={[
                { required: true, message: '请输入初始密码' },
                { min: 6, message: '密码至少6位' },
              ]}
            >
              <Input.Password placeholder="请设置初始密码" />
            </Form.Item>
          )}

          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select>
              <Select.Option value="active">启用</Select.Option>
              <Select.Option value="inactive">禁用</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* 批量分配角色弹窗 */}
      <Modal
        title={`批量分配角色 (${selectedRowKeys.length} 个成员)`}
        open={batchRoleModalVisible}
        onOk={handleBatchRoleSubmit}
        onCancel={() => {
          setBatchRoleModalVisible(false);
          batchRoleForm.resetFields();
        }}
        confirmLoading={loading}
      >
        <Form form={batchRoleForm} layout="vertical">
          <Alert
            message="提示"
            description="选中的成员将被分配相同的角色"
            type="info"
            showIcon
            style={{ marginBottom: 16 }}
          />
          <Form.Item
            name="role"
            label="选择角色"
            rules={[{ required: true, message: '请选择角色' }]}
          >
            <Select placeholder="选择要分配的角色">
              <Select.OptGroup label="系统角色">
                {allRoles.filter(r => r.isSystem).map(role => (
                  <Select.Option key={role.code} value={role.code}>
                    {role.name}
                  </Select.Option>
                ))}
              </Select.OptGroup>
              {allRoles.filter(r => !r.isSystem).length > 0 && (
                <Select.OptGroup label="自定义角色">
                  {allRoles.filter(r => !r.isSystem).map(role => (
                    <Select.Option key={role.code} value={role.code}>
                      {role.name}
                    </Select.Option>
                  ))}
                </Select.OptGroup>
              )}
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* 导入成员弹窗 */}
      <Modal
        title="导入成员"
        open={importModalVisible}
        onCancel={() => setImportModalVisible(false)}
        footer={null}
      >
        <Alert
          message="导入说明"
          description={
            <div>
              <p>1. 下载模板文件，按照格式填写成员信息</p>
              <p>2. 支持 Excel (.xlsx) 和 CSV (.csv) 格式</p>
              <p>3. 最多一次导入 1000 条数据</p>
            </div>
          }
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
        
        <div style={{ marginBottom: 16 }}>
          <Button icon={<DownloadOutlined />} block>
            下载模板文件
          </Button>
        </div>

        <Upload
          name="file"
          accept=".xlsx,.xls,.csv"
          showUploadList={false}
          customRequest={({ onSuccess }) => {
            setTimeout(() => {
              onSuccess('ok');
            }, 1000);
          }}
          onChange={handleImport}
        >
          <Button icon={<UploadOutlined />} type="primary" block>
            选择文件并上传
          </Button>
        </Upload>
      </Modal>
    </div>
  );
};