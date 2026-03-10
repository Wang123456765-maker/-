import React from 'react';
import { Select, Checkbox, Input, Space, Tag } from 'antd';
import { SearchOutlined } from '@ant-design/icons';

const { Option } = Select;

/**
 * 筛选面板组件
 */
export const FilterPanel = ({ filters, onChange, rooms }) => {
  // 获取可用楼层列表
  const availableFloors = React.useMemo(() => {
    const floors = new Set(rooms.map(r => r.floor));
    return Array.from(floors).sort();
  }, [rooms]);

  // 获取可用设备列表
  const availableEquipment = React.useMemo(() => {
    const equipment = new Set();
    rooms.forEach(r => {
      r.equipment.forEach(eq => equipment.add(eq));
    });
    return Array.from(equipment).sort();
  }, [rooms]);

  // 状态选项
  const statusOptions = [
    { label: '空闲', value: 'idle', color: '#52c41a' },
    { label: '使用中', value: 'occupied', color: '#ff4d4f' },
    { label: '即将使用', value: 'upcoming', color: '#faad14' },
    { label: '维护中', value: 'maintenance', color: '#8c8c8c' },
    { label: '故障', value: 'fault', color: '#d92d20' },
  ];

  return (
    <Space orientation="vertical" size="middle" style={{ width: '100%' }}>
      {/* 楼层选择 */}
      <div>
        <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>
          楼层筛选
        </div>
        <Select
          value={filters.floor}
          onChange={(value) => onChange({ floor: value })}
          style={{ width: '100%' }}
        >
          <Option value="all">全部楼层</Option>
          {availableFloors.map(floor => (
            <Option key={floor} value={floor}>
              {floor} 楼
            </Option>
          ))}
        </Select>
      </div>

      {/* 状态筛选 */}
      <div>
        <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>
          状态筛选
        </div>
        <Checkbox.Group
          value={filters.status}
          onChange={(values) => onChange({ status: values })}
          style={{ width: '100%' }}
        >
          <Space orientation="vertical" style={{ width: '100%' }}>
            {statusOptions.map(option => (
              <Checkbox key={option.value} value={option.value}>
                <Tag color={option.color} style={{ marginRight: 8 }}>
                  ●
                </Tag>
                {option.label}
              </Checkbox>
            ))}
          </Space>
        </Checkbox.Group>
      </div>

      {/* 设备筛选 */}
      <div>
        <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>
          设备要求
        </div>
        <Select
          mode="multiple"
          value={filters.equipment}
          onChange={(values) => onChange({ equipment: values })}
          placeholder="选择所需设备"
          style={{ width: '100%' }}
          maxTagCount={2}
        >
          {availableEquipment.map(eq => (
            <Option key={eq} value={eq}>
              {eq}
            </Option>
          ))}
        </Select>
      </div>

      {/* 搜索框 */}
      <div>
        <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>
          搜索会议室
        </div>
        <Input
          prefix={<SearchOutlined />}
          placeholder="会议室名称/编号"
          value={filters.search}
          onChange={(e) => onChange({ search: e.target.value })}
          allowClear
        />
      </div>

      {/* 重置按钮 */}
      {(filters.floor !== 'all' || 
        filters.status.length > 0 || 
        filters.equipment.length > 0 || 
        filters.search) && (
        <div style={{ textAlign: 'center', paddingTop: 8 }}>
          <a
            onClick={() => {
              onChange({
                floor: 'all',
                status: [],
                equipment: [],
                search: '',
              });
            }}
            style={{ fontSize: 13 }}
          >
            清空筛选
          </a>
        </div>
      )}
    </Space>
  );
};