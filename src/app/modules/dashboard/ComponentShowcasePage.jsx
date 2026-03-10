import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { ArrowLeftOutlined, MobileOutlined, DesktopOutlined } from '@ant-design/icons';
import { RoomUtilizationChart } from './components/RoomUtilizationChart';
import { MeetingDurationTrendChart } from './components/MeetingDurationTrendChart';
import { DepartmentMeetingStatsChart } from './components/DepartmentMeetingStatsChart';
import { MetricChartCard } from './components/MetricChartCard';

/**
 * 组件展示页面
 * 用于独立展示各个图表组件
 */
export const ComponentShowcasePage = () => {
  const navigate = useNavigate();
  const [theme, setTheme] = useState('dark'); // 'dark' or 'light'
  const [viewMode, setViewMode] = useState('desktop'); // 'desktop' or 'mobile'

  const isDark = theme === 'dark';

  // 主题配置
  const themeConfig = {
    dark: {
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      cardBg: 'rgba(30, 41, 59, 0.6)',
      text: '#fff',
      textSecondary: '#94a3b8',
      border: 'rgba(148, 163, 184, 0.1)',
    },
    light: {
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
      cardBg: 'rgba(255, 255, 255, 0.8)',
      text: '#0f172a',
      textSecondary: '#64748b',
      border: 'rgba(148, 163, 184, 0.2)',
    }
  };

  const currentTheme = themeConfig[theme];

  const ComponentCard = ({ title, children, height = '400px' }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: currentTheme.cardBg,
        backdropFilter: 'blur(10px)',
        borderRadius: '16px',
        padding: '24px',
        border: `1px solid ${currentTheme.border}`,
        height,
      }}
    >
      <h3 style={{
        fontSize: '18px',
        fontWeight: 600,
        color: currentTheme.text,
        marginBottom: '20px',
      }}>
        {title}
      </h3>
      <div style={{ height: 'calc(100% - 50px)' }}>
        {children}
      </div>
    </motion.div>
  );

  return (
    <div style={{
      width: '100vw',
      minHeight: '100vh',
      background: currentTheme.background,
      padding: '20px',
      boxSizing: 'border-box',
      overflow: 'auto',
    }}>
      {/* 顶部导航栏 */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px',
        padding: '16px',
        background: currentTheme.cardBg,
        backdropFilter: 'blur(10px)',
        borderRadius: '12px',
        border: `1px solid ${currentTheme.border}`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/data-screen')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              background: isDark ? 'rgba(59, 130, 246, 0.2)' : 'rgba(59, 130, 246, 0.1)',
              border: `1px solid ${isDark ? 'rgba(59, 130, 246, 0.3)' : 'rgba(59, 130, 246, 0.2)'}`,
              borderRadius: '8px',
              color: '#3b82f6',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            <ArrowLeftOutlined />
            返回数据大屏
          </motion.button>
          <h1 style={{
            fontSize: '24px',
            fontWeight: 700,
            margin: 0,
            color: currentTheme.text,
          }}>
            组件展示库
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* 主题切换 */}
          <div style={{
            display: 'flex',
            gap: '8px',
            padding: '4px',
            background: isDark ? 'rgba(30, 41, 59, 0.5)' : 'rgba(226, 232, 240, 0.5)',
            borderRadius: '8px',
          }}>
            {['dark', 'light'].map((t) => (
              <motion.button
                key={t}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setTheme(t)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: 'none',
                  background: theme === t 
                    ? (isDark ? '#3b82f6' : '#1e40af')
                    : 'transparent',
                  color: theme === t ? '#fff' : currentTheme.textSecondary,
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {t === 'dark' ? '🌙 深色' : '☀️ 浅色'}
              </motion.button>
            ))}
          </div>

          {/* 视图模式切换 */}
          <div style={{
            display: 'flex',
            gap: '8px',
            padding: '4px',
            background: isDark ? 'rgba(30, 41, 59, 0.5)' : 'rgba(226, 232, 240, 0.5)',
            borderRadius: '8px',
          }}>
            {[
              { key: 'desktop', icon: <DesktopOutlined />, label: '桌面' },
              { key: 'mobile', icon: <MobileOutlined />, label: '移动' },
            ].map((mode) => (
              <motion.button
                key={mode.key}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setViewMode(mode.key)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: 'none',
                  background: viewMode === mode.key 
                    ? (isDark ? '#10b981' : '#059669')
                    : 'transparent',
                  color: viewMode === mode.key ? '#fff' : currentTheme.textSecondary,
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                {mode.icon}
                {mode.label}
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* 桌面视图 */}
      {viewMode === 'desktop' && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '20px',
        }}>
          {/* 会议室利用率热力图 */}
          <ComponentCard title="会议室利用率热力图" height="500px">
            <RoomUtilizationChart onRoomClick={(room) => console.log('Selected:', room)} />
          </ComponentCard>

          {/* 会议时长分布趋势图 */}
          <ComponentCard title="会议时长分布趋势图" height="500px">
            <MeetingDurationTrendChart />
          </ComponentCard>

          {/* 部门统计饼图 */}
          <ComponentCard title="部门会议统计（饼图）" height="450px">
            <DepartmentMeetingStatsChart />
          </ComponentCard>

          {/* 卡片-图表复合组件（折叠状态） */}
          <ComponentCard title="卡片-图表复合组件（折叠状态）" height="240px">
            <MetricChartCard
              title="会议室占用趋势"
              metric="75%"
              metricLabel="当前占用率"
              change={8.2}
              trend="up"
            />
          </ComponentCard>

          {/* 卡片-图表复合组件（展开状态说明） */}
          <div style={{
            gridColumn: 'span 2',
            background: currentTheme.cardBg,
            backdropFilter: 'blur(10px)',
            borderRadius: '16px',
            padding: '24px',
            border: `1px solid ${currentTheme.border}`,
          }}>
            <h3 style={{
              fontSize: '18px',
              fontWeight: 600,
              color: currentTheme.text,
              marginBottom: '12px',
            }}>
              卡片-图表复合组件（展开状态）
            </h3>
            <p style={{
              fontSize: '14px',
              color: currentTheme.textSecondary,
              marginBottom: '16px',
            }}>
              💡 点击上方任意卡片-图表组件即可查看展开状态（全屏弹窗展示大图）
            </p>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '16px',
            }}>
              <MetricChartCard
                title="预订转化率"
                metric="88%"
                metricLabel="实际使用率"
                change={-2.1}
                trend="down"
                compact
              />
              <MetricChartCard
                title="平均会议时长"
                metric="1.5"
                metricLabel="小时/场"
                change={5.3}
                trend="up"
                compact
              />
              <MetricChartCard
                title="准时开始率"
                metric="92%"
                metricLabel="准时率"
                change={3.8}
                trend="up"
                compact
              />
            </div>
          </div>
        </div>
      )}

      {/* 移动端视图 */}
      {viewMode === 'mobile' && (
        <div style={{
          maxWidth: '414px',
          margin: '0 auto',
          background: currentTheme.cardBg,
          borderRadius: '40px',
          padding: '16px',
          border: `8px solid ${isDark ? '#1e293b' : '#cbd5e1'}`,
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
        }}>
          {/* 手机刘海 */}
          <div style={{
            height: '24px',
            background: isDark ? '#0f172a' : '#f1f5f9',
            borderRadius: '0 0 20px 20px',
            marginBottom: '12px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}>
            <div style={{
              width: '120px',
              height: '4px',
              background: isDark ? '#334155' : '#cbd5e1',
              borderRadius: '2px',
            }} />
          </div>

          {/* 移动端内容 */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            height: '750px',
            overflow: 'auto',
            padding: '12px',
            background: isDark ? '#0f172a' : '#f8fafc',
            borderRadius: '24px',
          }}>
            <div style={{
              fontSize: '20px',
              fontWeight: 700,
              color: currentTheme.text,
              padding: '12px 0',
            }}>
              📊 会议数据看板
            </div>

            {/* 移动端卡片 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{
                background: currentTheme.cardBg,
                backdropFilter: 'blur(10px)',
                borderRadius: '12px',
                padding: '16px',
                border: `1px solid ${currentTheme.border}`,
              }}
            >
              <div style={{
                fontSize: '14px',
                color: currentTheme.textSecondary,
                marginBottom: '12px',
              }}>
                会议室占用趋势
              </div>
              <div style={{ height: '200px' }}>
                <MeetingDurationTrendChart />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              style={{
                background: currentTheme.cardBg,
                backdropFilter: 'blur(10px)',
                borderRadius: '12px',
                padding: '16px',
                border: `1px solid ${currentTheme.border}`,
              }}
            >
              <div style={{
                fontSize: '14px',
                color: currentTheme.textSecondary,
                marginBottom: '12px',
              }}>
                部门会议分布
              </div>
              <div style={{ height: '250px' }}>
                <DepartmentMeetingStatsChart />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              style={{
                background: currentTheme.cardBg,
                backdropFilter: 'blur(10px)',
                borderRadius: '12px',
                padding: '16px',
                border: `1px solid ${currentTheme.border}`,
              }}
            >
              <div style={{
                fontSize: '14px',
                color: currentTheme.textSecondary,
                marginBottom: '12px',
              }}>
                核心指标
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '12px',
              }}>
                <div style={{
                  background: isDark ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.05)',
                  padding: '12px',
                  borderRadius: '8px',
                  border: `1px solid ${isDark ? 'rgba(59, 130, 246, 0.2)' : 'rgba(59, 130, 246, 0.1)'}`,
                }}>
                  <div style={{ fontSize: '12px', color: currentTheme.textSecondary, marginBottom: '4px' }}>
                    占用率
                  </div>
                  <div style={{ fontSize: '24px', fontWeight: 700, color: '#3b82f6' }}>
                    75%
                  </div>
                </div>
                <div style={{
                  background: isDark ? 'rgba(16, 185, 129, 0.1)' : 'rgba(16, 185, 129, 0.05)',
                  padding: '12px',
                  borderRadius: '8px',
                  border: `1px solid ${isDark ? 'rgba(16, 185, 129, 0.2)' : 'rgba(16, 185, 129, 0.1)'}`,
                }}>
                  <div style={{ fontSize: '12px', color: currentTheme.textSecondary, marginBottom: '4px' }}>
                    转化率
                  </div>
                  <div style={{ fontSize: '24px', fontWeight: 700, color: '#10b981' }}>
                    88%
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      )}

      {/* 主题对比视图（底部） */}
      <div style={{
        marginTop: '40px',
        padding: '24px',
        background: currentTheme.cardBg,
        backdropFilter: 'blur(10px)',
        borderRadius: '16px',
        border: `1px solid ${currentTheme.border}`,
      }}>
        <h3 style={{
          fontSize: '20px',
          fontWeight: 600,
          color: currentTheme.text,
          marginBottom: '20px',
        }}>
          🎨 深色/浅色主题对比
        </h3>
        <p style={{
          fontSize: '14px',
          color: currentTheme.textSecondary,
          marginBottom: '16px',
        }}>
          使用顶部的主题切换按钮可以在深色和浅色主题之间切换，查看不同主题下的组件效果。
        </p>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '20px',
          marginTop: '20px',
        }}>
          <div style={{
            padding: '16px',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
            borderRadius: '12px',
            border: '2px solid #334155',
          }}>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#fff', marginBottom: '8px' }}>
              🌙 深色主题
            </div>
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>
              适合暗光环境，减少眼睛疲劳
            </div>
          </div>
          <div style={{
            padding: '16px',
            background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
            borderRadius: '12px',
            border: '2px solid #cbd5e1',
          }}>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#0f172a', marginBottom: '8px' }}>
              ☀️ 浅色主题
            </div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>
              适合明亮环境，清晰易读
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
