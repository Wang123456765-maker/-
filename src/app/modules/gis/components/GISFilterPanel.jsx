import React from 'react';
import { Select, Checkbox, Slider, Input, Space } from 'antd';
import { SearchOutlined } from '@ant-design/icons';

const { Option } = Select;

/**
 * GIS 筛选面板
 */
export const GISFilterPanel = ({ filters, onChange, rooms }) => {
  // 状态选项
  const statusOptions = [
    { label: '空闲', value: 'idle', color: '#52c41a' },
    { label: '使用中', value: 'occupied', color: '#ff4d4f' },
    { label: '即将使用', value: 'upcoming', color: '#faad14' },
    { label: '维护中', value: 'maintenance', color: '#8c8c8c' },
    { label: '故障', value: 'fault', color: '#d92d20' },
  ];

  // 可用设备列表
  const availableEquipment = React.useMemo(() => {
    const equipment = new Set();
    rooms.forEach(r => {
      r.equipment.forEach(eq => equipment.add(eq));
    });
    return Array.from(equipment).sort();
  }, [rooms]);

  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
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
          <Space direction="vertical" style={{ width: '100%' }}>
            {statusOptions.map(option => (
              <Checkbox key={option.value} value={option.value}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div 
                    style={{ 
                      width: 10, 
                      height: 10, 
                      borderRadius: '50%', 
                      background: option.color 
                    }} 
                  />
                  <span>{option.label}</span>
                </div>
              </Checkbox>
            ))}
          </Space>
        </Checkbox.Group>
      </div>

      {/* 容量范围 */}
      <div>
        <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>
          容量范围: {filters.capacity[0]} - {filters.capacity[1]} 人
        </div>
        <Slider
          range
          min={0}
          max={50}
          value={filters.capacity}
          onChange={(values) => onChange({ capacity: values })}
          marks={{
            0: '0',
            15: '15',
            30: '30',
            50: '50',
          }}
        />
      </div>

      {/* 设备要求 */}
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
      {(filters.status.length > 0 || 
        filters.equipment.length > 0 || 
        filters.capacity[0] !== 0 ||
        filters.capacity[1] !== 50 ||
        filters.search) && (
        <div style={{ textAlign: 'center', paddingTop: 8 }}>
          <a
            onClick={() => {
              onChange({
                status: [],
                capacity: [0, 50],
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
