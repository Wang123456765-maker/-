import React from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuthStore } from '../store/authStore';

/**
 * 多租户私有路由守卫组件
 * 
 * 三层验证：
 * 1. 用户登录验证（isAuthenticated）
 * 2. 企业选择验证（currentTenant）
 * 3. 权限验证（requiredPermissions）
 * 
 * @param {ReactNode} children - 子组件
 * @param {Array<string>} requiredPermissions - 访问所需权限列表
 */
export const TenantPrivateRoute = ({ children, requiredPermissions = [] }) => {
  const { isAuthenticated, currentTenant, hasAllPermissions } = useAuthStore();
  const location = useLocation();

  // 第一层验证：检查是否已登录
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 第二层验证：检查是否已选择企业
  if (!currentTenant) {
    // 理论上不应该出现这种情况（登录后必然有企业）
    // 但作为防御性编程，我们仍然处理这个场景
    return <Navigate to="/tenant-select" replace />;
  }

  // 第三层验证：检查权限
  if (requiredPermissions.length > 0) {
    const hasPermission = hasAllPermissions(requiredPermissions);
    
    if (!hasPermission) {
      // 无权限访问，跳转到 403 页面
      return <Navigate to="/403" state={{ from: location }} replace />;
    }
  }

  // 通过所有验证，渲染子组件
  return children;
};
