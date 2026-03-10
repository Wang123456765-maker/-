import React, { useState } from 'react';
import { Space, Button, DatePicker, Select, Radio, Popover, Card, InputNumber } from 'antd';
import {
  CalendarOutlined,
  ClockCircleOutlined,
  SwapRightOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import './TimeRangeSelector.css';

const { RangePicker } = DatePicker;

/**
 * 高级时间范围选择器
 * 
 * 功能：
 * - 快捷选择（今天/本周/本月/上月等）
 * - 相对时间范围（过去N天/周/月）
 * - 同期对比（去年同期/上月同期）
 * - 自定义日期范围
 * 
 * 使用示例：
 * <TimeRangeSelector
 *   value={timeRange}
 *   onChange={handleChange}
 *   showQuickSelect={true}
 *   showRelativeRange={true}
 *   showComparison={true}
 * />
 */
export const TimeRangeSelector = ({
  value,
  onChange,
  showQuickSelect = true,
  showRelativeRange = true,
  showComparison = true,
  className = '',
}) => {
  const [mode, setMode] = useState('quick'); // quick, relative, custom, comparison
  const [relativeUnit, setRelativeUnit] = useState('day');
  const [relativeValue, setRelativeValue] = useState(7);
  const [comparisonType, setComparisonType] = useState('lastYear');
  
  // 快捷时间选项
  const quickOptions = [
    {
      label: '今天',
      value: 'today',
      getRange: () => [dayjs().startOf('day'), dayjs().endOf('day')],
    },
    {
      label: '昨天',
      value: 'yesterday',
      getRange: () => [
        dayjs().subtract(1, 'day').startOf('day'),
        dayjs().subtract(1, 'day').endOf('day'),
      ],
    },
    {
      label: '本周',
      value: 'thisWeek',
      getRange: () => [dayjs().startOf('week'), dayjs().endOf('week')],
    },
    {
      label: '上周',
      value: 'lastWeek',
      getRange: () => [
        dayjs().subtract(1, 'week').startOf('week'),
        dayjs().subtract(1, 'week').endOf('week'),
      ],
    },
    {
      label: '本月',
      value: 'thisMonth',
      getRange: () => [dayjs().startOf('month'), dayjs().endOf('month')],
    },
    {
      label: '上月',
      value: 'lastMonth',
      getRange: () => [
        dayjs().subtract(1, 'month').startOf('month'),
        dayjs().subtract(1, 'month').endOf('month'),
      ],
    },
    {
      label: '本季度',
      value: 'thisQuarter',
      getRange: () => [dayjs().startOf('quarter'), dayjs().endOf('quarter')],
    },
    {
      label: '本年',
      value: 'thisYear',
      getRange: () => [dayjs().startOf('year'), dayjs().endOf('year')],
    },
  ];
  
  // 相对时间单位选项
  const relativeUnits = [
    { label: '天', value: 'day' },
    { label: '周', value: 'week' },
    { label: '月', value: 'month' },
    { label: '季度', value: 'quarter' },
  ];
  
  // 同期对比选项
  const comparisonOptions = [
    { label: '去年同期', value: 'lastYear' },
    { label: '上季度同期', value: 'lastQuarter' },
    { label: '上月同期', value: 'lastMonth' },
    { label: '上周同期', value: 'lastWeek' },
  ];
  
  // 处理快捷选择
  const handleQuickSelect = (option) => {
    const range = option.getRange();
    onChange?.(range, { type: 'quick', value: option.value });
  };
  
  // 处理相对时间选择
  const handleRelativeSelect = () => {
    const end = dayjs();
    const start = dayjs().subtract(relativeValue, relativeUnit);
    onChange?.([start, end], {
      type: 'relative',
      value: relativeValue,
      unit: relativeUnit,
    });
  };
  
  // 处理同期对比
  const handleComparisonSelect = () => {
    let range;
    const now = dayjs();
    
    switch (comparisonType) {
      case 'lastYear':
        range = [
          now.subtract(1, 'year').startOf('month'),
          now.subtract(1, 'year').endOf('month'),
        ];
        break;
      case 'lastQuarter':
        range = [
          now.subtract(1, 'quarter').startOf('quarter'),
          now.subtract(1, 'quarter').endOf('quarter'),
        ];
        break;
      case 'lastMonth':
        range = [
          now.subtract(1, 'month').startOf('month'),
          now.subtract(1, 'month').endOf('month'),
        ];
        break;
      case 'lastWeek':
        range = [
          now.subtract(1, 'week').startOf('week'),
          now.subtract(1, 'week').endOf('week'),
        ];
        break;
      default:
        range = [now.startOf('month'), now.endOf('month')];
    }
    
    onChange?.(range, {
      type: 'comparison',
      value: comparisonType,
    });
  };
  
  // 处理自定义日期选择
  const handleCustomChange = (dates) => {
    onChange?.(dates, { type: 'custom' });
  };
  
  // 渲染快捷选择面板
  const renderQuickPanel = () => (
    <div className="time-quick-panel">
      <div className="quick-options-grid">
        {quickOptions.map(option => (
          <Button
            key={option.value}
            size="small"
            onClick={() => handleQuickSelect(option)}
            className="quick-option-btn"
          >
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  );
  
  // 渲染相对时间面板
  const renderRelativePanel = () => (
    <div className="time-relative-panel">
      <Space orientation="vertical" style={{ width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>过去</span>
          <InputNumber
            min={1}
            max={365}
            value={relativeValue}
            onChange={setRelativeValue}
            style={{ width: 80 }}
          />
          <Select
            value={relativeUnit}
            onChange={setRelativeUnit}
            options={relativeUnits}
            style={{ width: 80 }}
          />
        </div>
        <Button
          type="primary"
          block
          onClick={handleRelativeSelect}
          icon={<ClockCircleOutlined />}
        >
          应用
        </Button>
      </Space>
    </div>
  );
  
  // 渲染同期对比面板
  const renderComparisonPanel = () => (
    <div className="time-comparison-panel">
      <Space orientation="vertical" style={{ width: '100%' }}>
        <Radio.Group
          value={comparisonType}
          onChange={e => setComparisonType(e.target.value)}
          style={{ width: '100%' }}
        >
          <Space orientation="vertical" style={{ width: '100%' }}>
            {comparisonOptions.map(option => (
              <Radio key={option.value} value={option.value}>
                {option.label}
              </Radio>
            ))}
          </Space>
        </Radio.Group>
        <Button
          type="primary"
          block
          onClick={handleComparisonSelect}
          icon={<SwapRightOutlined />}
        >
          对比
        </Button>
      </Space>
    </div>
  );
  
  // 渲染高级选择器弹出内容
  const renderAdvancedContent = () => (
    <Card
      className="time-range-advanced-card"
      style={{ width: 320 }}
      bodyStyle={{ padding: 16 }}
    >
      <Space orientation="vertical" style={{ width: '100%' }} size="middle">
        {/* 模式切换 */}
        <Radio.Group
          value={mode}
          onChange={e => setMode(e.target.value)}
          buttonStyle="solid"
          style={{ width: '100%' }}
        >
          {showQuickSelect && (
            <Radio.Button value="quick" style={{ width: '33.33%', textAlign: 'center' }}>
              快捷
            </Radio.Button>
          )}
          {showRelativeRange && (
            <Radio.Button value="relative" style={{ width: '33.33%', textAlign: 'center' }}>
              相对
            </Radio.Button>
          )}
          {showComparison && (
            <Radio.Button value="comparison" style={{ width: '33.33%', textAlign: 'center' }}>
              对比
            </Radio.Button>
          )}
        </Radio.Group>
        
        {/* 内容面板 */}
        {mode === 'quick' && renderQuickPanel()}
        {mode === 'relative' && renderRelativePanel()}
        {mode === 'comparison' && renderComparisonPanel()}
      </Space>
    </Card>
  );
  
  return (
    <div className={`time-range-selector ${className}`}>
      <Space>
        {/* 主日期选择器 */}
        <RangePicker
          value={value}
          onChange={handleCustomChange}
          showTime
          format="YYYY-MM-DD HH:mm"
        />
        
        {/* 高级选项按钮 */}
        <Popover
          content={renderAdvancedContent()}
          trigger="click"
          placement="bottomRight"
        >
          <Button icon={<CalendarOutlined />}>
            高级
          </Button>
        </Popover>
      </Space>
    </div>
  );
};

/**
 * 紧凑版时间范围选择器（只显示快捷选项）
 */
export const CompactTimeRangeSelector = ({ onChange }) => {
  const quickOptions = [
    { label: '今天', value: 'today' },
    { label: '本周', value: 'thisWeek' },
    { label: '本月', value: 'thisMonth' },
    { label: '本年', value: 'thisYear' },
  ];
  
  const handleSelect = (value) => {
    const option = quickOptions.find(o => o.value === value);
    if (option) {
      // 这里应该调用相应的getRange函数，简化处理
      const ranges = {
        today: [dayjs().startOf('day'), dayjs().endOf('day')],
        thisWeek: [dayjs().startOf('week'), dayjs().endOf('week')],
        thisMonth: [dayjs().startOf('month'), dayjs().endOf('month')],
        thisYear: [dayjs().startOf('year'), dayjs().endOf('year')],
      };
      onChange?.(ranges[value]);
    }
  };
  
  return (
    <Select
      style={{ width: 120 }}
      placeholder="时间范围"
      options={quickOptions}
      onChange={handleSelect}
    />
  );
};