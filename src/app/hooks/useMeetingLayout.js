import { useState, useEffect } from 'react';

/**
 * 会议中台布局管理 Hook
 * 支持响应式断点、设备方向、布局模式检测
 * 
 * 使用示例：
 * const { breakpoint, mode, orientation, isLandscape, config } = useMeetingLayout();
 */

// 断点配置
const BREAKPOINTS = {
  xs: 0,      // < 576px  - 手机竖屏
  sm: 576,    // >= 576px - 手机横屏/小平板
  md: 768,    // >= 768px - 平板竖屏
  lg: 992,    // >= 992px - 平板横屏/小笔记本
  xl: 1200,   // >= 1200px - 桌面
  xxl: 1600,  // >= 1600px - 大桌面
  xxxl: 2560, // >= 2560px - 2K/4K屏幕
  ultra: 3840,// >= 3840px - 4K/8K大屏
};

// 布局模式配置
const LAYOUT_MODES = {
  EXECUTIVE: 'executive',     // 高管视图（强调概览）
  OPERATOR: 'operator',       // 运营视图（强调明细）
  PRESENTATION: 'presentation', // 演示模式（大屏展示）
  MOBILE: 'mobile',           // 移动模式
};

// 布局配置
const LAYOUT_CONFIGS = {
  // 高管视图配置（强调概览KPI）
  executive: {
    gridColumns: 12,
    gutterSize: 24,
    cardMinHeight: 200,
    features: {
      showMiniCharts: true,
      showTrendIndicators: true,
      compactMode: true,
    },
    layout: {
      kpi: { cols: 3, rows: 1 },          // KPI卡片占3列1行
      mainChart: { cols: 8, rows: 2 },    // 主图表占8列2行
      ranking: { cols: 4, rows: 2 },      // 排行榜占4列2行
    },
  },
  
  // 运营视图配置（强调明细数据）
  operator: {
    gridColumns: 12,
    gutterSize: 16,
    cardMinHeight: 300,
    features: {
      showDetailTable: true,
      showFilter: true,
      compactMode: false,
    },
    layout: {
      filter: { cols: 12, rows: 1 },      // 筛选器占满宽
      dataTable: { cols: 12, rows: 3 },   // 数据表占满宽3行
      sideChart: { cols: 4, rows: 2 },    // 侧边图表占4列
    },
  },
  
  // 演示模式配置（大屏展示）
  presentation: {
    gridColumns: 12,
    gutterSize: 32,
    cardMinHeight: 400,
    features: {
      largeFont: true,
      highContrast: true,
      animationEnabled: true,
    },
    layout: {
      hero: { cols: 12, rows: 2 },        // 主区域占满宽2行
      subMetrics: { cols: 3, rows: 1 },   // 子指标各占3列
    },
  },
  
  // 移动模式配置（流式布局）
  mobile: {
    gridColumns: 1,
    gutterSize: 12,
    cardMinHeight: 150,
    features: {
      stackedLayout: true,
      swipeEnabled: true,
      compactMode: true,
    },
    layout: {
      default: { cols: 1, rows: 'auto' }, // 单列自适应
    },
  },
};

/**
 * 获取当前断点
 */
const getCurrentBreakpoint = (width) => {
  const breakpointEntries = Object.entries(BREAKPOINTS)
    .sort((a, b) => b[1] - a[1]); // 降序排列
  
  for (const [name, minWidth] of breakpointEntries) {
    if (width >= minWidth) {
      return name;
    }
  }
  
  return 'xs';
};

/**
 * 获取设备方向
 */
const getOrientation = (width, height) => {
  return width > height ? 'landscape' : 'portrait';
};

/**
 * 根据断点和方向推荐布局模式
 */
const getRecommendedMode = (breakpoint, orientation) => {
  // 移动设备
  if (['xs', 'sm'].includes(breakpoint)) {
    return LAYOUT_MODES.MOBILE;
  }
  
  // 平板
  if (breakpoint === 'md') {
    return orientation === 'portrait' 
      ? LAYOUT_MODES.MOBILE 
      : LAYOUT_MODES.EXECUTIVE;
  }
  
  // 大屏
  if (['xxxl', 'ultra'].includes(breakpoint)) {
    return LAYOUT_MODES.PRESENTATION;
  }
  
  // 默认桌面模式
  return LAYOUT_MODES.OPERATOR;
};

export const useMeetingLayout = (options = {}) => {
  const {
    defaultMode = null, // 默认模式，null则自动推荐
    persistKey = 'meeting_layout_config', // 持久化存储键
  } = options;
  
  const [viewport, setViewport] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1920,
    height: typeof window !== 'undefined' ? window.innerHeight : 1080,
  });
  
  const [mode, setMode] = useState(() => {
    // 从本地存储恢复模式
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(persistKey);
      if (saved) {
        try {
          const { mode: savedMode } = JSON.parse(saved);
          return savedMode;
        } catch (e) {
          console.error('Failed to parse saved layout config', e);
        }
      }
    }
    return defaultMode;
  });
  
  // 计算布局信息
  const breakpoint = getCurrentBreakpoint(viewport.width);
  const orientation = getOrientation(viewport.width, viewport.height);
  const isLandscape = orientation === 'landscape';
  const isPortrait = orientation === 'portrait';
  
  // 推荐模式
  const recommendedMode = getRecommendedMode(breakpoint, orientation);
  
  // 当前使用的模式
  const currentMode = mode || recommendedMode;
  
  // 获取当前模式的配置
  const config = LAYOUT_CONFIGS[currentMode] || LAYOUT_CONFIGS.operator;
  
  // 响应式信息
  const responsive = {
    isMobile: ['xs', 'sm'].includes(breakpoint),
    isTablet: ['md', 'lg'].includes(breakpoint),
    isDesktop: ['xl', 'xxl'].includes(breakpoint),
    isLargeScreen: ['xxxl', 'ultra'].includes(breakpoint),
  };
  
  // 监听窗口大小变化
  useEffect(() => {
    const handleResize = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    
    // 防抖处理
    let timeoutId;
    const debouncedResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(handleResize, 150);
    };
    
    window.addEventListener('resize', debouncedResize);
    
    return () => {
      window.removeEventListener('resize', debouncedResize);
      clearTimeout(timeoutId);
    };
  }, []);
  
  // 切换模式
  const switchMode = (newMode) => {
    if (LAYOUT_CONFIGS[newMode]) {
      setMode(newMode);
      
      // 持久化到本地存储
      if (typeof window !== 'undefined') {
        try {
          const config = {
            mode: newMode,
            timestamp: Date.now(),
          };
          localStorage.setItem(persistKey, JSON.stringify(config));
        } catch (e) {
          console.error('Failed to save layout config', e);
        }
      }
    }
  };
  
  // 保存自定义布局
  const saveCustomLayout = (layoutData) => {
    if (typeof window !== 'undefined') {
      try {
        const config = {
          mode: currentMode,
          customLayout: layoutData,
          timestamp: Date.now(),
        };
        localStorage.setItem(persistKey, JSON.stringify(config));
        console.log('[useMeetingLayout] Custom layout saved', layoutData);
      } catch (e) {
        console.error('Failed to save custom layout', e);
      }
    }
  };
  
  // 重置布局
  const resetLayout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(persistKey);
      setMode(null);
    }
  };
  
  // 获取网格列数（响应式）
  const getGridColumns = () => {
    if (responsive.isMobile) return 1;
    if (responsive.isTablet && isPortrait) return 2;
    return config.gridColumns;
  };
  
  return {
    // 视口信息
    viewport,
    breakpoint,
    orientation,
    isLandscape,
    isPortrait,
    
    // 响应式状态
    responsive,
    
    // 布局模式
    mode: currentMode,
    recommendedMode,
    availableModes: Object.values(LAYOUT_MODES),
    
    // 布局配置
    config,
    gridColumns: getGridColumns(),
    
    // 操作方法
    switchMode,
    saveCustomLayout,
    resetLayout,
    
    // 常量
    BREAKPOINTS,
    LAYOUT_MODES,
  };
};

/**
 * 获取网格项样式
 * 根据断点和配置计算CSS Grid样式
 */
export const useGridItemStyle = (itemConfig, layoutHook) => {
  const { breakpoint, config, responsive } = layoutHook;
  
  // 移动端：单列布局
  if (responsive.isMobile) {
    return {
      gridColumn: 'span 1',
      gridRow: `span ${itemConfig.rows || 1}`,
    };
  }
  
  // 平板竖屏：2列布局
  if (responsive.isTablet && layoutHook.isPortrait) {
    const cols = Math.min(itemConfig.cols || 1, 2);
    return {
      gridColumn: `span ${cols}`,
      gridRow: `span ${itemConfig.rows || 1}`,
    };
  }
  
  // 桌面：完整网格
  return {
    gridColumn: `span ${Math.min(itemConfig.cols || 1, config.gridColumns)}`,
    gridRow: `span ${itemConfig.rows || 1}`,
  };
};

/**
 * 使用示例：
 * 
 * function DashboardPage() {
 *   const layout = useMeetingLayout();
 *   
 *   return (
 *     <div>
 *       <h1>当前断点: {layout.breakpoint}</h1>
 *       <h2>当前模式: {layout.mode}</h2>
 *       <h3>设备方向: {layout.orientation}</h3>
 *       
 *       <button onClick={() => layout.switchMode('executive')}>
 *         切换到高管视图
 *       </button>
 *       
 *       <MeetingDashboardLayout preset={layout.mode}>
 *         <KPICard />
 *         <ChartCard />
 *       </MeetingDashboardLayout>
 *     </div>
 *   );
 * }
 */
