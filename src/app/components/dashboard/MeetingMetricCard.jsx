import React, { useState } from 'react';
import { Card, Skeleton, Empty, Tooltip } from 'antd';
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  QuestionCircleOutlined,
  SyncOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { motion } from 'motion/react';
import './MeetingMetricCard.css';

/**
 * 会议指标卡片组件
 * 
 * 功能：
 * - 展示会议相关指标（今日会议数、参会时长、占用率等）
 * - 支持多种数据状态（加载中、为空、异常）
 * - 趋势指示（上升/下降）
 * - 智能数值格式化
 * - 点击切换单位
 * 
 * 使用示例：
 * <MeetingMetricCard
 *   title="今日会议总数"
 *   value={128}
 *   unit="场"
 *   trend={{ value: 12.5, direction: 'up' }}
 *   description="较昨日"
 * />
 */
export const MeetingMetricCard = ({
  title,           // 指标标题
  value,           // 指标值
  unit = '',       // 单位
  trend,           // 趋势 { value, direction: 'up'|'down' }
  description,     // 描述文本
  icon,            // 图标
  color = '#1890ff', // 主题色
  loading = false, // 加载状态
  error = null,    // 错误信息
  empty = false,   // 是否为空
  tooltip,         // 提示信息
  onClick,         // 点击回调
  miniChart,       // 迷你图表组件
  footer,          // 底部内容
  className = '',
  style = {},
}) => {
  const [valueFormat, setValueFormat] = useState('default'); // default, compact, full
  
  // 智能格式化数值
  const formatValue = (val) => {
    if (val === null || val === undefined) return '--';
    
    const num = Number(val);
    if (isNaN(num)) return val;
    
    if (valueFormat === 'full') {
      return num.toLocaleString('zh-CN');
    }
    
    if (valueFormat === 'compact') {
      if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
      }
      if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
      }
    }
    
    // 默认格式：小数保留1位
    if (num % 1 !== 0) {
      return num.toFixed(1);
    }
    
    return num.toLocaleString('zh-CN');
  };
  
  // 切换格式
  const toggleFormat = () => {
    const formats = ['default', 'compact', 'full'];
    const currentIndex = formats.indexOf(valueFormat);
    const nextIndex = (currentIndex + 1) % formats.length;
    setValueFormat(formats[nextIndex]);
  };
  
  // 渲染趋势指示器
  const renderTrend = () => {
    if (!trend) return null;
    
    const isUp = trend.direction === 'up';
    const trendColor = isUp ? '#52c41a' : '#ff4d4f';
    const TrendIcon = isUp ? ArrowUpOutlined : ArrowDownOutlined;
    
    return (
      <div className="metric-trend" style={{ color: trendColor }}>
        <TrendIcon style={{ fontSize: 12 }} />
        <span className="trend-value">{Math.abs(trend.value)}%</span>
      </div>
    );
  };
  
  // 渲染卡片内容
  const renderContent = () => {
    // 加载状态
    if (loading) {
      return (
        <div className="metric-loading">
          <Skeleton active paragraph={{ rows: 2 }} />
        </div>
      );
    }
    
    // 错误状态
    if (error) {
      return (
        <div className="metric-error">
          <WarningOutlined style={{ fontSize: 32, color: '#ff4d4f' }} />
          <div className="error-message">{error}</div>
          <button className="retry-button" onClick={() => window.location.reload()}>
            <SyncOutlined /> 重试
          </button>
        </div>
      );
    }
    
    // 空状态
    if (empty || value === null || value === undefined) {
      return (
        <div className="metric-empty">
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="暂无数据"
          />
        </div>
      );
    }
    
    // 正常状态
    return (
      <div className="metric-content">
        <div className="metric-header">
          <div className="metric-title-row">
            <span className="metric-title">{title}</span>
            {tooltip && (
              <Tooltip title={tooltip}>
                <QuestionCircleOutlined className="metric-tooltip-icon" />
              </Tooltip>
            )}
          </div>
          {icon && <div className="metric-icon" style={{ color }}>{icon}</div>}
        </div>
        
        <div className="metric-value-row">
          <div
            className="metric-value-wrapper"
            onClick={toggleFormat}
            title="点击切换格式"
          >
            <span className="metric-value" style={{ color }}>
              {formatValue(value)}
            </span>
            {unit && <span className="metric-unit">{unit}</span>}
          </div>
          {renderTrend()}
        </div>
        
        {description && (
          <div className="metric-description">{description}</div>
        )}
        
        {miniChart && (
          <div className="metric-mini-chart">
            {miniChart}
          </div>
        )}
      </div>
    );
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: onClick ? 1.02 : 1 }}
    >
      <Card
        className={`meeting-metric-card ${className} ${onClick ? 'clickable' : ''}`}
        style={{
          ...style,
          borderLeft: `4px solid ${color}`,
        }}
        onClick={onClick}
        hoverable={!!onClick}
      >
        {renderContent()}
        
        {footer && (
          <div className="metric-footer">
            {footer}
          </div>
        )}
      </Card>
    </motion.div>
  );
};

/**
 * 预设指标卡片
 */

// 今日会议总数
export const TodayMeetingsCard = ({ value, trend, loading, onClick }) => {
  return (
    <MeetingMetricCard
      title="今日会议总数"
      value={value}
      unit="场"
      trend={trend}
      description="较昨日"
      color="#1890ff"
      loading={loading}
      onClick={onClick}
      tooltip="统计今日0:00至当前时间的所有会议"
    />
  );
};

// 平均参会时长
export const AvgMeetingDurationCard = ({ value, trend, loading, onClick }) => {
  return (
    <MeetingMetricCard
      title="平均参会时长"
      value={value}
      unit="分钟"
      trend={trend}
      description="较上周"
      color="#52c41a"
      loading={loading}
      onClick={onClick}
      tooltip="统计所有会议的平均时长"
    />
  );
};

// 会议室占用率
export const RoomUtilizationCard = ({ value, trend, loading, onClick }) => {
  return (
    <MeetingMetricCard
      title="会议室占用率"
      value={value}
      unit="%"
      trend={trend}
      description="当前占用率"
      color="#faad14"
      loading={loading}
      onClick={onClick}
      tooltip="当前时段所有会议室的占用比例"
    />
  );
};

// 参会总人次
export const TotalParticipantsCard = ({ value, trend, loading, onClick }) => {
  return (
    <MeetingMetricCard
      title="参会总人次"
      value={value}
      unit="人次"
      trend={trend}
      description="本月累计"
      color="#722ed1"
      loading={loading}
      onClick={onClick}
      tooltip="统计本月所有会议的参会人次总和"
    />
  );
};

// 待审批预订
export const PendingApprovalsCard = ({ value, loading, onClick }) => {
  return (
    <MeetingMetricCard
      title="待审批预订"
      value={value}
      unit="个"
      description="需要您审批"
      color="#ff4d4f"
      loading={loading}
      onClick={onClick}
      tooltip="当前待您审批的会议预订数量"
    />
  );
};

// 平均会议人数
export const AvgParticipantsCard = ({ value, trend, loading, onClick }) => {
  return (
    <MeetingMetricCard
      title="平均会议人数"
      value={value}
      unit="人"
      trend={trend}
      description="较上月"
      color="#13c2c2"
      loading={loading}
      onClick={onClick}
      tooltip="统计所有会议的平均参会人数"
    />
  );
};
