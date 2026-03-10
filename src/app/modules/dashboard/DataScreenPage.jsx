import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router';
import {
  ClockCircleOutlined,
  HomeOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  FireOutlined,
  ArrowLeftOutlined,
  UserOutlined,
  DollarCircleOutlined,
} from '@ant-design/icons';
import { KPICard } from './components/KPICard';
import { RoomUtilizationChart } from './components/RoomUtilizationChart';
import { MeetingDurationTrendChart } from './components/MeetingDurationTrendChart';
import { DepartmentMeetingStatsChart } from './components/DepartmentMeetingStatsChart';
import { TopRoomsRanking } from './components/TopRoomsRanking';
import { MetricChartCard } from './components/MetricChartCard';

/**
 * 数据大屏页面
 * 1920x1080 分辨率，网格化布局
 * 用于实时展示会议室数据和统计分析
 */
export const DataScreenPage = () => {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedRoom, setSelectedRoom] = useState(null);

  // 更新时间
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // 模拟 KPI 数据（6个核心指标）
  const kpiData = [
    {
      id: 1,
      title: '今日总会议时长',
      value: 328,
      unit: '小时',
      change: 12.5,
      trend: 'up',
      icon: <ClockCircleOutlined />,
      color: '#1890ff',
      sparklineData: [45, 52, 48, 55, 58, 65, 62, 68],
    },
    {
      id: 2,
      title: '会议室平均占用率',
      value: 85,
      unit: '%',
      change: -3.2,
      trend: 'down',
      icon: <HomeOutlined />,
      color: '#52c41a',
      sparklineData: [88, 86, 89, 87, 85, 83, 85, 85],
    },
    {
      id: 3,
      title: '会议准时开始率',
      value: 92,
      unit: '%',
      change: 5.8,
      trend: 'up',
      icon: <CheckCircleOutlined />,
      color: '#faad14',
      sparklineData: [85, 87, 88, 90, 89, 91, 92, 92],
    },
    {
      id: 4,
      title: '今日参会总人次',
      value: 1256,
      unit: '人次',
      change: 18.3,
      trend: 'up',
      icon: <TeamOutlined />,
      color: '#13c2c2',
      sparklineData: [980, 1050, 1100, 1150, 1180, 1200, 1230, 1256],
    },
    {
      id: 5,
      title: '人均参会时长',
      value: 0.26,
      unit: '小时/人',
      change: 3.5,
      trend: 'up',
      icon: <UserOutlined />,
      color: '#722ed1',
      sparklineData: [0.22, 0.24, 0.25, 0.26, 0.26, 0.27, 0.26, 0.26],
    },
    {
      id: 6,
      title: '闲置资源成本',
      value: 1280,
      unit: '元',
      change: -8.2,
      trend: 'down',
      icon: <DollarCircleOutlined />,
      color: '#eb2f96',
      sparklineData: [1500, 1450, 1400, 1350, 1320, 1300, 1290, 1280],
    },
  ];

  return (
    <div className="data-screen-page" style={{
      width: '100vw',
      height: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      overflow: 'hidden',
      padding: '16px', // 减小 padding
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* 顶部标题栏 */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px', // 减小间距
          padding: '0 10px',
          flexShrink: 0, // 防止压缩
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '4px',
            height: '32px',
            background: 'linear-gradient(180deg, #1890ff 0%, #13c2c2 100%)',
            borderRadius: '2px',
          }} />
          <h1 style={{
            fontSize: '32px',
            fontWeight: 700,
            margin: 0,
            background: 'linear-gradient(90deg, #fff 0%, #94a3b8 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '2px',
          }}>
            会议室数据看板
          </h1>
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '24px',
        }}>
          {/* 返回按钮 */}
          <motion.button
            whileHover={{ scale: 1.05, x: -4 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/dashboard')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 20px',
              background: 'rgba(30, 41, 59, 0.6)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(148, 163, 184, 0.3)',
              borderRadius: '8px',
              color: '#94a3b8',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <ArrowLeftOutlined style={{ fontSize: '14px' }} />
            返回仪表盘
          </motion.button>
          
          {/* 时间显示 */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: '4px',
          }}>
            <div style={{
              fontSize: '24px',
              fontWeight: 600,
              color: '#fff',
              fontFamily: 'monospace',
            }}>
              {currentTime.toLocaleTimeString('zh-CN')}
            </div>
            <div style={{
              fontSize: '14px',
              color: '#94a3b8',
            }}>
              {currentTime.toLocaleDateString('zh-CN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                weekday: 'long'
              })}
            </div>
          </div>
        </div>
      </motion.div>

      {/* 网格布局容器 */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(12, 1fr)',
        gridTemplateRows: 'minmax(120px, auto) minmax(120px, auto) minmax(140px, auto) 1fr', // 明确指定每行的最小高度
        gap: '16px', // 减小gap
        flex: 1, // 使用flex填充剩余空间
        minHeight: 0, // 允许缩小
      }}>
        {/* 第一行：前3个 KPI 指标卡片 (各占 4 列) */}
        {kpiData.slice(0, 3).map((kpi, index) => (
          <motion.div
            key={kpi.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            style={{ gridColumn: `span 4` }}
          >
            <KPICard {...kpi} />
          </motion.div>
        ))}

        {/* 第二行：后3个 KPI 指标卡片 (各占 4 列) */}
        {kpiData.slice(3, 6).map((kpi, index) => (
          <motion.div
            key={kpi.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: (index + 3) * 0.1 }}
            style={{ gridColumn: `span 4` }}
          >
            <KPICard {...kpi} />
          </motion.div>
        ))}

        {/* 第三行：组合图表卡片 */}
        {/* 会议室占用趋势 (6列) */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          style={{ gridColumn: 'span 6' }}
        >
          <MetricChartCard
            title="会议室占用趋势"
            metric="75%"
            metricLabel="当前占用率"
            change={8.2}
            trend="up"
          />
        </motion.div>

        {/* 预订转化率 (3列) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          style={{ gridColumn: 'span 3' }}
        >
          <MetricChartCard
            title="预订转化率"
            metric="88%"
            metricLabel="实际使用率"
            change={-2.1}
            trend="down"
            compact
          />
        </motion.div>

        {/* 平均会议时长 (3列) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          style={{ gridColumn: 'span 3' }}
        >
          <MetricChartCard
            title="平均会议时长"
            metric="1.5"
            metricLabel="小时/场"
            change={5.3}
            trend="up"
            compact
          />
        </motion.div>

        {/* 第四行：主要图表区域 */}
        {/* 左侧：会议室利用率热力图 (7列) */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.8 }}
          style={{ gridColumn: 'span 7', gridRow: 'span 1' }}
        >
          <div style={{
            background: 'rgba(30, 41, 59, 0.6)',
            backdropFilter: 'blur(10px)',
            borderRadius: '16px',
            padding: '24px',
            border: '1px solid rgba(148, 163, 184, 0.1)',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px',
            }}>
              <h3 style={{
                fontSize: '18px',
                fontWeight: 600,
                color: '#fff',
                margin: 0,
              }}>
                会议室利用率热力图
              </h3>
              <div style={{
                display: 'flex',
                gap: '12px',
                fontSize: '12px',
                color: '#94a3b8',
              }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '12px', height: '12px', background: 'rgba(34, 197, 94, 0.6)', borderRadius: '2px' }}></span>
                  低占用
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '12px', height: '12px', background: 'rgba(234, 179, 8, 0.7)', borderRadius: '2px' }}></span>
                  中占用
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '12px', height: '12px', background: 'rgba(239, 68, 68, 0.85)', borderRadius: '2px' }}></span>
                  高占用
                </span>
              </div>
            </div>
            <div style={{ flex: 1, minHeight: 0 }}>
              <RoomUtilizationChart onRoomClick={setSelectedRoom} />
            </div>
          </div>
        </motion.div>

        {/* 右侧上：热门会议室排行 (5列) */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.9 }}
          style={{ gridColumn: 'span 5' }}
        >
          <div style={{
            background: 'rgba(30, 41, 59, 0.6)',
            backdropFilter: 'blur(10px)',
            borderRadius: '16px',
            padding: '24px',
            border: '1px solid rgba(148, 163, 184, 0.1)',
            height: '100%',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '20px',
            }}>
              <FireOutlined style={{ fontSize: '20px', color: '#ff4d4f' }} />
              <h3 style={{
                fontSize: '18px',
                fontWeight: 600,
                color: '#fff',
                margin: 0,
              }}>
                热门会议室 TOP 5
              </h3>
            </div>
            <TopRoomsRanking selectedRoom={selectedRoom} onRoomSelect={setSelectedRoom} />
          </div>
        </motion.div>
      </div>

      {/* 全局通知 Toast - 会议即将开始示例 */}
      <motion.div
        initial={{ opacity: 0, y: -100 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 2 }}
        style={{
          position: 'fixed',
          top: '100px',
          right: '40px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: '12px',
          padding: '16px 20px',
          color: '#fff',
          boxShadow: '0 8px 32px rgba(102, 126, 234, 0.4)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          minWidth: '320px',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        }}
      >
        <div style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: '#fff',
          animation: 'pulse 2s infinite',
        }} />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: '14px' }}>会议即将开始</div>
          <div style={{ fontSize: '12px', opacity: 0.9, marginTop: '4px' }}>
            301会议室 · 项目评审会 · 14:00-15:00
          </div>
        </div>
        <ClockCircleOutlined style={{ fontSize: '20px' }} />
      </motion.div>

      {/* CSS 动画 */}
      <style>
        {`
          @keyframes pulse {
            0%, 100% {
              opacity: 1;
              transform: scale(1);
            }
            50% {
              opacity: 0.5;
              transform: scale(1.5);
            }
          }
        `}
      </style>
    </div>
  );
};