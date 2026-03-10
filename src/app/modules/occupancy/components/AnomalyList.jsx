import React from 'react';
import { List, Tag, Button, Empty, Tooltip } from 'antd';
import { 
  ClockCircleOutlined, 
  TeamOutlined, 
  StopOutlined,
  CloseOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { motion, AnimatePresence } from 'motion/react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

/**
 * 异常预警列表组件
 */
export const AnomalyList = ({ 
  anomalies, 
  onAnomalyClick, 
  onClear, 
  onClearAll 
}) => {
  // 异常类型配置
  const anomalyConfig = {
    overtime: {
      icon: <ClockCircleOutlined />,
      color: 'warning',
      label: '超时',
    },
    overcapacity: {
      icon: <TeamOutlined />,
      color: 'error',
      label: '超限',
    },
    noshow: {
      icon: <StopOutlined />,
      color: 'default',
      label: '无人',
    },
  };

  if (anomalies.length === 0) {
    return (
      <div style={{ padding: 24 }}>
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="暂无异常"
          style={{ margin: 0 }}
        />
      </div>
    );
  }

  return (
    <div>
      {/* 清空按钮 */}
      {anomalies.length > 0 && (
        <div style={{ 
          padding: '8px 16px', 
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          justifyContent: 'flex-end'
        }}>
          <Button 
            type="link" 
            size="small" 
            onClick={onClearAll}
            style={{ fontSize: 12 }}
          >
            清空全部
          </Button>
        </div>
      )}

      {/* 异常列表 */}
      <List
        dataSource={anomalies}
        style={{ maxHeight: 300, overflow: 'auto' }}
        renderItem={item => (
          <AnimatePresence key={item.id}>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              layout
            >
              <List.Item
                style={{ 
                  padding: '12px 16px',
                  cursor: 'pointer',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--hover-bg)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
                actions={[
                  <Tooltip title="查看位置" key="view">
                    <Button
                      type="text"
                      size="small"
                      icon={<EyeOutlined />}
                      onClick={(e) => {
                        e.stopPropagation();
                        onAnomalyClick(item);
                      }}
                    />
                  </Tooltip>,
                  <Tooltip title="清除" key="clear">
                    <Button
                      type="text"
                      size="small"
                      icon={<CloseOutlined />}
                      onClick={(e) => {
                        e.stopPropagation();
                        onClear(item.id);
                      }}
                      danger
                    />
                  </Tooltip>
                ]}
              >
                <List.Item.Meta
                  avatar={
                    <div style={{
                      width: 40,
                      height: 40,
                      borderRadius: 8,
                      background: `rgba(255, 77, 79, 0.1)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 18,
                      color: '#ff4d4f'
                    }}>
                      {anomalyConfig[item.type]?.icon}
                    </div>
                  }
                  title={
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 14, fontWeight: 500 }}>
                        {item.roomName}
                      </span>
                      <Tag color={anomalyConfig[item.type]?.color} style={{ margin: 0 }}>
                        {anomalyConfig[item.type]?.label}
                      </Tag>
                    </div>
                  }
                  description={
                    <div>
                      <div style={{ fontSize: 13, marginBottom: 4 }}>
                        {item.message}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                        {dayjs(item.timestamp).fromNow()}
                      </div>
                    </div>
                  }
                />
              </List.Item>
            </motion.div>
          </AnimatePresence>
        )}
      />
    </div>
  );
};
