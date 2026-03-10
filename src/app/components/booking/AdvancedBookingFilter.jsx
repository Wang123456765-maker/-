import React, { useState, useEffect } from 'react';
import {
  Form,
  Input,
  Select,
  DatePicker,
  Checkbox,
  Button,
  Space,
  Divider,
  Alert,
  Tag,
  Cascader,
  Modal,
  Radio,
  TreeSelect,
  Row,
  Col,
  Tooltip,
  message,
} from 'antd';
import {
  SearchOutlined,
  FilterOutlined,
  SaveOutlined,
  DeleteOutlined,
  StarOutlined,
  StarFilled,
  ClockCircleOutlined,
  WarningOutlined,
  UserOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { OrgCascader } from './OrgCascader';
import './AdvancedBookingFilter.css';

const { RangePicker } = DatePicker;
const { Option } = Select;

/**
 * 高级预订筛选组件
 * 
 * 功能：
 * - 多条件筛选（关键词、会议室、时间、状态、参会人、发起人）
 * - 会议室-时间联动（冲突检查）
 * - 快捷时间选择（今天、本周、本月）
 * - 筛选预设管理（保存/应用/删除）
 * - 参会人/部门级联选择
 * - 错误处理和用户引导
 */
export const AdvancedBookingFilter = ({
  viewType = 'my', // 'my' | 'pending' | 'all'
  onFilter,
  onReset,
  initialValues = {},
}) => {
  const [form] = Form.useForm();
  const [timeRange, setTimeRange] = useState(null);
  const [selectedRooms, setSelectedRooms] = useState([]);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [conflictWarning, setConflictWarning] = useState(null);
  const [presetModalVisible, setPresetModalVisible] = useState(false);
  const [savedPresets, setSavedPresets] = useState([]);
  const [activePreset, setActivePreset] = useState(null);

  // Mock 数据 - 会议室列表
  const allRooms = [
    { id: 1, name: '301会议室', capacity: 10 },
    { id: 2, name: '302会议室', capacity: 8 },
    { id: 3, name: '小型洽谈室A', capacity: 6 },
    { id: 4, name: '大型会议厅', capacity: 50 },
    { id: 5, name: '培训室', capacity: 30 },
  ];

  // Mock 数据 - 部门树形结构
  const departmentTree = [
    {
      value: 'tech',
      title: '技术部',
      children: [
        { value: 'tech-fe', title: '前端组' },
        { value: 'tech-be', title: '后端组' },
        { value: 'tech-qa', title: '测试组' },
      ],
    },
    {
      value: 'product',
      title: '产品部',
      children: [
        { value: 'product-design', title: '设计组' },
        { value: 'product-pm', title: '产品组' },
      ],
    },
    {
      value: 'market',
      title: '市场部',
    },
    {
      value: 'sales',
      title: '销售部',
    },
  ];

  // 状态选项
  const statusOptions = [
    { label: '📝 草稿', value: 'draft' },
    { label: '⏳ 待审批', value: 'pending_approval' },
    { label: '✅ 已批准', value: 'approved' },
    { label: '❌ 已拒绝', value: 'rejected' },
    { label: '🚫 已取消', value: 'cancelled' },
    { label: '▶️ 进行中', value: 'ongoing' },
    { label: '🏁 已结束', value: 'completed' },
  ];

  // 快捷时间选项
  const quickTimeRanges = [
    {
      label: '今天',
      value: 'today',
      range: () => [dayjs().startOf('day'), dayjs().endOf('day')],
    },
    {
      label: '本周',
      value: 'thisWeek',
      range: () => [dayjs().startOf('week'), dayjs().endOf('week')],
    },
    {
      label: '本月',
      value: 'thisMonth',
      range: () => [dayjs().startOf('month'), dayjs().endOf('month')],
    },
    {
      label: '下周',
      value: 'nextWeek',
      range: () => [
        dayjs().add(1, 'week').startOf('week'),
        dayjs().add(1, 'week').endOf('week'),
      ],
    },
  ];

  // 初始化表单
  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue(initialValues);
    }
    
    // 根据视图类型设置默认状态
    if (viewType === 'my') {
      form.setFieldsValue({
        status: ['draft', 'pending_approval', 'approved'],
      });
    } else if (viewType === 'pending') {
      form.setFieldsValue({
        status: ['pending_approval'],
      });
    }
  }, [viewType, initialValues, form]);

  // 监听时间范围变化，更新可用会议室
  useEffect(() => {
    if (timeRange && timeRange.length === 2) {
      checkAvailableRooms(timeRange);
    } else {
      setAvailableRooms(allRooms);
      setConflictWarning(null);
    }
  }, [timeRange]);

  // 检查可用会议室
  const checkAvailableRooms = (range) => {
    // Mock: 模拟某些会议室在特定时间段被占用
    const [start, end] = range;
    const conflictRooms = [];
    
    // 模拟：如果选择的是明天下午2-4点，301会议室被占用
    if (start.hour() >= 14 && start.hour() < 16) {
      conflictRooms.push(1);
    }

    const available = allRooms.filter(room => !conflictRooms.includes(room.id));
    setAvailableRooms(available);

    // 检查已选会议室是否冲突
    const selectedInConflict = selectedRooms.filter(id => conflictRooms.includes(id));
    if (selectedInConflict.length > 0) {
      const conflictRoomNames = allRooms
        .filter(r => selectedInConflict.includes(r.id))
        .map(r => r.name)
        .join('、');
      
      setConflictWarning({
        rooms: conflictRoomNames,
        time: `${start.format('HH:mm')} - ${end.format('HH:mm')}`,
        conflictMeeting: '产品需求评审会', // Mock数据
      });
    } else {
      setConflictWarning(null);
    }
  };

  // 快捷时间选择
  const handleQuickTimeSelect = (rangeType) => {
    const range = quickTimeRanges.find(r => r.value === rangeType);
    if (range) {
      const dateRange = range.range();
      setTimeRange(dateRange);
      form.setFieldsValue({ timeRange: dateRange });
    }
  };

  // 保存筛选预设
  const handleSavePreset = () => {
    setPresetModalVisible(true);
  };

  // 提交保存预设
  const handlePresetSubmit = (values) => {
    const currentFilters = form.getFieldsValue();
    const newPreset = {
      id: Date.now(),
      name: values.presetName,
      visibility: values.visibility,
      filters: currentFilters,
      createdAt: new Date().toISOString(),
    };

    setSavedPresets([...savedPresets, newPreset]);
    message.success(`预设"${values.presetName}"已保存`);
    setPresetModalVisible(false);
  };

  // 应用预设
  const handleApplyPreset = (preset) => {
    form.setFieldsValue(preset.filters);
    setActivePreset(preset.id);
    setTimeRange(preset.filters.timeRange || null);
    setSelectedRooms(preset.filters.rooms || []);
    message.success(`已应用预设"${preset.name}"`);
  };

  // 删除预设
  const handleDeletePreset = (presetId) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个筛选预设吗？',
      onOk: () => {
        setSavedPresets(savedPresets.filter(p => p.id !== presetId));
        if (activePreset === presetId) {
          setActivePreset(null);
        }
        message.success('预设已删除');
      },
    });
  };

  // 重置筛选
  const handleReset = () => {
    form.resetFields();
    setTimeRange(null);
    setSelectedRooms([]);
    setConflictWarning(null);
    setActivePreset(null);
    onReset?.();
  };

  // 提交筛选
  const handleSubmit = () => {
    const values = form.getFieldsValue();
    
    // 验证冲突
    if (conflictWarning) {
      message.error('请先解决会议室时间冲突');
      return;
    }

    onFilter?.(values);
  };

  return (
    <div className="advanced-booking-filter">
      {/* 预设管理 */}
      {savedPresets.length > 0 && (
        <div className="filter-presets" style={{ marginBottom: 16 }}>
          <Space wrap>
            <span style={{ color: '#8c8c8c' }}>快速预设：</span>
            {savedPresets.map(preset => (
              <Tag
                key={preset.id}
                color={activePreset === preset.id ? 'blue' : 'default'}
                icon={activePreset === preset.id ? <StarFilled /> : <StarOutlined />}
                closable
                onClose={(e) => {
                  e.preventDefault();
                  handleDeletePreset(preset.id);
                }}
                onClick={() => handleApplyPreset(preset)}
                style={{ cursor: 'pointer' }}
              >
                {preset.name}
                {preset.visibility === 'public' && (
                  <Tooltip title="公开预设">
                    <span style={{ marginLeft: 4 }}>🌐</span>
                  </Tooltip>
                )}
              </Tag>
            ))}
          </Space>
        </div>
      )}

      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
      >
        {/* 关键词搜索 */}
        <Form.Item
          name="keyword"
          label="会议主题"
        >
          <Input
            placeholder="模糊搜索会议主题"
            prefix={<SearchOutlined />}
            allowClear
          />
        </Form.Item>

        {/* 快捷时间选择 */}
        <Form.Item label="时间范围">
          <Space orientation="vertical" style={{ width: '100%' }}>
            <Space wrap>
              {quickTimeRanges.map(range => (
                <Button
                  key={range.value}
                  size="small"
                  icon={<ClockCircleOutlined />}
                  onClick={() => handleQuickTimeSelect(range.value)}
                >
                  {range.label}
                </Button>
              ))}
            </Space>
            
            <Form.Item
              name="timeRange"
              noStyle
            >
              <RangePicker
                showTime={{
                  format: 'HH:mm',
                  minuteStep: 15,
                }}
                format="YYYY-MM-DD HH:mm"
                style={{ width: '100%' }}
                placeholder={['开始时间', '结束时间']}
                onChange={setTimeRange}
              />
            </Form.Item>
          </Space>
        </Form.Item>

        {/* 会议室选择（联动时间） */}
        <Form.Item
          name="rooms"
          label={
            <Space>
              <span>会议室</span>
              {timeRange && (
                <Tag color="blue" size="small">
                  {availableRooms.length} 个可用
                </Tag>
              )}
            </Space>
          }
        >
          <Select
            mode="multiple"
            placeholder="选择会议室（可多选）"
            allowClear
            onChange={setSelectedRooms}
            optionFilterProp="label"
          >
            {allRooms.map(room => {
              const isAvailable = availableRooms.some(r => r.id === room.id);
              return (
                <Option
                  key={room.id}
                  value={room.id}
                  label={room.name}
                  disabled={!isAvailable && timeRange}
                >
                  <Space>
                    <span>{room.name}</span>
                    <Tag size="small">{room.capacity}人</Tag>
                    {!isAvailable && timeRange && (
                      <Tag color="red" size="small">已占用</Tag>
                    )}
                  </Space>
                </Option>
              );
            })}
          </Select>
        </Form.Item>

        {/* 冲突警告 */}
        {conflictWarning && (
          <Alert
            message="会议室时间冲突"
            description={
              <div>
                <p>
                  <strong>{conflictWarning.rooms}</strong> 在时间段{' '}
                  <strong>{conflictWarning.time}</strong> 已被{' '}
                  <strong>{conflictWarning.conflictMeeting}</strong> 占用
                </p>
                <p style={{ marginBottom: 0 }}>
                  请调整时间或取消选择该会议室
                </p>
              </div>
            }
            type="error"
            showIcon
            icon={<WarningOutlined />}
            style={{ marginBottom: 16 }}
          />
        )}

        {/* 状态多选（根据视图类型显示） */}
        {viewType !== 'pending' && (
          <Form.Item
            name="status"
            label="状态"
          >
            <Checkbox.Group
              options={statusOptions}
              style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
            />
          </Form.Item>
        )}

        {/* 参会人/部门级联选择 */}
        <Form.Item
          name="participantsData"
          label="部门/参会人"
        >
          <OrgCascader placeholder="搜索并添加参会人" />
        </Form.Item>

        {/* 发起人选择（仅"全部预订"和"待审批"视图显示） */}
        {(viewType === 'all' || viewType === 'pending') && (
          <Form.Item
            name="creator"
            label="发起人"
          >
            <Select
              showSearch
              placeholder="搜索选择发起人"
              allowClear
              optionFilterProp="label"
              options={[
                { label: '张三', value: 1 },
                { label: '李四', value: 2 },
                { label: '王五', value: 3 },
                { label: '赵六', value: 4 },
                { label: '田七', value: 5 },
              ]}
            />
          </Form.Item>
        )}

        <Divider />

        {/* 操作按钮 */}
        <Row gutter={8}>
          <Col span={8}>
            <Button
              block
              onClick={handleReset}
            >
              重置
            </Button>
          </Col>
          <Col span={8}>
            <Button
              block
              icon={<SaveOutlined />}
              onClick={handleSavePreset}
            >
              保存预设
            </Button>
          </Col>
          <Col span={8}>
            <Button
              block
              type="primary"
              icon={<FilterOutlined />}
              htmlType="submit"
              disabled={!!conflictWarning}
            >
              筛选
            </Button>
          </Col>
        </Row>
      </Form>

      {/* 保存预设弹窗 */}
      <Modal
        title="保存筛选预设"
        open={presetModalVisible}
        onCancel={() => setPresetModalVisible(false)}
        footer={null}
      >
        <Form
          layout="vertical"
          onFinish={handlePresetSubmit}
        >
          <Form.Item
            name="presetName"
            label="预设名称"
            rules={[{ required: true, message: '请输入预设名称' }]}
          >
            <Input placeholder="例如：产品部-下周-重点项目会议室" />
          </Form.Item>

          <Form.Item
            name="visibility"
            label="可见范围"
            initialValue="private"
          >
            <Radio.Group>
              <Radio value="private">仅自己可见</Radio>
              <Radio value="public">公开给部门</Radio>
            </Radio.Group>
          </Form.Item>

          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => setPresetModalVisible(false)}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                保存
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};