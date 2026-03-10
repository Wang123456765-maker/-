import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { ConfigProvider, App as AntApp } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import { useAuthStore } from './store/authStore';
import { LoginPage } from './modules/auth/LoginPage';
import { TenantSelectPage } from './modules/tenant/TenantSelectPage';
import { AppLayout } from './components/Layout';
import { TenantPrivateRoute } from './components/TenantPrivateRoute';
import { Forbidden403 } from './modules/error/Forbidden403';
import { NotFound404 } from './modules/error/NotFound404';
import { DebugPanel } from './components/DebugPanel';
import { routes } from './routes';
import { TenantAwareThemeProvider } from './context/TenantAwareThemeProvider';

// 设置 dayjs 中文语言
dayjs.locale('zh-cn');

function App() {
  const { isAuthenticated, currentTenant } = useAuthStore();

  return (
    <TenantAwareThemeProvider tenantId={currentTenant?.id}>
      <AntApp>
        {/* 调试面板 - 仅用于测试阶段 */}
        {isAuthenticated && <DebugPanel />}
        
        <BrowserRouter>
          {!isAuthenticated ? (
            // 未登录：只显示登录页
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          ) : (
            // 已登录：显示主应用布局
            <Routes>
              {/* 登录页重定向到仪表盘 */}
              <Route path="/login" element={<Navigate to="/dashboard" replace />} />
              
              {/* 根路径重定向到仪表盘 */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              
              {/* 租户选择页 */}
              <Route path="/tenant-select" element={<TenantSelectPage />} />
              
              {/* 403 无权限页面 */}
              <Route path="/403" element={<Forbidden403 />} />
              
              {/* 独立布局的路由（如数据大屏）*/}
              {routes
                .filter(route => route.standalone)
                .map(route => (
                  <Route
                    key={route.key}
                    path={route.path}
                    element={
                      <TenantPrivateRoute requiredPermissions={route.requiredPermissions}>
                        <route.component />
                      </TenantPrivateRoute>
                    }
                  />
                ))}
              
              {/* 主应用布局 */}
              <Route element={<AppLayout />}>
                {/* 动态生成受保护的路由（排除独立布局）*/}
                {routes
                  .filter(route => !route.standalone)
                  .map(route => (
                    <Route
                      key={route.key}
                      path={route.path}
                      element={
                        <TenantPrivateRoute requiredPermissions={route.requiredPermissions}>
                          <route.component />
                        </TenantPrivateRoute>
                      }
                    />
                  ))}
                
                {/* 带参数的路由 */}
                <Route
                  path="/booking-detail/:id"
                  element={
                    <TenantPrivateRoute requiredPermissions={[routes.find(r => r.key === 'booking-detail')?.requiredPermissions[0]]}>
                      {React.createElement(routes.find(r => r.key === 'booking-detail')?.component)}
                    </TenantPrivateRoute>
                  }
                />
                <Route
                  path="/booking-edit/:id"
                  element={
                    <TenantPrivateRoute requiredPermissions={[routes.find(r => r.key === 'booking-edit')?.requiredPermissions[0]]}>
                      {React.createElement(routes.find(r => r.key === 'booking-edit')?.component)}
                    </TenantPrivateRoute>
                  }
                />
              </Route>
              
              {/* 404 页面 */}
              <Route path="*" element={<NotFound404 />} />
            </Routes>
          )}
        </BrowserRouter>
      </AntApp>
    </TenantAwareThemeProvider>
  );
}

export default App;