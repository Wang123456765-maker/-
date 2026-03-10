import React from 'react';
import { Button, Space, List, Badge, Empty, Tooltip } from 'antd';
import { 
  AimOutlined, 
  BorderOutlined, 
  ColumnHeightOutlined,
  ClearOutlined
} from '@ant-design/icons';

/**
 * 空间查询工具组件
 */
export const SpatialQueryTools = ({ 
  activeTool, 
  onToolChange, 
  queryResults,
  disabled 
}) => {
  const tools = [
    {
      key: 'nearby',
      label: '附近查找',
      icon: <AimOutlined />,
      description: '查找指定半径内的会议室',
      color: '#1890ff',
    },
    {
      key: 'selection',
      label: '框选查询',
      icon: <BorderOutlined />,
      description: '拖动框选区域内的会议室',
      color: '#52c41a',
    },
    {
      key: 'measure',
      label: '测距工具',
      icon: <ColumnHeightOutlined />,
      description: '测量地图上两点间的距离',
      color: '#faad14',
    },
  ];

  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      {/* 工具按钮 */}
      <Space direction="vertical" style={{ width: '100%' }} size="small">
        {tools.map(tool => (
          <Tooltip 
            key={tool.key} 
            title={disabled ? '请切换到楼层视图' : tool.description}
            placement="right"
          >
            <Button
              block
              type={activeTool === tool.key ? 'primary' : 'default'}
              icon={tool.icon}
              onClick={() => !disabled && onToolChange(tool.key)}
              disabled={disabled}
              style={{
                textAlign: 'left',
                borderColor: activeTool === tool.key ? tool.color : undefined,
                background: activeTool === tool.key ? tool.color : undefined,
              }}
            >
              {tool.label}
            </Button>
          </Tooltip>
        ))}
      </Space>

      {/* 查询结果 */}
      {queryResults && queryResults.length > 0 && (
        <div style={{
          marginTop: 12,
          padding: 12,
          background: 'rgba(24, 144, 255, 0.05)',
          borderRadius: 6,
          border: '1px solid rgba(24, 144, 255, 0.2)'
        }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8
          }}>
            <span style={{ fontSize: 13, fontWeight: 500 }}>
              查询结果
            </span>
            <Badge count={queryResults.length} style={{ backgroundColor: '#1890ff' }} />
          </div>

          <List
            size="small"
            dataSource={queryResults.slice(0, 5)}
            renderItem={roomId => (
              <List.Item style={{ padding: '4px 0', fontSize: 12 }}>
                会议室 {roomId}
              </List.Item>
            )}
          />

          {queryResults.length > 5 && (
            <div style={{ 
              fontSize: 11, 
              color: 'var(--text-secondary)', 
              marginTop: 4,
              textAlign: 'center'
            }}>
              还有 {queryResults.length - 5} 个结果...
            </div>
          )}
        </div>
      )}

      {/* 重置按钮 */}
      {(activeTool || (queryResults && queryResults.length > 0)) && (
        <Button
          block
          size="small"
          icon={<ClearOutlined />}
          onClick={() => {
            onToolChange(null);
            // 清空结果需要外部处理
          }}
        >
          清除工具
        </Button>
      )}

      {/* 空状态提示 */}
      {!activeTool && (!queryResults || queryResults.length === 0) && (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              {disabled ? '请先切换到楼层视图' : '选择工具开始查询'}
            </span>
          }
        />
      )}
    </Space>
  );
};
