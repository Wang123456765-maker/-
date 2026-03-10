import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

/**
 * 部门会议统计图表
 * 使用饼图展示各部门会议次数占比
 */
export const DepartmentMeetingStatsChart = () => {
  // 部门会议数据
  const data = [
    { name: '技术部', value: 45, color: '#3b82f6' },
    { name: '市场部', value: 32, color: '#10b981' },
    { name: '产品部', value: 28, color: '#f59e0b' },
    { name: '运营部', value: 22, color: '#8b5cf6' },
    { name: '人力资源部', value: 18, color: '#ec4899' },
    { name: '财务部', value: 15, color: '#06b6d4' },
  ];

  const total = data.reduce((sum, item) => sum + item.value, 0);

  // 自定义标签
  const renderCustomLabel = ({
    cx, cy, midAngle, innerRadius, outerRadius, percent
  }) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        style={{ fontSize: '12px', fontWeight: 600 }}
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  // 自定义 Tooltip
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div style={{
          background: 'rgba(15, 23, 42, 0.95)',
          padding: '12px',
          borderRadius: '8px',
          border: '1px solid rgba(148, 163, 184, 0.2)',
        }}>
          <div style={{ fontSize: '14px', fontWeight: 600, color: '#fff', marginBottom: '4px' }}>
            {data.name}
          </div>
          <div style={{ fontSize: '12px', color: '#94a3b8' }}>
            会议次数: <span style={{ color: data.payload.color, fontWeight: 600 }}>{data.value}</span> 场
          </div>
          <div style={{ fontSize: '12px', color: '#94a3b8' }}>
            占比: <span style={{ color: '#fff', fontWeight: 600 }}>{((data.value / total) * 100).toFixed(1)}%</span>
          </div>
        </div>
      );
    }
    return null;
  };

  // 自定义图例
  const renderLegend = (props) => {
    const { payload } = props;
    return (
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '8px',
        marginTop: '16px',
      }}>
        {payload.map((entry, index) => (
          <div
            key={`legend-${index}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '12px',
              color: '#e2e8f0',
            }}
          >
            <div style={{
              width: '12px',
              height: '12px',
              borderRadius: '2px',
              background: entry.color,
            }} />
            <span>{entry.value}</span>
            <span style={{ color: '#64748b', marginLeft: 'auto' }}>
              {data.find(d => d.name === entry.value)?.value}场
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="45%"
          labelLine={false}
          label={renderCustomLabel}
          outerRadius={80}
          fill="#8884d8"
          dataKey="value"
          animationDuration={1000}
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend content={renderLegend} />
      </PieChart>
    </ResponsiveContainer>
  );
};
