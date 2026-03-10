import React, { useEffect, useState } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Statistic,
  Row,
  Col,
  Modal,
  Form,
  InputNumber,
  Select,
  App,
  DatePicker,
  Alert,
  Empty,
} from 'antd';
import {
  DollarOutlined,
  DownloadOutlined,
  PlusOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  BankOutlined,
  SwapOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { getBillings } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { PERMISSIONS } from '../../common/permissions';
import { hasPermission } from '../../utils/auth';

const { RangePicker } = DatePicker;

export const BillingPage = () => {
  const [billings, setBillings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [rechargeModalVisible, setRechargeModalVisible] = useState(false);
  const [form] = Form.useForm();
  const { permissions, currentTenant } = useAuthStore();
  const { message } = App.useApp();

  const canRecharge = hasPermission(permissions, PERMISSIONS.BILLING_RECHARGE);
  const canExport = hasPermission(permissions, PERMISSIONS.BILLING_EXPORT);

  useEffect(() => {
    if (currentTenant?.id) {
      loadBillings();
    }
  }, [currentTenant?.id]);

  const loadBillings = async () => {
    setLoading(true);
    try {
      const response = await getBillings(currentTenant.id);
      setBillings(response.data);
    } catch (error) {
      message.error('加载账单列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleRecharge = () => {
    form.resetFields();
    setRechargeModalVisible(true);
  };

  const handleRechargeSubmit = async () => {
    try {
      const values = await form.validateFields();
      message.success(`充值成功：¥${values.amount}`);
      setRechargeModalVisible(false);
      loadBillings();
    } catch (error) {
      console.error('表单验证失败', error);
    }
  };

  const handleExport = () => {
    message.success('账单导出成功');
  };

  const currentBalance = billings.length > 0 ? billings[0].balance : 0;
  const monthIncome = billings
    .filter(b => b.type === 'recharge' && dayjs(b.createdAt).isAfter(dayjs().startOf('month')))
    .reduce((sum, b) => sum + b.amount, 0);
  const monthExpense = Math.abs(billings
    .filter(b => b.type === 'consumption' && dayjs(b.createdAt).isAfter(dayjs().startOf('month')))
    .reduce((sum, b) => sum + b.amount, 0));

  const columns = [
    {
      title: '时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type) => (
        <Tag color={type === 'recharge' ? 'green' : 'orange'} icon={
          type === 'recharge' ? <ArrowUpOutlined /> : <ArrowDownOutlined />
        }>
          {type === 'recharge' ? '充值' : '消费'}
        </Tag>
      ),
    },
    {
      title: '金额',
      dataIndex: 'amount',
      key: 'amount',
      width: 150,
      render: (amount) => (
        <span style={{ 
          color: amount > 0 ? '#52c41a' : '#ff4d4f',
          fontWeight: 600,
        }}>
          {amount > 0 ? '+' : ''}¥{Math.abs(amount).toFixed(2)}
        </span>
      ),
    },
    {
      title: '余额',
      dataIndex: 'balance',
      key: 'balance',
      width: 150,
      render: (balance) => `¥${balance.toFixed(2)}`,
    },
    {
      title: '说明',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
  ];

  // 检查是否是平台管理中心且无数据
  const isPlatformWithNoData = currentTenant?.code === 'PLATFORM' && billings.length === 0 && !loading;

  return (
    <div>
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
                <SwapOutlined /> 请切换到具体企业（如<strong> 科技创新有限公司</strong>）查看账单数据。
              </p>
            </div>
          }
          type="info"
          showIcon
          style={{ marginBottom: 24 }}
        />
      )}

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="账户余额"
              value={currentBalance}
              precision={2}
              prefix="¥"
              styles={{ content: { color: '#3f8600' } }}
              suffix={
                canRecharge && (
                  <Button
                    type="link"
                    size="small"
                    onClick={handleRecharge}
                  >
                    充值
                  </Button>
                )
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="本月充值"
              value={monthIncome}
              precision={2}
              prefix="¥"
              styles={{ content: { color: '#52c41a' } }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="本月消费"
              value={monthExpense}
              precision={2}
              prefix="¥"
              styles={{ content: { color: '#cf1322' } }}
            />
          </Card>
        </Col>
      </Row>

      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <Space>
            <RangePicker
              placeholder={['开始日期', '结束日期']}
              format="YYYY-MM-DD"
            />
            <Select
              placeholder="筛选类型"
              style={{ width: 120 }}
              allowClear
            >
              <Select.Option value="recharge">充值</Select.Option>
              <Select.Option value="consumption">消费</Select.Option>
            </Select>
          </Space>
          <Space>
            {canExport && (
              <Button
                icon={<DownloadOutlined />}
                onClick={handleExport}
              >
                导出账单
              </Button>
            )}
            {canRecharge && (
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleRecharge}
              >
                账户充值
              </Button>
            )}
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={billings}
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
        title="账户充值"
        open={rechargeModalVisible}
        onOk={handleRechargeSubmit}
        onCancel={() => setRechargeModalVisible(false)}
        width={500}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            paymentMethod: 'alipay',
          }}
        >
          <Form.Item
            name="amount"
            label="充值金额"
            rules={[
              { required: true, message: '请输入充值金额' },
              { type: 'number', min: 1, message: '充值金额必须大于0' },
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              prefix="¥"
              precision={2}
              placeholder="请输入充值金额"
              min={0}
            />
          </Form.Item>

          <Form.Item
            name="paymentMethod"
            label="支付方式"
            rules={[{ required: true, message: '请选择支付方式' }]}
          >
            <Select>
              <Select.Option value="alipay">支付宝</Select.Option>
              <Select.Option value="wechat">微信支付</Select.Option>
              <Select.Option value="bank">银行转账</Select.Option>
            </Select>
          </Form.Item>

          <div style={{ 
            background: '#f0f2f5', 
            padding: 16, 
            borderRadius: 8,
            marginTop: 16,
          }}>
            <Space orientation="vertical" size={8}>
              <div style={{ color: '#999', fontSize: 12 }}>温馨提示：</div>
              <div style={{ fontSize: 14 }}>• 充值到账时间通常为即时到账</div>
              <div style={{ fontSize: 14 }}>• 如有疑问请联系财务部门</div>
            </Space>
          </div>
        </Form>
      </Modal>
    </div>
  );
};
