import React, { useState, useEffect } from 'react';
import {
  Card,
  Form,
  Input,
  Button,
  Upload,
  Space,
  message,
  TimePicker,
  InputNumber,
  Switch,
  Select,
  Divider,
  Row,
  Col,
  Alert,
  Tabs,
} from 'antd';
import {
  UploadOutlined,
  SaveOutlined,
  ShopOutlined,
  ClockCircleOutlined,
  SettingOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useAuthStore } from '../../store/authStore';
import { PERMISSIONS } from '../../common/permissions';

const { TextArea } = Input;
const { TabPane } = Tabs;

/**
 * 企业设置页面（企业管理员）
 * 配置企业基本信息、工作时间、预订规则等
 */
export const EnterpriseSettingsPage = () => {
  const { currentTenant, permissions: userPermissions } = useAuthStore();
  const [basicForm] = Form.useForm();
  const [workingHoursForm] = Form.useForm();
  const [bookingRulesForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [logoUrl, setLogoUrl] = useState(null);

  // 检查权限
  const canEditSettings = userPermissions.includes(PERMISSIONS.ENTERPRISE_SETTINGS);

  // 加载企业设置
  useEffect(() => {
    loadEnterpriseSettings();
  }, [currentTenant?.id]);

  const loadEnterpriseSettings = async () => {
    setLoading(true);
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // 模拟数据
      const settings = {
        // 基本信息
        displayName: currentTenant?.name || 'ACME 科技公司',
        description: '一家专注于创新科技的企业',
        industry: 'technology',
        address: '北京市朝阳区科技园区',
        contactName: '张三',
        contactPhone: '13800138000',
        contactEmail: 'zhangsan@acme.com',
        website: 'https://www.acme.com',
        
        // 工作时间
        workDays: [1, 2, 3, 4, 5], // 周一到周五
        workStartTime: '09:00',
        workEndTime: '18:00',
        lunchStartTime: '12:00',
        lunchEndTime: '13:00',
        enableLunchBreak: true,
        
        // 预订规则
        advanceBookingDays: 14, // 提前预订天数
        maxBookingDuration: 4, // 最大预订时长（小时）
        minBookingDuration: 0.5, // 最小预订时长（小时）
        bookingTimeSlot: 30, // 预订时间单位（分钟）
        requireApproval: true, // 是否需要审批
        allowCancellation: true, // 是否允许取消
        cancellationDeadline: 2, // 取消截止时间（小时）
        maxDailyBookings: 3, // 每人每天最大预订次数
        enableRecurring: true, // 是否允许循环预订
        autoReleaseMinutes: 15, // 超时自动释放（分钟）
      };

      // 设置表单值
      basicForm.setFieldsValue({
        displayName: settings.displayName,
        description: settings.description,
        industry: settings.industry,
        address: settings.address,
        contactName: settings.contactName,
        contactPhone: settings.contactPhone,
        contactEmail: settings.contactEmail,
        website: settings.website,
      });

      workingHoursForm.setFieldsValue({
        workDays: settings.workDays,
        workStartTime: dayjs(settings.workStartTime, 'HH:mm'),
        workEndTime: dayjs(settings.workEndTime, 'HH:mm'),
        lunchStartTime: dayjs(settings.lunchStartTime, 'HH:mm'),
        lunchEndTime: dayjs(settings.lunchEndTime, 'HH:mm'),
        enableLunchBreak: settings.enableLunchBreak,
      });

      bookingRulesForm.setFieldsValue({
        advanceBookingDays: settings.advanceBookingDays,
        maxBookingDuration: settings.maxBookingDuration,
        minBookingDuration: settings.minBookingDuration,
        bookingTimeSlot: settings.bookingTimeSlot,
        requireApproval: settings.requireApproval,
        allowCancellation: settings.allowCancellation,
        cancellationDeadline: settings.cancellationDeadline,
        maxDailyBookings: settings.maxDailyBookings,
        enableRecurring: settings.enableRecurring,
        autoReleaseMinutes: settings.autoReleaseMinutes,
      });
    } catch (error) {
      message.error('加载设置失败');
    } finally {
      setLoading(false);
    }
  };

  // 保存基本信息
  const handleSaveBasicInfo = async () => {
    try {
      const values = await basicForm.validateFields();
      setLoading(true);
      
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('保存基本信息:', values);
      message.success('基本信息保存成功');
    } catch (error) {
      console.error('表单验证失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 保存工作时间
  const handleSaveWorkingHours = async () => {
    try {
      const values = await workingHoursForm.validateFields();
      setLoading(true);
      
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const formattedValues = {
        ...values,
        workStartTime: values.workStartTime.format('HH:mm'),
        workEndTime: values.workEndTime.format('HH:mm'),
        lunchStartTime: values.lunchStartTime?.format('HH:mm'),
        lunchEndTime: values.lunchEndTime?.format('HH:mm'),
      };
      
      console.log('保存工作时间:', formattedValues);
      message.success('工作时间保存成功');
    } catch (error) {
      console.error('表单验证失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 保存预订规则
  const handleSaveBookingRules = async () => {
    try {
      const values = await bookingRulesForm.validateFields();
      setLoading(true);
      
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('保存预订规则:', values);
      message.success('预订规则保存成功');
    } catch (error) {
      console.error('表单验证失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 处理Logo上传
  const handleLogoUpload = (info) => {
    if (info.file.status === 'uploading') {
      setLoading(true);
      return;
    }
    if (info.file.status === 'done') {
      // 模拟上传成功
      setLogoUrl(URL.createObjectURL(info.file.originFileObj));
      message.success('Logo上传成功');
      setLoading(false);
    }
  };

  // 上传前检查
  const beforeUpload = (file) => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('只能上传图片文件！');
      return false;
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error('图片大小不能超过 2MB！');
      return false;
    }
    return true;
  };

  return (
    <div className="enterprise-settings-page p-6">
      <Card
        title={
          <Space>
            <SettingOutlined style={{ fontSize: 20 }} />
            <span className="text-lg font-semibold">企业设置</span>
          </Space>
        }
      >
        {!canEditSettings && (
          <Alert
            message="您没有编辑权限"
            description="请联系管理员获取企业设置权限"
            type="warning"
            showIcon
            style={{ marginBottom: 24 }}
          />
        )}

        <Tabs defaultActiveKey="basic">
          {/* 基本信息 */}
          <TabPane
            tab={
              <span>
                <InfoCircleOutlined />
                基本信息
              </span>
            }
            key="basic"
          >
            <Form
              form={basicForm}
              layout="vertical"
              disabled={!canEditSettings}
              style={{ maxWidth: 800 }}
            >
              <Alert
                message="企业基本信息"
                description="配置企业的基本信息，这些信息将在系统中展示"
                type="info"
                showIcon
                style={{ marginBottom: 24 }}
              />

              <Form.Item label="企业Logo">
                <Upload
                  name="logo"
                  listType="picture-card"
                  showUploadList={false}
                  beforeUpload={beforeUpload}
                  onChange={handleLogoUpload}
                  customRequest={({ onSuccess }) => {
                    setTimeout(() => {
                      onSuccess('ok');
                    }, 1000);
                  }}
                >
                  {logoUrl ? (
                    <img src={logoUrl} alt="logo" style={{ width: '100%' }} />
                  ) : (
                    <div>
                      <UploadOutlined />
                      <div style={{ marginTop: 8 }}>上传Logo</div>
                    </div>
                  )}
                </Upload>
                <div style={{ color: '#999', fontSize: 12, marginTop: 8 }}>
                  建议尺寸：200x200像素，支持 PNG、JPG 格式，文件大小不超过 2MB
                </div>
              </Form.Item>

              <Form.Item
                label="企业名称"
                name="displayName"
                rules={[{ required: true, message: '请输入企业名称' }]}
              >
                <Input placeholder="企业名称" />
              </Form.Item>

              <Form.Item
                label="行业"
                name="industry"
                rules={[{ required: true, message: '请选择行业' }]}
              >
                <Select
                  options={[
                    { label: '科技', value: 'technology' },
                    { label: '金融', value: 'finance' },
                    { label: '贸易', value: 'trade' },
                    { label: '制造', value: 'manufacturing' },
                    { label: '软件', value: 'software' },
                    { label: '教育', value: 'education' },
                    { label: '医疗', value: 'healthcare' },
                    { label: '其他', value: 'other' },
                  ]}
                  placeholder="选择行业"
                />
              </Form.Item>

              <Form.Item label="企业描述" name="description">
                <TextArea
                  rows={4}
                  placeholder="简要描述企业业务和特点"
                  showCount
                  maxLength={200}
                />
              </Form.Item>

              <Divider>联系信息</Divider>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="联系人"
                    name="contactName"
                    rules={[{ required: true, message: '请输入联系人' }]}
                  >
                    <Input placeholder="联系人姓名" />
                  </Form.Item>
                </Col>
                <Col span={12}>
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
              </Row>

              <Row gutter={16}>
                <Col span={12}>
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
                <Col span={12}>
                  <Form.Item
                    label="企业网站"
                    name="website"
                    rules={[{ type: 'url', message: '请输入有效的网址' }]}
                  >
                    <Input placeholder="https://www.example.com" />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item label="企业地址" name="address">
                <Input placeholder="详细地址" />
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  icon={<SaveOutlined />}
                  onClick={handleSaveBasicInfo}
                  loading={loading}
                  disabled={!canEditSettings}
                >
                  保存基本信息
                </Button>
              </Form.Item>
            </Form>
          </TabPane>

          {/* 工作时间 */}
          <TabPane
            tab={
              <span>
                <ClockCircleOutlined />
                工作时间
              </span>
            }
            key="working-hours"
          >
            <Form
              form={workingHoursForm}
              layout="vertical"
              disabled={!canEditSettings}
              style={{ maxWidth: 800 }}
            >
              <Alert
                message="工作时间设置"
                description="配置企业的工作日和工作时间，系统将根据这些设置来限制会议室预订时间"
                type="info"
                showIcon
                style={{ marginBottom: 24 }}
              />

              <Form.Item
                label="工作日"
                name="workDays"
                rules={[{ required: true, message: '请选择工作日' }]}
              >
                <Select
                  mode="multiple"
                  placeholder="选择工作日"
                  options={[
                    { label: '周一', value: 1 },
                    { label: '周二', value: 2 },
                    { label: '周三', value: 3 },
                    { label: '周四', value: 4 },
                    { label: '周五', value: 5 },
                    { label: '周六', value: 6 },
                    { label: '周日', value: 0 },
                  ]}
                />
              </Form.Item>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="上班时间"
                    name="workStartTime"
                    rules={[{ required: true, message: '请选择上班时间' }]}
                  >
                    <TimePicker
                      format="HH:mm"
                      placeholder="选择时间"
                      style={{ width: '100%' }}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="下班时间"
                    name="workEndTime"
                    rules={[{ required: true, message: '请选择下班时间' }]}
                  >
                    <TimePicker
                      format="HH:mm"
                      placeholder="选择时间"
                      style={{ width: '100%' }}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                label="午休时间"
                name="enableLunchBreak"
                valuePropName="checked"
              >
                <Switch checkedChildren="启用" unCheckedChildren="禁用" />
              </Form.Item>

              <Form.Item noStyle shouldUpdate={(prevValues, currentValues) => 
                prevValues.enableLunchBreak !== currentValues.enableLunchBreak
              }>
                {({ getFieldValue }) =>
                  getFieldValue('enableLunchBreak') ? (
                    <Row gutter={16}>
                      <Col span={12}>
                        <Form.Item
                          label="午休开始时间"
                          name="lunchStartTime"
                          rules={[{ required: true, message: '请选择午休开始时间' }]}
                        >
                          <TimePicker
                            format="HH:mm"
                            placeholder="选择时间"
                            style={{ width: '100%' }}
                          />
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item
                          label="午休结束时间"
                          name="lunchEndTime"
                          rules={[{ required: true, message: '请选择午休结束时间' }]}
                        >
                          <TimePicker
                            format="HH:mm"
                            placeholder="选择时间"
                            style={{ width: '100%' }}
                          />
                        </Form.Item>
                      </Col>
                    </Row>
                  ) : null
                }
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  icon={<SaveOutlined />}
                  onClick={handleSaveWorkingHours}
                  loading={loading}
                  disabled={!canEditSettings}
                >
                  保存工作时间
                </Button>
              </Form.Item>
            </Form>
          </TabPane>

          {/* 预订规则 */}
          <TabPane
            tab={
              <span>
                <ShopOutlined />
                预订规则
              </span>
            }
            key="booking-rules"
          >
            <Form
              form={bookingRulesForm}
              layout="vertical"
              disabled={!canEditSettings}
              style={{ maxWidth: 800 }}
            >
              <Alert
                message="预订规则设置"
                description="配置会议室预订的各项规则，包括预订时长、审批流程、取消政策等"
                type="info"
                showIcon
                style={{ marginBottom: 24 }}
              />

              <Divider>基础规则</Divider>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="提前预订天数"
                    name="advanceBookingDays"
                    rules={[{ required: true, message: '请输入提前预订天数' }]}
                    extra="用户最多可以提前多少天预订会议室"
                  >
                    <InputNumber
                      min={1}
                      max={90}
                      placeholder="天数"
                      style={{ width: '100%' }}
                      addonAfter="天"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="预订时间单位"
                    name="bookingTimeSlot"
                    rules={[{ required: true, message: '请选择预订时间单位' }]}
                    extra="每次预订的最小时间单位"
                  >
                    <Select
                      options={[
                        { label: '15分钟', value: 15 },
                        { label: '30分钟', value: 30 },
                        { label: '60分钟', value: 60 },
                      ]}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="最小预订时长"
                    name="minBookingDuration"
                    rules={[{ required: true, message: '请输入最小预订时长' }]}
                  >
                    <InputNumber
                      min={0.5}
                      max={24}
                      step={0.5}
                      placeholder="小时"
                      style={{ width: '100%' }}
                      addonAfter="小时"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="最大预订时长"
                    name="maxBookingDuration"
                    rules={[{ required: true, message: '请输入最大预订时长' }]}
                  >
                    <InputNumber
                      min={0.5}
                      max={24}
                      step={0.5}
                      placeholder="小时"
                      style={{ width: '100%' }}
                      addonAfter="小时"
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                label="每人每天最大预订次数"
                name="maxDailyBookings"
                rules={[{ required: true, message: '请输入最大预订次数' }]}
                extra="限制每个用户每天最多可以预订的次数，0 表示不限制"
              >
                <InputNumber
                  min={0}
                  max={20}
                  placeholder="次数"
                  style={{ width: '100%' }}
                  addonAfter="次"
                />
              </Form.Item>

              <Divider>审批和取消</Divider>

              <Form.Item
                label="需要审批"
                name="requireApproval"
                valuePropName="checked"
                extra="开启后，所有预订需要管理员审批后才能生效"
              >
                <Switch checkedChildren="是" unCheckedChildren="否" />
              </Form.Item>

              <Form.Item
                label="允许用户取消预订"
                name="allowCancellation"
                valuePropName="checked"
              >
                <Switch checkedChildren="允许" unCheckedChildren="不允许" />
              </Form.Item>

              <Form.Item noStyle shouldUpdate={(prevValues, currentValues) => 
                prevValues.allowCancellation !== currentValues.allowCancellation
              }>
                {({ getFieldValue }) =>
                  getFieldValue('allowCancellation') ? (
                    <Form.Item
                      label="取消截止时间"
                      name="cancellationDeadline"
                      rules={[{ required: true, message: '请输入取消截止时间' }]}
                      extra="会议开始前多少小时内不允许取消"
                    >
                      <InputNumber
                        min={0}
                        max={72}
                        placeholder="小时"
                        style={{ width: '100%' }}
                        addonAfter="小时"
                      />
                    </Form.Item>
                  ) : null
                }
              </Form.Item>

              <Divider>高级选项</Divider>

              <Form.Item
                label="允许循环预订"
                name="enableRecurring"
                valuePropName="checked"
                extra="允许用户创建每天、每周等循环预订"
              >
                <Switch checkedChildren="允许" unCheckedChildren="不允许" />
              </Form.Item>

              <Form.Item
                label="超时自动释放"
                name="autoReleaseMinutes"
                rules={[{ required: true, message: '请输入超时时间' }]}
                extra="会议开始后多少分钟未签到，自动释放会议室。0 表示不自动释放"
              >
                <InputNumber
                  min={0}
                  max={60}
                  placeholder="分钟"
                  style={{ width: '100%' }}
                  addonAfter="分钟"
                />
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  icon={<SaveOutlined />}
                  onClick={handleSaveBookingRules}
                  loading={loading}
                  disabled={!canEditSettings}
                >
                  保存预订规则
                </Button>
              </Form.Item>
            </Form>
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
};
