import React, { useState } from 'react';
import { useMeetingLayout } from '../../hooks/useMeetingLayout';
import { motion } from 'motion/react';
import './MeetingDashboardLayout.css';

/**
 * 会议数据中台布局管理器
 * 
 * 功能：
 * - 根据preset自动应用布局模板
 * - 响应式网格布局
 * - 支持拖拽调整（预留）
 * - 布局持久化
 * 
 * 使用示例：
 * <MeetingDashboardLayout preset="executive">
 *   <div data-grid-item="kpi">KPI卡片</div>
 *   <div data-grid-item="mainChart">主图表</div>
 *   <div data-grid-item="ranking">排行榜</div>
 * </MeetingDashboardLayout>
 */
export const MeetingDashboardLayout = ({
  preset = 'operator',
  children,
  className = '',
  enableDrag = false, // 是否启用拖拽调整
  onLayoutChange,     // 布局变化回调
}) => {
  const layout = useMeetingLayout({ defaultMode: preset });
  const [isDragging, setIsDragging] = useState(false);
  
  const {
    config,
    gridColumns,
    responsive,
    breakpoint,
    orientation,
  } = layout;
  
  // 获取容器样式
  const containerStyle = {
    display: 'grid',
    gridTemplateColumns: `repeat(${gridColumns}, 1fr)`,
    gap: `${config.gutterSize}px`,
    width: '100%',
    minHeight: '100vh',
    padding: responsive.isMobile ? '12px' : '24px',
  };
  
  // 获取网格项的位置
  const getGridItemStyle = (itemType) => {
    const itemConfig = config.layout[itemType];
    if (!itemConfig) {
      return {
        gridColumn: 'span 1',
        gridRow: 'span 1',
      };
    }
    
    // 移动端单列
    if (responsive.isMobile) {
      return {
        gridColumn: 'span 1',
        gridRow: `span ${itemConfig.rows || 1}`,
      };
    }
    
    return {
      gridColumn: `span ${Math.min(itemConfig.cols || 1, gridColumns)}`,
      gridRow: `span ${itemConfig.rows || 1}`,
    };
  };
  
  // 处理子元素，添加网格样式
  const renderChildren = () => {
    return React.Children.map(children, (child, index) => {
      if (!React.isValidElement(child)) return child;
      
      // 获取子元素的grid-item属性
      const gridItem = child.props['data-grid-item'];
      const itemStyle = gridItem ? getGridItemStyle(gridItem) : {
        gridColumn: 'span 1',
        gridRow: 'span 1'
      };
      
      // 合并子元素自带的 grid 样式（允许手动覆盖）
      const childStyle = child.props.style || {};
      const mergedStyle = {
        ...itemStyle,
        ...(childStyle.gridColumn ? { gridColumn: childStyle.gridColumn } : {}),
        ...(childStyle.gridRow ? { gridRow: childStyle.gridRow } : {}),
        minHeight: childStyle.minHeight || config.cardMinHeight,
      };

      // 移动端强制单列（网格只有1列）
      if (responsive.isMobile) {
        mergedStyle.gridColumn = 'span 1';
      }
      
      return (
        <motion.div
          key={child.key || index}
          className={`meeting-dashboard-grid-item ${gridItem || ''}`}
          style={mergedStyle}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.4,
            delay: index * 0.05, // 错峰动画
          }}
          data-grid-item={gridItem}
        >
          {React.cloneElement(child, {
            style: {
              ...childStyle,
              gridColumn: undefined,
              gridRow: undefined,
              width: '100%',
              height: '100%',
            }
          })}
        </motion.div>
      );
    });
  };
  
  return (
    <div
      className={`meeting-dashboard-layout meeting-dashboard-layout--${layout.mode} ${className}`}
      style={{
        ...containerStyle,
        background: 'var(--background-color)',
        color: 'var(--text-primary)',
        transition: 'background-color 0.3s ease, color 0.3s ease'
      }}
      data-breakpoint={breakpoint}
      data-orientation={orientation}
    >
      {renderChildren()}
      
      {/* 布局信息指示器（开发模式） */}
      {process.env.NODE_ENV === 'development' && (
        <div className="layout-debug-info">
          <div>Mode: {layout.mode}</div>
          <div>Breakpoint: {breakpoint}</div>
          <div>Orientation: {orientation}</div>
          <div>Grid: {gridColumns} cols</div>
        </div>
      )}
    </div>
  );
};

/**
 * 预设布局模板组件
 */

// 高管视图布局
export const ExecutiveDashboardLayout = ({ children }) => {
  return (
    <MeetingDashboardLayout preset="executive">
      {children}
    </MeetingDashboardLayout>
  );
};

// 运营视图布局
export const OperatorDashboardLayout = ({ children }) => {
  return (
    <MeetingDashboardLayout preset="operator">
      {children}
    </MeetingDashboardLayout>
  );
};

// 演示模式布局
export const PresentationDashboardLayout = ({ children }) => {
  return (
    <MeetingDashboardLayout preset="presentation">
      {children}
    </MeetingDashboardLayout>
  );
};

/**
 * 布局切换器组件
 * 允许用户在不同布局模式间切换
 */
export const LayoutModeSwitcher = ({ value, onChange }) => {
  const layout = useMeetingLayout();
  
  const modes = [
    { value: 'executive', label: '高管视图', icon: '👔' },
    { value: 'operator', label: '运营视图', icon: '📊' },
    { value: 'presentation', label: '演示模式', icon: '🖥️' },
  ];
  
  return (
    <div className="layout-mode-switcher">
      {modes.map(mode => (
        <button
          key={mode.value}
          className={`mode-button ${value === mode.value ? 'active' : ''}`}
          onClick={() => {
            layout.switchMode(mode.value);
            onChange?.(mode.value);
          }}
        >
          <span className="mode-icon">{mode.icon}</span>
          <span className="mode-label">{mode.label}</span>
        </button>
      ))}
    </div>
  );
};
