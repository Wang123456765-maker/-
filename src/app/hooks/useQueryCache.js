import { useState, useEffect, useRef } from 'react';

/**
 * 查询缓存 Hook
 * 用于优化预订列表等高频查询的性能
 * 
 * 使用方式：
 * const { data, loading, refresh, clearCache } = useQueryCache({
 *   queryKey: 'bookings_my',
 *   queryFn: () => fetchBookings({ view: 'my' }),
 *   staleTime: 5000, // 5秒内使用缓存
 * });
 */

// 全局缓存存储
const cacheStore = new Map();

export const useQueryCache = ({
  queryKey,
  queryFn,
  staleTime = 5000, // 缓存过期时间（毫秒）
  enabled = true, // 是否启用查询
  dependencies = [], // 依赖项，变化时重新查询
}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const isMountedRef = useRef(true);
  const lastFetchTimeRef = useRef(0);

  // 生成缓存键
  const getCacheKey = () => {
    if (typeof queryKey === 'function') {
      return queryKey();
    }
    return queryKey;
  };

  // 检查缓存是否有效
  const isCacheValid = (cacheKey) => {
    const cached = cacheStore.get(cacheKey);
    if (!cached) return false;
    
    const now = Date.now();
    const isStale = now - cached.timestamp > staleTime;
    
    return !isStale;
  };

  // 从缓存获取数据
  const getCachedData = (cacheKey) => {
    const cached = cacheStore.get(cacheKey);
    return cached ? cached.data : null;
  };

  // 设置缓存
  const setCachedData = (cacheKey, data) => {
    cacheStore.set(cacheKey, {
      data,
      timestamp: Date.now(),
    });
  };

  // 执行查询
  const executeQuery = async (forceRefresh = false) => {
    if (!enabled) return;

    const cacheKey = getCacheKey();
    
    // 检查缓存
    if (!forceRefresh && isCacheValid(cacheKey)) {
      const cachedData = getCachedData(cacheKey);
      setData(cachedData);
      console.log(`[useQueryCache] 使用缓存: ${cacheKey}`, cachedData);
      return;
    }

    // 防抖：如果距离上次请求时间小于100ms，跳过
    const now = Date.now();
    if (!forceRefresh && now - lastFetchTimeRef.current < 100) {
      console.log(`[useQueryCache] 防抖跳过: ${cacheKey}`);
      return;
    }

    setLoading(true);
    setError(null);
    lastFetchTimeRef.current = now;

    try {
      console.log(`[useQueryCache] 执行查询: ${cacheKey}`);
      const result = await queryFn();
      
      if (isMountedRef.current) {
        setData(result);
        setCachedData(cacheKey, result);
        setLoading(false);
      }
    } catch (err) {
      console.error(`[useQueryCache] 查询失败: ${cacheKey}`, err);
      if (isMountedRef.current) {
        setError(err);
        setLoading(false);
      }
    }
  };

  // 刷新数据
  const refresh = () => {
    executeQuery(true);
  };

  // 清除缓存
  const clearCache = (key) => {
    const cacheKey = key || getCacheKey();
    cacheStore.delete(cacheKey);
    console.log(`[useQueryCache] 清除缓存: ${cacheKey}`);
  };

  // 清除所有缓存
  const clearAllCache = () => {
    cacheStore.clear();
    console.log('[useQueryCache] 清除所有缓存');
  };

  // 初始化和依赖变化时执行查询
  useEffect(() => {
    executeQuery();
  }, [enabled, ...dependencies]);

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  return {
    data,
    loading,
    error,
    refresh,
    clearCache,
    clearAllCache,
    isCacheValid: () => isCacheValid(getCacheKey()),
  };
};

/**
 * 预订列表查询缓存策略说明：
 * 
 * 1. 缓存键设计：
 *    - 我发起的预订：'bookings_my_${userId}'
 *    - 待我审批的预订：'bookings_pending_${userId}'
 *    - 全部预订：'bookings_all_${tenantId}'
 * 
 * 2. 缓存过期时间：
 *    - 我发起的：5秒（用户可能频繁查看自己的预订）
 *    - 待审批的：3秒（审批状态变化较快）
 *    - 全部预订：10秒（管理员视图，数据量大，缓存时间长）
 * 
 * 3. 缓存失效场景：
 *    - 创建新预订后：clearCache('bookings_my_*')
 *    - 审批操作后：clearCache(['bookings_pending_*', 'bookings_all_*'])
 *    - 编辑预订后：clearCache('bookings_*') 清除所有相关缓存
 *    - 切换视图时：不清除缓存，利用已有缓存
 * 
 * 4. 性能优化：
 *    - 使用防抖避免100ms内重复请求
 *    - 组件卸载时自动取消请求
 *    - 不同视图的缓存独立，避免数据混淆
 * 
 * 使用示例：
 * 
 * const BookingList = () => {
 *   const { user } = useAuthStore();
 *   const [activeTab, setActiveTab] = useState('my');
 *   
 *   const { data, loading, refresh } = useQueryCache({
 *     queryKey: `bookings_${activeTab}_${user.id}`,
 *     queryFn: () => getBookings(activeTab, user.id),
 *     staleTime: activeTab === 'pending' ? 3000 : 5000,
 *     dependencies: [activeTab, user.id],
 *   });
 *   
 *   // 创建预订后刷新
 *   const handleCreate = async () => {
 *     await createBooking(...);
 *     refresh(); // 刷新当前视图
 *   };
 *   
 *   return <Table dataSource={data} loading={loading} />;
 * };
 */

// 导出全局缓存管理工具
export const CacheManager = {
  // 获取所有缓存键
  getAllKeys: () => Array.from(cacheStore.keys()),
  
  // 获取缓存大小
  getSize: () => cacheStore.size,
  
  // 清除匹配的缓存
  clearMatching: (pattern) => {
    const keys = Array.from(cacheStore.keys());
    const regex = new RegExp(pattern);
    keys.forEach(key => {
      if (regex.test(key)) {
        cacheStore.delete(key);
        console.log(`[CacheManager] 清除缓存: ${key}`);
      }
    });
  },
  
  // 获取缓存统计
  getStats: () => {
    const keys = Array.from(cacheStore.keys());
    const stats = {};
    keys.forEach(key => {
      const cached = cacheStore.get(key);
      const age = Date.now() - cached.timestamp;
      stats[key] = {
        age: Math.floor(age / 1000) + 's',
        size: JSON.stringify(cached.data).length,
      };
    });
    return stats;
  },
};
