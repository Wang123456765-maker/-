import React, { useState } from 'react';
import { Drawer, Form, Select, DatePicker, Button, Space, Tag, TreeSelect, Divider, Checkbox } from 'antd';
import {
  FilterOutlined,
  CloseOutlined,
  ReloadOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { motion } from 'motion/react';
import './MeetingDataFilter.css';

const { RangePicker } = DatePicker;

/**
 * 会议数据筛选器组件
 * 
 * 支持筛选维度：
 * - 部门
 * - 会议室
 * - 会议类型
 * - 参会人
 * - 时间范围
 * - 状态
 * 
 * 使用示例：
 * <MeetingDataFilter
 *   visible={visible}
 *   onClose={handleClose}
 *   onFilter={handleFilter}
 *   initialValues={filters}
 * />
 */
export const MeetingDataFilter = ({
  visible,
  onClose,
  onFilter,
  onReset,
  initialValues = {},
  loading = false,
}) => {
  const [form] = Form.useForm();
  const [activeFilters, setActiveFilters] = useState([]);
  
  // Mock数据：部门树形结构
  const departmentTree = [
    {
      title: '技术部',
      value: 'dept-1',
      children: [
        { title: '前端组', value: 'dept-1-1' },
        { title: '后端组', value: 'dept-1-2' },
        { title: '测试组', value: 'dept-1-3' },
      ],
    },
    {
      title: '产品部',
      value: 'dept-2',
      children: [
        { title: '产品一组', value: 'dept-2-1' },
        { title: '产品二组', value: 'dept-2-2' },
      ],
    },
    {
      title: '市场部',
      value: 'dept-3',
      children: [
        { title: '品牌组', value: 'dept-3-1' },
        { title: '运营组', value: 'dept-3-2' },
      ],
    },
    {
      title: '销售部',
      value: 'dept-4',
    },
  ];
  
  // Mock数据：会议室列表
  const meetingRooms = [
    { label: '301会议室', value: 'room-1' },
    { label: '302会议室', value: 'room-2' },
    { label: '401会议室', value: 'room-3' },
    { label: '501会议室', value: 'room-4' },
    { label: '大会议室', value: 'room-5' },
  ];
  
  // Mock数据：会议类型
  const meetingTypes = [
    { label: '部门例会', value: 'type-1' },
    { label: '项目评审', value: 'type-2' },
    { label: '技术分享', value: 'type-3' },
    { label: '客户会议', value: 'type-4' },
    { label: '培训会议', value: 'type-5' },
    { label: '其他', value: 'type-other' },
  ];
  
  // Mock数据：会议状态
  const meetingStatuses = [
    { label: '草稿', value: 'draft' },
    { label: '待审批', value: 'pending_approval' },
    { label: '已批准', value: 'approved' },
    { label: '已拒绝', value: 'rejected' },
    { label: '已取消', value: 'cancelled' },
    { label: '进行中', value: 'ongoing' },
    { label: '已结束', value: 'completed' },
  ];
  
  // Mock数据：参会人列表
  const participants = [
    { label: '张三', value: 'user-1' },
    { label: '李四', value: 'user-2' },
    { label: '王五', value: 'user-3' },
    { label: '赵六', value: 'user-4' },
  ];
  
  // 应用筛选
  const handleApply = async () => {
    try {
      const values = await form.validateFields();
      
      // 统计激活的筛选器
      const filters = [];
      if (values.departments?.length) filters.push('部门');
      if (values.rooms?.length) filters.push('会议室');
      if (values.types?.length) filters.push('类型');
      if (values.statuses?.length) filters.push('状态');
      if (values.participants?.length) filters.push('参会人');
      if (values.timeRange?.length) filters.push('时间范围');
      
      setActiveFilters(filters);
      onFilter?.(values);
      onClose?.();
    } catch (error) {
      console.error('Filter validation failed:', error);
    }
  };
  
  // 重置筛选
  const handleReset = () => {
    form.resetFields();
    setActiveFilters([]);
    onReset?.();
  };
  
  // 清除单个筛选条件
  const clearFilter = (fieldName) => {
    form.setFieldValue(fieldName, undefined);
  };
  
  return (
    <Drawer
      title={
        <Space>
          <FilterOutlined />
          <span>高级筛选</span>
          {activeFilters.length > 0 && (
            <Tag color="blue">{activeFilters.length} 个筛选条件</Tag>
          )}
        </Space>
      }
      placement="right"
      size={400}
      open={visible}
      onClose={onClose}
      className="meeting-data-filter-drawer"
      footer={
        <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
          <Button onClick={handleReset} icon={<ReloadOutlined />}>
            重置
          </Button>
          <Button
            type="primary"
            onClick={handleApply}
            loading={loading}
            icon={<SearchOutlined />}
          >
            应用筛选
          </Button>
        </Space>
      }
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={initialValues}
      >
        {/* 部门筛选 */}
        <Form.Item
          name="departments"
          label="部门"
        >
          <TreeSelect
            treeData={departmentTree}
            placeholder="选择部门"
            multiple
            treeCheckable
            showCheckedStrategy={TreeSelect.SHOW_PARENT}
            maxTagCount={2}
            allowClear
          />
        </Form.Item>
        
        {/* 会议室筛选 */}
        <Form.Item
          name="rooms"
          label="会议室"
        >
          <Select
            mode="multiple"
            placeholder="选择会议室"
            options={meetingRooms}
            maxTagCount={2}
            allowClear
          />
        </Form.Item>
        
        {/* 会议类型筛选 */}
        <Form.Item
          name="types"
          label="会议类型"
        >
          <Select
            mode="multiple"
            placeholder="选择会议类型"
            options={meetingTypes}
            maxTagCount={2}
            allowClear
          />
        </Form.Item>
        
        <Divider />
        
        {/* 状态筛选 */}
        <Form.Item
          name="statuses"
          label="会议状态"
        >
          <Checkbox.Group
            options={meetingStatuses.map(s => ({ label: s.label, value: s.value }))}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          />
        </Form.Item>
        
        <Divider />
        
        {/* 参会人筛选 */}
        <Form.Item
          name="participants"
          label="参会人"
        >
          <Select
            mode="multiple"
            placeholder="选择参会人"
            options={participants}
            maxTagCount={2}
            allowClear
            showSearch
            filterOption={(input, option) =>
              (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
            }
          />
        </Form.Item>
        
        <Divider />
        
        {/* 时间范围筛选 */}
        <Form.Item
          name="timeRange"
          label="时间范围"
        >
          <RangePicker
            style={{ width: '100%' }}
            placeholder={['开始时间', '结束时间']}
            showTime
          />
        </Form.Item>
        
        {/* 快捷筛选选项 */}
        <Form.Item
          name="quickFilters"
          label="快捷筛选"
        >
          <Checkbox.Group
            options={[
              { label: '仅看我发起的', value: 'myCreated' },
              { label: '仅看我参与的', value: 'myParticipated' },
              { label: '今日会议', value: 'today' },
              { label: '本周会议', value: 'thisWeek' },
            ]}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          />
        </Form.Item>
      </Form>
      
      {/* 已激活的筛选器 */}
      {activeFilters.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="active-filters-section"
        >
          <Divider titlePlacement="center">已激活的筛选条件</Divider>
          <Space wrap>
            {activeFilters.map(filter => (
              <Tag
                key={filter}
                color="blue"
                closable
                onClose={() => {
                  // 根据筛选器名称清除对应字段
                  const fieldMap = {
                    '部门': 'departments',
                    '会议室': 'rooms',
                    '类型': 'types',
                    '状态': 'statuses',
                    '参会人': 'participants',
                    '时间范围': 'timeRange',
                  };
                  clearFilter(fieldMap[filter]);
                }}
              >
                {filter}
              </Tag>
            ))}
          </Space>
        </motion.div>
      )}
    </Drawer>
  );
};

/**
 * 筛选器触发按钮
 */
export const FilterTrigger = ({ activeCount = 0, onClick }) => {
  return (
    <Button
      icon={<FilterOutlined />}
      onClick={onClick}
    >
      筛选
      {activeCount > 0 && (
        <Tag color="blue" style={{ marginLeft: 8 }}>
          {activeCount}
        </Tag>
      )}
    </Button>
  );
};
