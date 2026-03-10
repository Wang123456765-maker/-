import React from 'react';
import { Spin } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';

/**
 * 全局加载遮罩组件
 * 用于路由守卫验证、租户切换等场景
 * 
 * @param {boolean} visible - 是否显示遮罩
 * @param {string} message - 加载提示文案
 * @param {string} tip - 副标题提示
 */
export const GlobalLoadingOverlay = ({ 
  visible = false, 
  message = '加载中...', 
  tip = null 
}) => {
  if (!visible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div
        style={{
          textAlign: 'center',
          padding: 32,
          background: '#fff',
          borderRadius: 12,
          boxShadow: '0 4px 24px rgba(0, 0, 0, 0.12)',
          minWidth: 280,
        }}
      >
        <Spin
          indicator={
            <LoadingOutlined
              style={{
                fontSize: 48,
                color: '#1890ff',
              }}
              spin
            />
          }
        />
        <div
          style={{
            marginTop: 24,
            fontSize: 16,
            fontWeight: 500,
            color: '#262626',
          }}
        >
          {message}
        </div>
        {tip && (
          <div
            style={{
              marginTop: 8,
              fontSize: 14,
              color: '#8c8c8c',
            }}
          >
            {tip}
          </div>
        )}
      </div>
    </div>
  );
};
