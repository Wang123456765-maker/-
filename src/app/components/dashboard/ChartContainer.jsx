import React, { useState, useRef, useEffect, createContext, useContext } from 'react';
import { Card, Button, Space, Dropdown, Spin, Empty, message } from 'antd';
import {
  FullscreenOutlined,
  FullscreenExitOutlined,
  ReloadOutlined,
  DownloadOutlined,
  SettingOutlined,
  ExpandAltOutlined,
} from '@ant-design/icons';
import { motion } from 'motion/react';
import './ChartContainer.css';

/**
 * 图表联动上下文
 * 用于实现多个图表之间的联动效果
 */
const ChartLinkageContext = createContext(null);

export const ChartLinkageProvider = ({ children }) => {
  const [linkedCharts, setLinkedCharts] = useState(new Map());
  const [activeFilters, setActiveFilters] = useState({});
  
  // 注册图表
  const registerChart = (chartId, chartInstance) => {
    setLinkedCharts(prev => {
      const newMap = new Map(prev);
      newMap.set(chartId, chartInstance);
      return newMap;
    });
  };
  
  // 注销图表
  const unregisterChart = (chartId) => {
    setLinkedCharts(prev => {
      const newMap = new Map(prev);
      newMap.delete(chartId);
      return newMap;
    });
  };
  
  // 触发联动
  const triggerLinkage = (sourceChartId, filters) => {
    setActiveFilters(prev => ({
      ...prev,
      [sourceChartId]: filters,
    }));
    
    // 通知其他图表
    linkedCharts.forEach((instance, chartId) => {
      if (chartId !== sourceChartId && instance.onLinkage) {
        instance.onLinkage(filters, sourceChartId);
      }
    });
  };
  
  // 清除联动
  const clearLinkage = () => {
    setActiveFilters({});
    linkedCharts.forEach(instance => {
      if (instance.onClearLinkage) {
        instance.onClearLinkage();
      }
    });
  };
  
  const value = {
    registerChart,
    unregisterChart,
    triggerLinkage,
    clearLinkage,
    activeFilters,
  };
  
  return (
    <ChartLinkageContext.Provider value={value}>
      {children}
    </ChartLinkageContext.Provider>
  );
};

export const useChartLinkage = () => {
  const context = useContext(ChartLinkageContext);
  return context;
};

/**
 * 图表容器组件
 * 
 * 功能：
 * - 响应式重绘
 * - 全屏切换
 * - 数据刷新
 * - 空状态/错误状态
 * - 图表联动
 * - 配置导出/导入
 * 
 * 使用示例：
 * <ChartContainer
 *   title="会议时长分布"
 *   loading={loading}
 *   onRefresh={handleRefresh}
 *   chartId="meeting-duration"
 * >
 *   <EChartsComponent />
 * </ChartContainer>
 */
export const ChartContainer = ({
  chartId,           // 图表唯一标识（用于联动）
  title,             // 图表标题
  children,          // 图表组件
  loading = false,   // 加载状态
  error = null,      // 错误信息
  empty = false,     // 是否为空
  height = 400,      // 默认高度
  onRefresh,         // 刷新回调
  onExport,          // 导出回调
  onFullscreenChange, // 全屏状态变化回调
  extra,             // 额外操作按钮
  enableLinkage = false, // 是否启用联动
  onLinkage,         // 联动回调
  onClearLinkage,    // 清除联动回调
  className = '',
  style = {},
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const containerRef = useRef(null);
  const chartLinkage = useChartLinkage();
  
  // 注册到联动系统
  useEffect(() => {
    if (enableLinkage && chartLinkage && chartId) {
      chartLinkage.registerChart(chartId, {
        onLinkage,
        onClearLinkage,
      });
      
      return () => {
        chartLinkage.unregisterChart(chartId);
      };
    }
  }, [enableLinkage, chartLinkage, chartId, onLinkage, onClearLinkage]);
  
  // 监听窗口大小变化，触发图表重绘
  useEffect(() => {
    const handleResize = () => {
      setIsResizing(true);
      
      // 通知子图表重绘
      const event = new CustomEvent('chart-resize', {
        detail: {
          containerWidth: containerRef.current?.offsetWidth,
          containerHeight: containerRef.current?.offsetHeight,
        },
      });
      containerRef.current?.dispatchEvent(event);
      
      setTimeout(() => setIsResizing(false), 300);
    };
    
    const resizeObserver = new ResizeObserver(handleResize);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    
    return () => {
      resizeObserver.disconnect();
    };
  }, []);
  
  // 切换全屏
  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    
    try {
      if (!isFullscreen) {
        if (containerRef.current.requestFullscreen) {
          await containerRef.current.requestFullscreen();
        }
        setIsFullscreen(true);
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        }
        setIsFullscreen(false);
      }
      
      onFullscreenChange?.(isFullscreen);
    } catch (error) {
      console.error('Fullscreen error:', error);
      message.error('全屏切换失败');
    }
  };
  
  // 监听全屏状态变化
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);
  
  // 刷新图表
  const handleRefresh = () => {
    onRefresh?.();
  };
  
  // 导出图表
  const handleExport = (format) => {
    if (onExport) {
      onExport(format);
    } else {
      message.info(`导出为 ${format} 格式`);
    }
  };
  
  // 操作菜单
  const actionMenuItems = [
    {
      key: 'export-png',
      label: '导出为PNG',
      onClick: () => handleExport('png'),
    },
    {
      key: 'export-jpg',
      label: '导出为JPG',
      onClick: () => handleExport('jpg'),
    },
    {
      key: 'export-svg',
      label: '导出为SVG',
      onClick: () => handleExport('svg'),
    },
    {
      type: 'divider',
    },
    {
      key: 'export-data',
      label: '导出数据',
      onClick: () => handleExport('csv'),
    },
  ];
  
  // 渲染内容
  const renderContent = () => {
    // 加载状态
    if (loading) {
      return (
        <div className="chart-loading" style={{ height }}>
          <Spin size="large" description="图表加载中..." />
        </div>
      );
    }
    
    // 错误状态
    if (error) {
      return (
        <div className="chart-error" style={{ height }}>
          <Empty
            description={error}
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >
            {onRefresh && (
              <Button
                type="primary"
                icon={<ReloadOutlined />}
                onClick={handleRefresh}
              >
                重新加载
              </Button>
            )}
          </Empty>
        </div>
      );
    }
    
    // 空状态
    if (empty) {
      return (
        <div className="chart-empty" style={{ height }}>
          <Empty
            description="暂无数据"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        </div>
      );
    }
    
    // 正常内容
    return (
      <div
        className="chart-content"
        style={{
          height: isFullscreen ? '100%' : height,
          transition: 'height 0.3s ease',
        }}
      >
        {children}
      </div>
    );
  };
  
  return (
    <motion.div
      ref={containerRef}
      className={`chart-container ${isFullscreen ? 'fullscreen' : ''} ${className}`}
      style={style}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card
        title={title}
        extra={
          <Space>
            {extra}
            {onRefresh && (
              <Button
                type="text"
                icon={<ReloadOutlined spin={loading} />}
                onClick={handleRefresh}
                disabled={loading}
              />
            )}
            <Dropdown menu={{ items: actionMenuItems }} placement="bottomRight">
              <Button type="text" icon={<DownloadOutlined />} />
            </Dropdown>
            <Button
              type="text"
              icon={isFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
              onClick={toggleFullscreen}
            />
          </Space>
        }
        className="chart-card"
      >
        {renderContent()}
        
        {/* 联动指示器 */}
        {enableLinkage && chartLinkage?.activeFilters[chartId] && (
          <div className="chart-linkage-indicator">
            <span>已联动筛选</span>
            <Button
              type="text"
              size="small"
              onClick={() => chartLinkage.clearLinkage()}
            >
              清除
            </Button>
          </div>
        )}
      </Card>
    </motion.div>
  );
};

/**
 * 懒加载图表容器
 * 只有滚动到可视区域时才渲染图表
 */
export const LazyChartContainer = (props) => {
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef(null);
  
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsVisible(true);
        }
      },
      {
        threshold: 0.1,
      }
    );
    
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    
    return () => {
      observer.disconnect();
    };
  }, []);
  
  return (
    <div ref={containerRef}>
      {isVisible ? (
        <ChartContainer {...props} />
      ) : (
        <div style={{ height: props.height || 400, background: '#f5f5f5' }}>
          <Empty description="滚动加载图表" />
        </div>
      )}
    </div>
  );
};