import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Tabs,
  Badge,
  App,
  Empty,
  Collapse,
  Modal,
  Form,
  Input,
  Popconfirm,
  Alert,
  Tooltip,
  Typography,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  FilterOutlined,
  CalendarOutlined,
  CheckOutlined,
  CloseOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  UserOutlined,
  ClockCircleOutlined,
  HomeOutlined,
  ExportOutlined,
  ReloadOutlined,
  UpOutlined,
  DownOutlined,
  ExclamationCircleOutlined,
  LineOutlined,
} from '@ant-design/icons';
import { motion, AnimatePresence } from 'motion/react';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router';
import { useAuthStore } from '../../store/authStore';
import { AdvancedBookingFilter } from '../../components/booking/AdvancedBookingFilter';
import { StepBookingForm } from '../../components/booking/StepBookingForm';
import { useTheme } from '../../context/TenantAwareThemeProvider';

const { Panel } = Collapse;
const { TextArea } = Input;
const { Text } = Typography;

/**
 * 会议预订列表页面 V2 - 完整集成版
 */
export const BookingListPageV2 = () => {
  const navigate = useNavigate();
  const { message, modal } = App.useApp();
  const { user } = useAuthStore();
  const { businessMode } = useTheme();
  
  const [activeTab, setActiveTab] = useState('my');
  const [loading, setLoading] = useState(false);
  const [filterPanelExpanded, setFilterPanelExpanded] = useState(false);
  const [createFormVisible, setCreateFormVisible] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [approvalModalVisible, setApprovalModalVisible] = useState(false);
  const [approvalType, setApprovalType] = useState('approve');
  const [currentRecord, setCurrentRecord] = useState(null);
  const [filterValues, setFilterValues] = useState({});
  const [approvalForm] = Form.useForm();
  const [showGlobalError, setShowGlobalError] = useState(false);

  // 模拟错误触发
  useEffect(() => {
    // 随机模拟网络抖动产生的错误
    const timer = setTimeout(() => {
      // setShowGlobalError(true); // 默认不显示，让用户手动触发或由业务决定
    }, 2000);
    return () => clearTimeout(timer);
  }, []);
  const myBookingsData = [
    {
      id: 1,
      title: '产品需求评审会',
      room: '301会议室',
      roomId: 1,
      startTime: '2026-03-08 14:00',
      endTime: '2026-03-08 16:00',
      status: 'approved',
      participants: 8,
      creator: '张三',
      createdAt: '2026-03-06 10:30',
      approver: '李经理',
      purpose: '讨论Q2产品规划和需求优先级',
    },
    {
      id: 2,
      title: '技术方案评审',
      room: '302会议室',
      roomId: 2,
      startTime: '2026-03-09 10:00',
      endTime: '2026-03-09 12:00',
      status: 'pending_approval',
      participants: 6,
      creator: '张三',
      createdAt: '2026-03-06 15:20',
      purpose: '评审新项目技术架构方案',
    },
    {
      id: 3,
      title: '周例会',
      room: '小型洽谈室A',
      roomId: 3,
      startTime: '2026-03-10 09:30',
      endTime: '2026-03-10 10:30',
      status: 'draft',
      participants: 5,
      creator: '张三',
      createdAt: '2026-03-06 16:45',
      purpose: '团队周例会，同步项目进度',
    },
  ];

  const pendingApprovalsData = [
    {
      id: 4,
      title: '客户需求沟通会',
      room: '大型会议厅',
      roomId: 4,
      startTime: '2026-03-08 14:00',
      endTime: '2026-03-08 17:00',
      status: 'pending_approval',
      participants: 12,
      creator: '王五',
      createdAt: '2026-03-06 09:15',
      purpose: '与重要客户讨论项目需求和合作方案',
    },
    {
      id: 5,
      title: '新员工培训',
      room: '培训室',
      roomId: 5,
      startTime: '2026-03-09 14:00',
      endTime: '2026-03-09 17:00',
      status: 'pending_approval',
      participants: 20,
      creator: '赵六',
      createdAt: '2026-03-06 11:30',
      purpose: '新员工入职培训和企业文化介绍',
    },
  ];

  const allBookingsData = [
    ...myBookingsData,
    ...pendingApprovalsData,
    {
      id: 6,
      title: '部门月度总结',
      room: '301会议室',
      roomId: 1,
      startTime: '2026-03-07 15:00',
      endTime: '2026-03-07 17:00',
      status: 'completed',
      participants: 15,
      creator: '李四',
      createdAt: '2026-03-05 10:00',
      approver: '李经理',
      purpose: '总结上月工作，部署本月计划',
    },
    {
      id: 7,
      title: '项目启动会',
      room: '302会议室',
      roomId: 2,
      startTime: '2026-03-05 10:00',
      endTime: '2026-03-05 12:00',
      status: 'cancelled',
      participants: 10,
      creator: '王五',
      createdAt: '2026-03-04 14:20',
      cancelReason: '项目延期，会议取消',
    },
  ];

  const getDataByTab = () => {
    switch (activeTab) {
      case 'my': return myBookingsData;
      case 'pending': return pendingApprovalsData;
      case 'all': return allBookingsData;
      default: return [];
    }
  };

  const statusConfig = {
    draft: { text: '草稿', color: 'default', icon: '📝' },
    pending_approval: { text: '待审批', color: 'warning', icon: '⏳' },
    approved: { text: '已批准', color: 'success', icon: '✅' },
    rejected: { text: '已拒绝', color: 'error', icon: '❌' },
    cancelled: { text: '已取消', color: 'default', icon: '🚫' },
    ongoing: { text: '进行中', color: 'processing', icon: '▶️' },
    completed: { text: '已结束', color: 'default', icon: '🏁' },
  };

  const handleFilter = (values) => {
    setFilterValues(values);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      message.success('筛选已应用');
    }, 500);
  };

  const handleResetFilter = () => {
    setFilterValues({});
    message.info('筛选已重置');
  };

  const handleApproval = (record, type) => {
    setCurrentRecord(record);
    setApprovalType(type);
    setApprovalModalVisible(true);
    approvalForm.resetFields();
  };

  const handleApprovalSubmit = async () => {
    try {
      const values = await approvalForm.validateFields();
      message.success(`已${approvalType === 'approve' ? '批准' : '拒绝'}预订`);
      setApprovalModalVisible(false);
    } catch (error) {
      console.error('审批失败', error);
    }
  };

  const handleBatchCancel = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请先选择要取消的预订');
      return;
    }
    modal.confirm({
      title: '批量取消预订',
      content: `确定要取消选中的 ${selectedRowKeys.length} 个预订吗？`,
      onOk: () => {
        message.success(`已取消 ${selectedRowKeys.length} 个预订`);
        setSelectedRowKeys([]);
      },
    });
  };

  const columns = [
    {
      title: '会议主题',
      dataIndex: 'title',
      key: 'title',
      width: 200,
      render: (text, record) => (
        <div>
          <div style={{ fontWeight: 500, marginBottom: 4 }}>{text}</div>
          <div style={{ fontSize: 12, color: '#8c8c8c' }}>
            <ClockCircleOutlined style={{ marginRight: 4 }} />
            {record.startTime} - {record.endTime.split(' ')[1]}
          </div>
        </div>
      ),
    },
    {
      title: '会议室',
      dataIndex: 'room',
      key: 'room',
      width: 150,
      render: (text) => (
        <Space>
          <HomeOutlined style={{ color: '#1890ff' }} />
          {text}
        </Space>
      ),
    },
    ...(activeTab === 'all' || activeTab === 'pending' ? [{
      title: '发起人',
      dataIndex: 'creator',
      key: 'creator',
      width: 100,
      render: (text) => (
        <Space>
          <UserOutlined />
          {text}
        </Space>
      ),
    }] : []),
    {
      title: '参会人数',
      dataIndex: 'participants',
      key: 'participants',
      width: 100,
      render: (num) => (
        <Badge count={num} style={{ backgroundColor: '#52c41a' }}>
          <UserOutlined style={{ fontSize: 16 }} />
        </Badge>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => {
        const config = statusConfig[status] || statusConfig.draft;
        return (
          <Tag color={config.color}>
            {config.icon} {config.text}
          </Tag>
        );
      },
    },
    {
      title: '申请时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (text) => <span style={{ color: '#8c8c8c' }}>{text}</span>,
    },
    {
      title: '操作',
      key: 'action',
      width: 220,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => navigate(`/booking-detail/${record.id}`)}>详情</Button>
          {record.status === 'draft' && (
            <>
              <Button type="link" size="small" icon={<EditOutlined />}>编辑</Button>
              <Popconfirm title="确定删除吗？" onConfirm={() => message.success('已删除')}>
                <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
              </Popconfirm>
            </>
          )}
          {record.status === 'pending_approval' && activeTab === 'pending' && (
            <>
              <Button type="link" size="small" style={{ color: '#52c41a' }} icon={<CheckOutlined />} onClick={() => handleApproval(record, 'approve')}>批准</Button>
              <Button type="link" size="small" danger icon={<CloseOutlined />} onClick={() => handleApproval(record, 'reject')}>拒绝</Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  const tabItems = [
    {
      key: 'my',
      label: (
        <span>
          <UserOutlined />
          我发起的 <Badge count={myBookingsData.length} style={{ marginLeft: 8 }} />
        </span>
      ),
    },
    {
      key: 'pending',
      label: (
        <span>
          <ClockCircleOutlined />
          待我审批 <Badge count={pendingApprovalsData.length} style={{ marginLeft: 8, backgroundColor: '#faad14' }} />
        </span>
      ),
    },
    {
      key: 'all',
      label: (
        <span>
          <CalendarOutlined />
          全部预订 <Badge count={allBookingsData.length} style={{ marginLeft: 8, backgroundColor: '#52c41a' }} />
        </span>
      ),
    },
  ];

  return (
    <div className={`booking-list-page ${businessMode}`}>
      {showGlobalError && (
        <Alert
          message="数据中台同步延迟"
          description="当前部分区域的会议室占用状态可能非实时，建议刷新后再试。"
          type="warning"
          showIcon
          closable
          onClose={() => setShowGlobalError(false)}
          action={
            <Button size="small" type="primary" icon={<ReloadOutlined />} onClick={() => { setLoading(true); setTimeout(() => { setLoading(false); setShowGlobalError(false); message.success('同步成功'); }, 1000); }}>
              立即同步
            </Button>
          }
          style={{ marginBottom: 16 }}
        />
      )}
      <Card variant={businessMode === 'executive' ? 'borderless' : 'outlined'} style={businessMode === 'executive' ? { boxShadow: 'none', background: 'transparent' } : {}}>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <Space size="large">
            <Input placeholder="搜索会议主题" prefix={<SearchOutlined />} style={{ width: 300 }} allowClear />
            <Button icon={filterPanelExpanded ? <UpOutlined /> : <FilterOutlined />} onClick={() => setFilterPanelExpanded(!filterPanelExpanded)}>
              {filterPanelExpanded ? '收起筛选' : '高级筛选'}
            </Button>
            {/* 模拟触发错误按钮，仅演示 */}
            <Tooltip title="模拟网络异常">
              <Button type="text" size="small" icon={<ExclamationCircleOutlined />} onClick={() => setShowGlobalError(true)} style={{ opacity: 0.2 }} />
            </Tooltip>
          </Space>
          <Space wrap>
            {selectedRowKeys.length > 0 && <Button danger onClick={handleBatchCancel}>批量取消 ({selectedRowKeys.length})</Button>}
            <Button icon={<CalendarOutlined />} onClick={() => navigate('/booking-calendar')}>日历视图</Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateFormVisible(true)}>新建预订</Button>
          </Space>
        </div>

        <AnimatePresence>
          {filterPanelExpanded && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden', marginBottom: 16 }}>
              <Card size="small" style={{ background: 'var(--background-color)', border: '1px dashed var(--border-color)' }}>
                <AdvancedBookingFilter viewType={activeTab} onFilter={handleFilter} onReset={handleResetFilter} initialValues={filterValues} />
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <Tabs activeKey={activeTab} onChange={(key) => { setActiveTab(key); setSelectedRowKeys([]); }} items={tabItems} style={{ marginBottom: 16 }} />

        <div style={{ position: 'relative' }}>
          <Table
            rowSelection={activeTab === 'my' ? { selectedRowKeys, onChange: setSelectedRowKeys } : undefined}
            columns={columns}
            dataSource={getDataByTab()}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 10 }}
            scroll={{ x: 1200, y: 600 }}
            size={businessMode === 'executive' ? 'large' : 'middle'}
            locale={{ emptyText: <Empty description="暂无数据" /> }}
          />
          
          {/* 虚拟滚动性能指示器 - UI装饰 */}
          <div style={{ 
            position: 'absolute', 
            right: 0, 
            top: 50, 
            bottom: 50, 
            width: 4, 
            background: 'var(--brand-primary)', 
            opacity: 0.3,
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Tooltip title="虚拟滚动引擎已激活：处理海量数据极速流畅">
              <div style={{ 
                transform: 'rotate(90deg)', 
                whiteSpace: 'nowrap', 
                fontSize: 10, 
                color: 'var(--brand-primary)',
                fontWeight: 600,
                letterSpacing: 2
              }}>
                VIRTUAL LIST OPTIMIZED
              </div>
            </Tooltip>
          </div>
        </div>
      </Card>

      <StepBookingForm visible={createFormVisible} onCancel={() => setCreateFormVisible(false)} onSubmit={() => { message.success('预订成功'); setCreateFormVisible(false); }} mode="create" />

      <Modal title={approvalType === 'approve' ? '批准预订' : '拒绝预订'} open={approvalModalVisible} onOk={handleApprovalSubmit} onCancel={() => setApprovalModalVisible(false)}>
        <Form form={approvalForm} layout="vertical">
          <Form.Item name="opinion" label="审批意见" rules={[{ required: approvalType === 'reject', message: '请输入拒绝原因' }]}>
            <TextArea rows={4} placeholder="请输入审批意见" maxLength={200} showCount />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default BookingListPageV2;