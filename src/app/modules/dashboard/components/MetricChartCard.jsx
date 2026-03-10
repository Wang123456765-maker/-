import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpOutlined, ArrowDownOutlined, ExpandOutlined } from '@ant-design/icons';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

/**
 * 指标-图表复合卡片
 * 上半部分显示核心指标，下半部分显示迷你趋势图
 * 支持展开查看大图
 */
export const MetricChartCard = ({
  title,
  metric,
  metricLabel,
  change,
  trend,
  compact = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // 模拟趋势数据
  const trendData = [
    { time: '00:00', value: 65 },
    { time: '04:00', value: 45 },
    { time: '08:00', value: 70 },
    { time: '12:00', value: 85 },
    { time: '16:00', value: 75 },
    { time: '20:00', value: 60 },
    { time: '24:00', value: 50 },
  ];

  const isPositive = change >= 0;
  const changeColor = trend === 'up' ? '#22c55e' : '#ef4444';

  // 自定义 Tooltip
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: 'rgba(15, 23, 42, 0.95)',
          padding: '8px 12px',
          borderRadius: '6px',
          border: '1px solid rgba(148, 163, 184, 0.2)',
          fontSize: '12px',
          color: '#fff',
        }}>
          <div>{payload[0].payload.time}</div>
          <div style={{ color: '#60a5fa', fontWeight: 600 }}>
            {payload[0].value}%
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <>
      <motion.div
        whileHover={{ scale: 1.01 }}
        onClick={() => setIsExpanded(true)}
        style={{
          background: 'rgba(30, 41, 59, 0.6)',
          backdropFilter: 'blur(10px)',
          borderRadius: '16px',
          padding: compact ? '20px' : '24px',
          height: '100%',
          border: '1px solid rgba(148, 163, 184, 0.1)',
          cursor: 'pointer',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* 展开图标 */}
        <motion.div
          whileHover={{ scale: 1.2 }}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            width: '24px',
            height: '24px',
            borderRadius: '6px',
            background: 'rgba(148, 163, 184, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '12px',
            color: '#94a3b8',
          }}
        >
          <ExpandOutlined />
        </motion.div>

        {/* 标题 */}
        <div style={{
          fontSize: '14px',
          color: '#94a3b8',
          marginBottom: '12px',
          fontWeight: 500,
        }}>
          {title}
        </div>

        {/* 指标区域 */}
        <div style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: '12px',
          marginBottom: '8px',
        }}>
          <div style={{
            fontSize: compact ? '28px' : '36px',
            fontWeight: 700,
            color: '#fff',
            fontFamily: 'monospace',
          }}>
            {metric}
          </div>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
          }}>
            <span style={{
              fontSize: '12px',
              color: '#64748b',
            }}>
              {metricLabel}
            </span>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '2px 6px',
              borderRadius: '4px',
              background: trend === 'up' 
                ? 'rgba(34, 197, 94, 0.15)' 
                : 'rgba(239, 68, 68, 0.15)',
              fontSize: '11px',
              fontWeight: 600,
              color: changeColor,
            }}>
              {trend === 'up' ? (
                <ArrowUpOutlined style={{ fontSize: '10px' }} />
              ) : (
                <ArrowDownOutlined style={{ fontSize: '10px' }} />
              )}
              {Math.abs(change)}%
            </div>
          </div>
        </div>

        {/* 迷你趋势图 */}
        <div style={{ flex: 1, minHeight: compact ? '60px' : '80px', marginTop: '12px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#60a5fa" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="value"
                stroke="#60a5fa"
                strokeWidth={2}
                fill="url(#areaGradient)"
                dot={false}
                animationDuration={1000}
              />
              <Tooltip content={<CustomTooltip />} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* 展开后的大图弹窗 */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsExpanded(false)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.8)',
              backdropFilter: 'blur(10px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
              padding: '40px',
            }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: 'rgba(15, 23, 42, 0.95)',
                borderRadius: '24px',
                padding: '32px',
                maxWidth: '900px',
                width: '100%',
                maxHeight: '600px',
                border: '1px solid rgba(148, 163, 184, 0.2)',
              }}
            >
              {/* 标题 */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '24px',
              }}>
                <div>
                  <h2 style={{
                    fontSize: '24px',
                    fontWeight: 600,
                    color: '#fff',
                    margin: 0,
                    marginBottom: '8px',
                  }}>
                    {title}
                  </h2>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                  }}>
                    <span style={{
                      fontSize: '48px',
                      fontWeight: 700,
                      color: '#fff',
                      fontFamily: 'monospace',
                    }}>
                      {metric}
                    </span>
                    <div>
                      <div style={{ fontSize: '14px', color: '#94a3b8' }}>
                        {metricLabel}
                      </div>
                      <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '4px 8px',
                        borderRadius: '6px',
                        background: trend === 'up' 
                          ? 'rgba(34, 197, 94, 0.15)' 
                          : 'rgba(239, 68, 68, 0.15)',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: changeColor,
                        marginTop: '4px',
                      }}>
                        {trend === 'up' ? '↑' : '↓'} {Math.abs(change)}%
                      </div>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setIsExpanded(false)}
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '8px',
                    border: '1px solid rgba(148, 163, 184, 0.2)',
                    background: 'rgba(30, 41, 59, 0.5)',
                    color: '#94a3b8',
                    fontSize: '18px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  ✕
                </button>
              </div>

              {/* 大图表 */}
              <div style={{ height: '400px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="expandedGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.5}/>
                        <stop offset="95%" stopColor="#60a5fa" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis 
                      dataKey="time" 
                      stroke="#94a3b8"
                      tick={{ fill: '#94a3b8' }}
                    />
                    <YAxis 
                      stroke="#94a3b8"
                      tick={{ fill: '#94a3b8' }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#60a5fa"
                      strokeWidth={3}
                      fill="url(#expandedGradient)"
                      dot={{ fill: '#60a5fa', r: 4 }}
                      animationDuration={1000}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
