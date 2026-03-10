import React, { createContext, useContext, useState, useEffect } from 'react';
import { ConfigProvider, theme as antdTheme } from 'antd';
import zhCN from 'antd/locale/zh_CN';

/**
 * 多租户品牌主题上下文
 * 
 * 功能：
 * - 加载租户品牌配置
 * - 动态注入CSS变量
 * - 支持亮色/暗色/高对比度模式
 * - 跟随系统主题
 */

const ThemeContext = createContext(null);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within TenantAwareThemeProvider');
  }
  return context;
};

// 默认主题配置（智会品牌）
const DEFAULT_THEME = {
  // 品牌色
  primaryColor: '#1890ff',
  successColor: '#52c41a',
  warningColor: '#faad14',
  errorColor: '#ff4d4f',
  infoColor: '#1890ff',
  
  // 中性色
  textPrimary: '#262626',
  textSecondary: '#8c8c8c',
  textDisabled: '#bfbfbf',
  borderColor: '#e8e8e8',
  backgroundColor: '#f5f5f5',
  cardBackground: '#ffffff',
  
  // 间距
  spacingXs: '4px',
  spacingSm: '8px',
  spacingMd: '16px',
  spacingLg: '24px',
  spacingXl: '32px',
  
  // 圆角
  borderRadiusSm: '4px',
  borderRadiusMd: '8px',
  borderRadiusLg: '12px',
  
  // 阴影
  shadowSm: '0 2px 8px rgba(0, 0, 0, 0.08)',
  shadowMd: '0 4px 16px rgba(0, 0, 0, 0.12)',
  shadowLg: '0 8px 24px rgba(0, 0, 0, 0.16)',
  
  // 动画
  transitionDuration: '0.3s',
  transitionTiming: 'cubic-bezier(0.4, 0, 0.2, 1)',
};

// 暗色主题配置
const DARK_THEME = {
  ...DEFAULT_THEME,
  textPrimary: '#f0f0f0',
  textSecondary: '#a6a6a6',
  textDisabled: '#737373',
  borderColor: '#2e2e2e',
  backgroundColor: '#141414',
  cardBackground: '#1f1f1f',
  shadowSm: '0 2px 8px rgba(0, 0, 0, 0.3)',
  shadowMd: '0 4px 16px rgba(0, 0, 0, 0.4)',
  shadowLg: '0 8px 24px rgba(0, 0, 0, 0.5)',
};

// 高对比度主题配置
const HIGH_CONTRAST_THEME = {
  ...DEFAULT_THEME,
  primaryColor: '#0050b3',
  textPrimary: '#000000',
  textSecondary: '#595959',
  borderColor: '#000000',
  shadowSm: '0 0 0 2px #000000',
  shadowMd: '0 0 0 3px #000000',
  shadowLg: '0 0 0 4px #000000',
};

export const TenantAwareThemeProvider = ({ children, tenantId }) => {
  const [themeMode, setThemeMode] = useState('light'); // light, dark, highContrast, auto
  const [tenantBrand, setTenantBrand] = useState(null);
  const [systemPrefersDark, setSystemPrefersDark] = useState(false);
  const [customBrandColor, setCustomBrandColor] = useState(null);
  const [businessMode, setBusinessMode] = useState('operations'); // executive, operations
  
  // 检测系统主题偏好
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemPrefersDark(mediaQuery.matches);
    
    const handleChange = (e) => {
      setSystemPrefersDark(e.matches);
    };
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);
  
  // 加载租户品牌配置
  useEffect(() => {
    const loadTenantBrand = async () => {
      try {
        // Mock: 从API加载租户品牌配置
        // const response = await fetch(`/api/tenants/${tenantId}/brand`);
        // const brandConfig = await response.json();
        
        // Mock数据
        const mockBrandConfigs = {
          'tenant-1': {
            primaryColor: '#722ed1', // 紫色品牌
            companyName: '创新科技有限公司',
          },
          'tenant-2': {
            primaryColor: '#eb2f96', // 粉色品牌
            companyName: '未来设计工作室',
          },
        };
        
        const brandConfig = mockBrandConfigs[tenantId] || null;
        setTenantBrand(brandConfig);
      } catch (error) {
        console.error('Failed to load tenant brand', error);
      }
    };
    
    if (tenantId) {
      loadTenantBrand();
    }
  }, [tenantId]);
  
  // 计算当前主题
  const getCurrentTheme = () => {
    let baseTheme;
    
    // 根据模式选择基础主题
    if (themeMode === 'auto') {
      baseTheme = systemPrefersDark ? DARK_THEME : DEFAULT_THEME;
    } else if (themeMode === 'dark') {
      baseTheme = DARK_THEME;
    } else if (themeMode === 'highContrast') {
      baseTheme = HIGH_CONTRAST_THEME;
    } else {
      baseTheme = DEFAULT_THEME;
    }
    
    // 应用租户品牌色覆盖
    const finalPrimaryColor = customBrandColor || tenantBrand?.primaryColor || baseTheme.primaryColor;
    
    return {
      ...baseTheme,
      primaryColor: finalPrimaryColor,
    };
  };
  
  const currentTheme = getCurrentTheme();
  const isDark = themeMode === 'dark' || (themeMode === 'auto' && systemPrefersDark);
  
  // 注入CSS变量
  useEffect(() => {
    const root = document.documentElement;
    
    // 商务模式变量
    root.setAttribute('data-business-mode', businessMode);
    
    // 主题色
    root.style.setProperty('--brand-primary', currentTheme.primaryColor);
    root.style.setProperty('--success-color', currentTheme.successColor);
    root.style.setProperty('--warning-color', currentTheme.warningColor);
    root.style.setProperty('--error-color', currentTheme.errorColor);
    root.style.setProperty('--info-color', currentTheme.infoColor);
    
    // 文本色
    root.style.setProperty('--text-primary', currentTheme.textPrimary);
    root.style.setProperty('--text-secondary', currentTheme.textSecondary);
    root.style.setProperty('--text-disabled', currentTheme.textDisabled);
    
    // 边框和背景
    root.style.setProperty('--border-color', currentTheme.borderColor);
    root.style.setProperty('--background-color', currentTheme.backgroundColor);
    root.style.setProperty('--card-bg', currentTheme.cardBackground);
    root.style.setProperty('--dashboard-bg', currentTheme.backgroundColor);
    
    // 间距
    root.style.setProperty('--spacing-xs', currentTheme.spacingXs);
    root.style.setProperty('--spacing-sm', currentTheme.spacingSm);
    root.style.setProperty('--spacing-md', currentTheme.spacingMd);
    root.style.setProperty('--spacing-lg', currentTheme.spacingLg);
    root.style.setProperty('--spacing-xl', currentTheme.spacingXl);
    
    // 圆角
    root.style.setProperty('--border-radius-sm', currentTheme.borderRadiusSm);
    root.style.setProperty('--border-radius-md', currentTheme.borderRadiusMd);
    root.style.setProperty('--border-radius-lg', currentTheme.borderRadiusLg);
    
    // 阴影
    root.style.setProperty('--shadow-sm', currentTheme.shadowSm);
    root.style.setProperty('--shadow-md', currentTheme.shadowMd);
    root.style.setProperty('--shadow-lg', currentTheme.shadowLg);
    
    // 动画
    root.style.setProperty('--transition-duration', currentTheme.transitionDuration);
    root.style.setProperty('--transition-timing', currentTheme.transitionTiming);
    
    // 设置body背景色
    document.body.style.backgroundColor = currentTheme.backgroundColor;
    document.body.style.color = currentTheme.textPrimary;
  }, [currentTheme]);
  
  // 切换主题模式
  const switchThemeMode = (mode) => {
    setThemeMode(mode);
    localStorage.setItem('theme_mode', mode);
  };
  
  // 从本地存储恢复主题模式
  useEffect(() => {
    const savedMode = localStorage.getItem('theme_mode');
    if (savedMode) {
      setThemeMode(savedMode);
    }
  }, []);
  
  // Ant Design主题配置
  const antdThemeConfig = {
    algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: currentTheme.primaryColor,
      colorSuccess: currentTheme.successColor,
      colorWarning: currentTheme.warningColor,
      colorError: currentTheme.errorColor,
      colorInfo: currentTheme.infoColor,
      borderRadius: 8,
      fontSize: 14,
    },
  };
  
  const value = {
    theme: currentTheme,
    themeMode,
    isDark,
    tenantBrand,
    businessMode,
    setBusinessMode,
    customBrandColor,
    setCustomBrandColor,
    switchThemeMode,
    availableModes: ['light', 'dark', 'highContrast', 'auto'],
  };
  
  return (
    <ThemeContext.Provider value={value}>
      <ConfigProvider theme={antdThemeConfig} locale={zhCN}>
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  );
};

/**
 * 主题切换器组件
 */
export const ThemeModeSwitcher = () => {
  const { themeMode, switchThemeMode, availableModes } = useTheme();
  
  const modeLabels = {
    light: '亮色',
    dark: '暗色',
    highContrast: '高对比度',
    auto: '跟随系统',
  };
  
  const modeIcons = {
    light: '☀️',
    dark: '🌙',
    highContrast: '🔆',
    auto: '🔄',
  };
  
  return (
    <div className="theme-mode-switcher" style={{
      display: 'flex',
      gap: '8px',
      padding: '8px',
      background: 'var(--card-bg)',
      borderRadius: 'var(--border-radius-md)',
      boxShadow: 'var(--shadow-sm)',
    }}>
      {availableModes.map(mode => (
        <button
          key={mode}
          onClick={() => switchThemeMode(mode)}
          style={{
            padding: '8px 16px',
            background: themeMode === mode ? 'var(--brand-primary)' : 'transparent',
            color: themeMode === mode ? '#fff' : 'var(--text-primary)',
            border: `1px solid ${themeMode === mode ? 'var(--brand-primary)' : 'var(--border-color)'}`,
            borderRadius: 'var(--border-radius-sm)',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <span>{modeIcons[mode]}</span>
          <span>{modeLabels[mode]}</span>
        </button>
      ))}
    </div>
  );
};
