import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import { Line } from 'recharts';
import { LineChart, ResponsiveContainer } from 'recharts';

/**
 * KPI 指标卡片组件
 * 显示关键指标数值、变化趋势和迷你图表
 */
export const KPICard = ({
  title,
  value,
  unit,
  change,
  trend,
  icon,
  color = '#1890ff',
  sparklineData = [],
}) => {
  const [displayValue, setDisplayValue] = useState(0);

  // 数字滚动动画
  useEffect(() => {
    let start = 0;
    const duration = 1500; // 1.5秒
    const increment = value / (duration / 16); // 每帧增加的值
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= value) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [value]);

  // 转换 sparkline 数据格式
  const chartData = sparklineData.map((val, index) => ({ value: val, index }));

  const isPositive = change >= 0;
  const trendColor = trend === 'up' ? '#52c41a' : '#ff4d4f';

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300 }}
      style={{
        background: 'rgba(30, 41, 59, 0.6)',
        backdropFilter: 'blur(10px)',
        borderRadius: '16px',
        padding: '24px',
        height: '100%',
        border: '1px solid rgba(148, 163, 184, 0.1)',
        position: 'relative',
        overflow: 'hidden',
        cursor: 'pointer',
      }}
    >
      {/* 背景渐变效果 */}
      <div style={{
        position: 'absolute',
        top: 0,
        right: 0,
        width: '100px',
        height: '100px',
        background: `radial-gradient(circle, ${color}20 0%, transparent 70%)`,
        pointerEvents: 'none',
      }} />

      {/* 图标 */}
      <div style={{
        position: 'absolute',
        top: '20px',
        right: '20px',
        fontSize: '32px',
        color: `${color}40`,
      }}>
        {icon}
      </div>

      {/* 标题 */}
      <div style={{
        fontSize: '14px',
        color: '#94a3b8',
        marginBottom: '12px',
        fontWeight: 500,
      }}>
        {title}
      </div>

      {/* 数值 */}
      <div style={{
        display: 'flex',
        alignItems: 'baseline',
        gap: '8px',
        marginBottom: '8px',
      }}>
        <motion.span
          key={displayValue}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            fontSize: '36px',
            fontWeight: 700,
            color: '#fff',
            fontFamily: 'monospace',
          }}
        >
          {displayValue.toLocaleString()}
        </motion.span>
        <span style={{
          fontSize: '16px',
          color: '#94a3b8',
          fontWeight: 500,
        }}>
          {unit}
        </span>
      </div>

      {/* 变化趋势 */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        marginBottom: '16px',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          padding: '4px 8px',
          borderRadius: '6px',
          background: trend === 'up' ? 'rgba(82, 196, 26, 0.1)' : 'rgba(255, 77, 79, 0.1)',
          fontSize: '12px',
          color: trendColor,
          fontWeight: 600,
        }}>
          {trend === 'up' ? (
            <ArrowUpOutlined style={{ fontSize: '12px' }} />
          ) : (
            <ArrowDownOutlined style={{ fontSize: '12px' }} />
          )}
          {Math.abs(change)}%
        </div>
        <span style={{
          fontSize: '12px',
          color: '#64748b',
        }}>
          较昨日
        </span>
      </div>

      {/* 迷你趋势图 */}
      {chartData.length > 0 && (
        <div style={{ height: '40px', marginTop: 'auto' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <Line
                type="monotone"
                dataKey="value"
                stroke={color}
                strokeWidth={2}
                dot={false}
                isAnimationActive={true}
                animationDuration={1000}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.div>
  );
};
