import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

/**
 * 会议时长分布趋势图
 * 展示不同时间段的平均会议时长或总时长
 */
export const MeetingDurationTrendChart = () => {
  // 模拟一周的数据
  const data = [
    { day: '周一', avgDuration: 1.2, totalDuration: 45, meetings: 38 },
    { day: '周二', avgDuration: 1.5, totalDuration: 52, meetings: 35 },
    { day: '周三', avgDuration: 1.3, totalDuration: 48, meetings: 37 },
    { day: '周四', avgDuration: 1.8, totalDuration: 58, meetings: 32 },
    { day: '周五', avgDuration: 1.4, totalDuration: 50, meetings: 36 },
    { day: '周六', avgDuration: 0.8, totalDuration: 12, meetings: 15 },
    { day: '周日', avgDuration: 0.5, totalDuration: 8, meetings: 16 },
  ];

  // 自定义 Tooltip
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div style={{
          background: 'rgba(15, 23, 42, 0.95)',
          padding: '12px',
          borderRadius: '8px',
          border: '1px solid rgba(148, 163, 184, 0.2)',
        }}>
          <div style={{ fontSize: '14px', fontWeight: 600, color: '#fff', marginBottom: '8px' }}>
            {data.day}
          </div>
          <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>
            平均时长: <span style={{ color: '#60a5fa', fontWeight: 600 }}>{data.avgDuration}</span> 小时
          </div>
          <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>
            总时长: <span style={{ color: '#34d399', fontWeight: 600 }}>{data.totalDuration}</span> 小时
          </div>
          <div style={{ fontSize: '12px', color: '#94a3b8' }}>
            会议数: <span style={{ color: '#fbbf24', fontWeight: 600 }}>{data.meetings}</span> 场
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="colorAvg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.8}/>
            <stop offset="95%" stopColor="#60a5fa" stopOpacity={0.1}/>
          </linearGradient>
          <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#34d399" stopOpacity={0.8}/>
            <stop offset="95%" stopColor="#34d399" stopOpacity={0.1}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
        <XAxis 
          dataKey="day" 
          stroke="#94a3b8"
          tick={{ fill: '#94a3b8', fontSize: 12 }}
        />
        <YAxis 
          stroke="#94a3b8"
          tick={{ fill: '#94a3b8', fontSize: 12 }}
        />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="avgDuration"
          stroke="#60a5fa"
          strokeWidth={2}
          fillOpacity={1}
          fill="url(#colorAvg)"
          animationDuration={1000}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};
