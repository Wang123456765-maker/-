import React from 'react';
import { Result, Button } from 'antd';
import { useNavigate } from 'react-router';
import { HomeOutlined } from '@ant-design/icons';

/**
 * 404 Not Found 页面
 * 当用户访问不存在的页面时显示
 */
export const NotFound404 = () => {
  const navigate = useNavigate();

  const handleBackHome = () => {
    navigate('/dashboard');
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: '#f0f2f5',
      }}
    >
      <Result
        status="404"
        title="404"
        subTitle="抱歉，您访问的页面不存在。"
        extra={
          <Button type="primary" icon={<HomeOutlined />} onClick={handleBackHome}>
            回到首页
          </Button>
        }
      />
    </div>
  );
};
