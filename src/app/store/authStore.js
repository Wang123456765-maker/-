import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      permissions: [],
      menus: [],
      isAuthenticated: false,
      
      // 多租户相关状态
      currentTenant: null, // { id, name, code, role, permissions }
      availableTenants: [], // 用户可访问的企业列表
      
      // 企业权限缓存（避免频繁请求）
      tenantPermissionsCache: new Map(),

      // 登录
      login: (data) => {
        set({
          token: data.token,
          user: data.user,
          currentTenant: data.tenant,
          availableTenants: data.availableTenants || [data.tenant],
          permissions: data.tenant?.permissions || data.permissions || [],
          menus: data.menus,
          isAuthenticated: true,
        });
      },

      // 退出登录
      logout: () => {
        set({
          token: null,
          user: null,
          currentTenant: null,
          availableTenants: [],
          permissions: [],
          menus: [],
          isAuthenticated: false,
          tenantPermissionsCache: new Map(),
        });
      },

      // 更新用户信息
      updateUser: (user) => {
        set({ user });
      },

      // 设置可用企业列表
      setAvailableTenants: (tenants) => {
        set({ availableTenants: tenants });
      },

      // 切换企业
      switchTenant: async (tenantId, switchTenantApi) => {
        const state = get();
        
        // 检查是否有缓存
        const cachedData = state.tenantPermissionsCache.get(tenantId);
        if (cachedData) {
          set({
            currentTenant: cachedData.tenant,
            permissions: cachedData.permissions,
            menus: cachedData.menus,
          });
          return;
        }

        // 调用API切换企业
        try {
          const response = await switchTenantApi(tenantId);
          const { tenant, permissions, menus } = response.data;
          
          // 更新缓存
          const newCache = new Map(state.tenantPermissionsCache);
          newCache.set(tenantId, { tenant, permissions, menus });
          
          set({
            currentTenant: tenant,
            permissions,
            menus,
            tenantPermissionsCache: newCache,
          });
        } catch (error) {
          throw error;
        }
      },

      // 检查权限
      hasPermission: (permission) => {
        const state = get();
        return state.permissions.includes(permission);
      },

      // 检查多个权限（全部满足）
      hasAllPermissions: (permissionList) => {
        const state = get();
        return permissionList.every(p => state.permissions.includes(p));
      },

      // 检查多个权限（任一满足）
      hasAnyPermission: (permissionList) => {
        const state = get();
        return permissionList.some(p => state.permissions.includes(p));
      },
    }),
    {
      name: 'auth-storage',
      // 不持久化缓存，避免localStorage过大
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        currentTenant: state.currentTenant,
        availableTenants: state.availableTenants,
        permissions: state.permissions,
        menus: state.menus,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
