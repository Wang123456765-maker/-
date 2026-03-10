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
  Popconfirm,
  message,
  Switch,
  Statistic,
  Row,
  Col,
  Descriptions,
  Badge,
  Tooltip,
  Select,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ShopOutlined,
  UserOutlined,
  CheckCircleOutlined,
  StopOutlined,
  EyeOutlined,
  DollarOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '../../store/authStore';
import { PERMISSIONS } from '../../common/permissions';

const { TextArea } = Input;

/**
 * 企业管理页面（超级管理员）
 * 管理平台上的所有企业
 */
export const EnterpriseManagementPage = () => {
  const { user, permissions: userPermissions } = useAuthStore();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create', 'edit', 'view'
  const [selectedEnterprise, setSelectedEnterprise] = useState(null);

  // 模拟企业数据
  const [enterprises, setEnterprises] = useState([
    {
      id: '1',
      code: 'acme_corp',
      name: 'ACME Corporation',
      displayName: 'ACME 科技公司',
      logo: null,
      description: '一家专注于创新科技的企业',
      industry: 'technology',
      scale: 'medium',
      contactName: '张三',
      contactPhone: '13800138000',
      contactEmail: 'zhangsan@acme.com',
      address: '北京市朝阳区科技园区',
      status: 'active', // active, inactive, suspended
      memberCount: 128,
      roomCount: 15,
      balance: 50000.00,
      subscriptionPlan: 'professional', // basic, professional, enterprise
      subscriptionExpiry: '2026-12-31',
      createdAt: '2024-01-15',
      updatedAt: '2024-03-01',
    },
    {
      id: '2',
      code: 'globex_inc',
      name: 'Globex Inc',
      displayName: 'Globex 国际集团',
      logo: null,
      description: '全球领先的贸易公司',
      industry: 'trade',
      scale: 'large',
      contactName: '李四',
      contactPhone: '13900139000',
      contactEmail: 'lisi@globex.com',
      address: '上海市浦东新区金融中心',
      status: 'active',
      memberCount: 256,
      roomCount: 30,
      balance: 120000.00,
      subscriptionPlan: 'enterprise',
      subscriptionExpiry: '2026-06-30',
      createdAt: '2023-11-20',
      updatedAt: '2024-02-15',
    },
    {
      id: '3',
      code: 'initech',
      name: 'Initech',
      displayName: 'Initech 软件公司',
      logo: null,
      description: '专业的软件开发服务商',
      industry: 'software',
      scale: 'small',
      contactName: '王五',
      contactPhone: '13700137000',
      contactEmail: 'wangwu@initech.com',
      address: '深圳市南山区软件园',
      status: 'inactive',
      memberCount: 45,
      roomCount: 5,
      balance: 5000.00,
      subscriptionPlan: 'basic',
      subscriptionExpiry: '2025-03-31',
      createdAt: '2024-02-01',
      updatedAt: '2024-03-05',
    },
  ]);

  // 行业选项
  const industryOptions = [
    { label: '科技', value: 'technology' },
    { label: '金融', value: 'finance' },
    { label: '贸易', value: 'trade' },
    { label: '制造', value: 'manufacturing' },
    { label: '软件', value: 'software' },
    { label: '教育', value: 'education' },
    { label: '医疗', value: 'healthcare' },
    { label: '其他', value: 'other' },
  ];

  // 规模选项
  const scaleOptions = [
    { label: '小型（1-50人）', value: 'small' },
    { label: '中型（51-200人）', value: 'medium' },
    { label: '大型（201-1000人）', value: 'large' },
    { label: '超大型（1000+人）', value: 'xlarge' },
  ];

  // 订阅计划选项
  const planOptions = [
    { label: '基础版', value: 'basic' },
    { label: '专业版', value: 'professional' },
    { label: '企业版', value: 'enterprise' },
  ];

  // 统计数据
  const statistics = useMemo(() => {
    const active = enterprises.filter(e => e.status === 'active').length;
    const inactive = enterprises.filter(e => e.status === 'inactive').length;
    const totalMembers = enterprises.reduce((sum, e) => sum + e.memberCount, 0);
    const totalBalance = enterprises.reduce((sum, e) => sum + e.balance, 0);

    return {
      total: enterprises.length,
      active,
      inactive,
      totalMembers,
      totalBalance,
    };
  }, [enterprises]);

  // 检查用户是否有管理权限
  const canManageEnterprises = useMemo(() => {
    return userPermissions.includes(PERMISSIONS.PLATFORM_MANAGE);
  }, [userPermissions]);

  // 打开创建企业弹窗
  const handleCreate = () => {
    setModalMode('create');
    setSelectedEnterprise(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  // 打开编辑企业弹窗
  const handleEdit = (record) => {
    setModalMode('edit');
    setSelectedEnterprise(record);
    form.setFieldsValue({
      code: record.code,
      name: record.name,
      displayName: record.displayName,
      description: record.description,
      industry: record.industry,
      scale: record.scale,
      contactName: record.contactName,
      contactPhone: record.contactPhone,
      contactEmail: record.contactEmail,
      address: record.address,
      subscriptionPlan: record.subscriptionPlan,
      subscriptionExpiry: record.subscriptionExpiry,
    });
    setIsModalVisible(true);
  };

  // 打开查看企业弹窗
  const handleView = (record) => {
    setModalMode('view');
    setSelectedEnterprise(record);
    setIsModalVisible(true);
  };

  // 切换企业状态
  const handleToggleStatus = async (record) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newStatus = record.status === 'active' ? 'inactive' : 'active';
      setEnterprises(prevEnterprises =>
        prevEnterprises.map(e =>
          e.id === record.id ? { ...e, status: newStatus } : e
        )
      );
      message.success(`企业已${newStatus === 'active' ? '启用' : '禁用'}`);
    } catch (error) {
      message.error('操作失败');
    } finally {
      setLoading(false);
    }
  };

  // 删除企业
  const handleDelete = async (record) => {
    if (record.memberCount > 0) {
      message.error(`该企业下还有 ${record.memberCount} 个成员，无法删除`);
      return;
    }

    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setEnterprises(prevEnterprises => prevEnterprises.filter(e => e.id !== record.id));
      message.success('企业删除成功');
    } catch (error) {
      message.error('企业删除失败');
    } finally {
      setLoading(false);
    }
  };

  // 保存企业
  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      await new Promise(resolve => setTimeout(resolve, 1000));

      if (modalMode === 'create') {
        const newEnterprise = {
          id: Date.now().toString(),
          code: values.code,
          name: values.name,
          displayName: values.displayName,
          description: values.description,
          industry: values.industry,
          scale: values.scale,
          contactName: values.contactName,
          contactPhone: values.contactPhone,
          contactEmail: values.contactEmail,
          address: values.address,
          status: 'active',
          memberCount: 0,
          roomCount: 0,
          balance: 0,
          subscriptionPlan: values.subscriptionPlan,
          subscriptionExpiry: values.subscriptionExpiry,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setEnterprises(prevEnterprises => [...prevEnterprises, newEnterprise]);
        message.success('企业创建成功');
      } else if (modalMode === 'edit') {
        setEnterprises(prevEnterprises =>
          prevEnterprises.map(e =>
            e.id === selectedEnterprise.id
              ? {
                  ...e,
                  name: values.name,
                  displayName: values.displayName,
                  description: values.description,
                  industry: values.industry,
                  scale: values.scale,
                  contactName: values.contactName,
                  contactPhone: values.contactPhone,
                  contactEmail: values.contactEmail,
                  address: values.address,
                  subscriptionPlan: values.subscriptionPlan,
                  subscriptionExpiry: values.subscriptionExpiry,
                  updatedAt: new Date().toISOString(),
                }
              : e
          )
        );
        message.success('企业更新成功');
      }

      setIsModalVisible(false);
      form.resetFields();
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
    setSelectedEnterprise(null);
  };

  // 获取状态标签
  const getStatusTag = (status) => {
    const statusConfig = {
      active: { color: 'success', text: '正常', icon: <CheckCircleOutlined /> },
      inactive: { color: 'default', text: '已禁用', icon: <StopOutlined /> },
      suspended: { color: 'error', text: '已暂停', icon: <StopOutlined /> },
    };
    const config = statusConfig[status] || statusConfig.inactive;
    return (
      <Tag color={config.color} icon={config.icon}>
        {config.text}
      </Tag>
    );
  };

  // 获取订阅计划标签
  const getPlanTag = (plan) => {
    const planConfig = {
      basic: { color: 'default', text: '基础版' },
      professional: { color: 'blue', text: '专业版' },
      enterprise: { color: 'gold', text: '企业版' },
    };
    const config = planConfig[plan] || planConfig.basic;
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  // 表格列配置
  const columns = [
    {
      title: '企业名称',
      dataIndex: 'displayName',
      key: 'displayName',
      width: 200,
      fixed: 'left',
      render: (text, record) => (
        <Space>
          <ShopOutlined style={{ color: '#1890ff' }} />
          <span className="font-medium">{text}</span>
        </Space>
      ),
    },
    {
      title: '企业编码',
      dataIndex: 'code',
      key: 'code',
      width: 150,
      render: (text) => <code className="bg-gray-100 px-2 py-1 rounded text-sm">{text}</code>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => getStatusTag(status),
    },
    {
      title: '订阅计划',
      dataIndex: 'subscriptionPlan',
      key: 'subscriptionPlan',
      width: 120,
      render: (plan) => getPlanTag(plan),
    },
    {
      title: '成员数',
      dataIndex: 'memberCount',
      key: 'memberCount',
      width: 100,
      align: 'center',
      render: (count) => (
        <Space>
          <UserOutlined />
          <span>{count}</span>
        </Space>
      ),
    },
    {
      title: '会议室',
      dataIndex: 'roomCount',
      key: 'roomCount',
      width: 100,
      align: 'center',
    },
    {
      title: '账户余额',
      dataIndex: 'balance',
      key: 'balance',
      width: 120,
      align: 'right',
      render: (balance) => `¥${balance.toLocaleString()}`,
    },
    {
      title: '联系人',
      dataIndex: 'contactName',
      key: 'contactName',
      width: 120,
    },
    {
      title: '订阅到期',
      dataIndex: 'subscriptionExpiry',
      key: 'subscriptionExpiry',
      width: 120,
      render: (date) => {
        const isExpiringSoon = new Date(date) - new Date() < 30 * 24 * 60 * 60 * 1000;
        return (
          <span style={{ color: isExpiringSoon ? '#ff4d4f' : undefined }}>
            {date}
          </span>
        );
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 280,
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
          {canManageEnterprises && (
            <>
              <Button
                type="link"
                size="small"
                icon={<EditOutlined />}
                onClick={() => handleEdit(record)}
              >
                编辑
              </Button>
              <Tooltip title={record.status === 'active' ? '禁用企业' : '启用企业'}>
                <Switch
                  size="small"
                  checked={record.status === 'active'}
                  onChange={() => handleToggleStatus(record)}
                  loading={loading}
                />
              </Tooltip>
              <Popconfirm
                title="确定删除此企业吗？"
                description={record.memberCount > 0 ? `该企业下还有 ${record.memberCount} 个成员` : '此操作不可恢复'}
                onConfirm={() => handleDelete(record)}
                okText="确定"
                cancelText="取消"
                disabled={record.memberCount > 0}
              >
                <Button
                  type="link"
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                  disabled={record.memberCount > 0}
                >
                  删除
                </Button>
              </Popconfirm>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className="enterprise-management-page p-6">
      {/* 统计卡片 */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="企业总数"
              value={statistics.total}
              prefix={<ShopOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="活跃企业"
              value={statistics.active}
              valueStyle={{ color: '#3f8600' }}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总成员数"
              value={statistics.totalMembers}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总余额"
              value={statistics.totalBalance}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 企业列表 */}
      <Card
        title={
          <Space>
            <ShopOutlined style={{ fontSize: 20 }} />
            <span className="text-lg font-semibold">企业列表</span>
          </Space>
        }
        extra={
          canManageEnterprises && (
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
              创建企业
            </Button>
          )
        }
      >
        <Table
          columns={columns}
          dataSource={enterprises}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 个企业`,
          }}
          scroll={{ x: 1400 }}
        />
      </Card>

      {/* 企业编辑/创建弹窗 */}
      <Modal
        title={
          modalMode === 'create'
            ? '创建企业'
            : modalMode === 'edit'
            ? '编辑企业'
            : '查看企业详情'
        }
        open={isModalVisible}
        onOk={modalMode === 'view' ? handleCancel : handleOk}
        onCancel={handleCancel}
        width={800}
        confirmLoading={loading}
        okText={modalMode === 'view' ? '关闭' : '保存'}
        cancelButtonProps={{
          style: modalMode === 'view' ? { display: 'none' } : undefined,
        }}
      >
        {modalMode === 'view' && selectedEnterprise ? (
          <Descriptions bordered column={2} style={{ marginTop: 16 }}>
            <Descriptions.Item label="企业名称" span={2}>
              {selectedEnterprise.displayName}
            </Descriptions.Item>
            <Descriptions.Item label="企业编码" span={2}>
              <code>{selectedEnterprise.code}</code>
            </Descriptions.Item>
            <Descriptions.Item label="英文名称" span={2}>
              {selectedEnterprise.name}
            </Descriptions.Item>
            <Descriptions.Item label="状态">
              {getStatusTag(selectedEnterprise.status)}
            </Descriptions.Item>
            <Descriptions.Item label="订阅计划">
              {getPlanTag(selectedEnterprise.subscriptionPlan)}
            </Descriptions.Item>
            <Descriptions.Item label="行业">
              {industryOptions.find(i => i.value === selectedEnterprise.industry)?.label}
            </Descriptions.Item>
            <Descriptions.Item label="规模">
              {scaleOptions.find(s => s.value === selectedEnterprise.scale)?.label}
            </Descriptions.Item>
            <Descriptions.Item label="成员数量">
              {selectedEnterprise.memberCount}
            </Descriptions.Item>
            <Descriptions.Item label="会议室数量">
              {selectedEnterprise.roomCount}
            </Descriptions.Item>
            <Descriptions.Item label="账户余额" span={2}>
              ¥{selectedEnterprise.balance.toLocaleString()}
            </Descriptions.Item>
            <Descriptions.Item label="联系人">
              {selectedEnterprise.contactName}
            </Descriptions.Item>
            <Descriptions.Item label="联系电话">
              {selectedEnterprise.contactPhone}
            </Descriptions.Item>
            <Descriptions.Item label="联系邮箱" span={2}>
              {selectedEnterprise.contactEmail}
            </Descriptions.Item>
            <Descriptions.Item label="地址" span={2}>
              {selectedEnterprise.address}
            </Descriptions.Item>
            <Descriptions.Item label="订阅到期日">
              {selectedEnterprise.subscriptionExpiry}
            </Descriptions.Item>
            <Descriptions.Item label="创建时间">
              {new Date(selectedEnterprise.createdAt).toLocaleString('zh-CN')}
            </Descriptions.Item>
            <Descriptions.Item label="描述" span={2}>
              {selectedEnterprise.description}
            </Descriptions.Item>
          </Descriptions>
        ) : (
          <Form
            form={form}
            layout="vertical"
            style={{ marginTop: 16 }}
          >
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="企业编码"
                  name="code"
                  rules={[
                    { required: true, message: '请输入企业编码' },
                    {
                      pattern: /^[a-z_]+$/,
                      message: '企业编码只能包含小写字母和下划线',
                    },
                  ]}
                >
                  <Input
                    placeholder="例如: acme_corp"
                    disabled={modalMode === 'edit'}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="企业名称（中文）"
                  name="displayName"
                  rules={[{ required: true, message: '请输入企业名称' }]}
                >
                  <Input placeholder="例如: ACME 科技公司" />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              label="企业名称（英文）"
              name="name"
              rules={[{ required: true, message: '请输入英文名称' }]}
            >
              <Input placeholder="例如: ACME Corporation" />
            </Form.Item>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="行业"
                  name="industry"
                  rules={[{ required: true, message: '请选择行业' }]}
                >
                  <Select options={industryOptions} placeholder="选择行业" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="企业规模"
                  name="scale"
                  rules={[{ required: true, message: '请选择企业规模' }]}
                >
                  <Select options={scaleOptions} placeholder="选择规模" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="订阅计划"
                  name="subscriptionPlan"
                  rules={[{ required: true, message: '请选择订阅计划' }]}
                >
                  <Select options={planOptions} placeholder="选择计划" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="订阅到期日"
                  name="subscriptionExpiry"
                  rules={[{ required: true, message: '请输入到期日' }]}
                >
                  <Input type="date" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="联系人"
                  name="contactName"
                  rules={[{ required: true, message: '请输入联系人' }]}
                >
                  <Input placeholder="联系人姓名" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="联系电话"
                  name="contactPhone"
                  rules={[
                    { required: true, message: '请输入联系电话' },
                    { pattern: /^1\d{10}$/, message: '请输入有效的手机号' },
                  ]}
                >
                  <Input placeholder="手机号" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="联系邮箱"
                  name="contactEmail"
                  rules={[
                    { required: true, message: '请输入联系邮箱' },
                    { type: 'email', message: '请输入有效的邮箱地址' },
                  ]}
                >
                  <Input placeholder="邮箱地址" />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item label="企业地址" name="address">
              <Input placeholder="详细地址" />
            </Form.Item>

            <Form.Item label="企业描述" name="description">
              <TextArea rows={4} placeholder="简要描述企业业务和特点" showCount maxLength={200} />
            </Form.Item>
          </Form>
        )}
      </Modal>
    </div>
  );
};
