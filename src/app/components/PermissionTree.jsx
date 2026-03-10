import React, { useMemo } from 'react';
import { Tree, Input, Empty, Alert } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { PERMISSIONS } from '../common/permissions';

const { Search } = Input;

/**
 * 权限树组件
 * 支持权限的可视化展示、选择和搜索
 * 
 * @param {Array} checkedPermissions - 已选中的权限列表
 * @param {Function} onChange - 权限变化时的回调函数
 * @param {boolean} disabled - 是否禁用
 * @param {boolean} checkable - 是否显示复选框
 */
export const PermissionTree = ({ 
  checkedPermissions = [], 
  onChange, 
  disabled = false,
  checkable = true 
}) => {
  const [searchValue, setSearchValue] = React.useState('');
  const [expandedKeys, setExpandedKeys] = React.useState([]);
  const [autoExpandParent, setAutoExpandParent] = React.useState(true);

  // 权限分组配置
  const permissionGroups = useMemo(() => [
    {
      key: 'dashboard',
      title: '仪表盘',
      permissions: [
        { key: PERMISSIONS.DASHBOARD_VIEW, title: '查看仪表盘' },
      ],
    },
    {
      key: 'meetingRoom',
      title: '会议室管理',
      permissions: [
        { key: PERMISSIONS.MEETING_ROOM_VIEW, title: '查看会议室' },
        { key: PERMISSIONS.MEETING_ROOM_CREATE, title: '创建会议室' },
        { key: PERMISSIONS.MEETING_ROOM_EDIT, title: '编辑会议室' },
        { key: PERMISSIONS.MEETING_ROOM_DELETE, title: '删除会议室' },
      ],
    },
    {
      key: 'booking',
      title: '预订管理',
      permissions: [
        { key: PERMISSIONS.BOOKING_VIEW, title: '查看预订' },
        { key: PERMISSIONS.BOOKING_VIEW_ALL, title: '查看所有预订' },
        { key: PERMISSIONS.BOOKING_VIEW_OWN, title: '查看自己的预订' },
        { key: PERMISSIONS.BOOKING_CREATE, title: '创建预订' },
        { key: PERMISSIONS.BOOKING_CANCEL, title: '取消预订' },
        { key: PERMISSIONS.BOOKING_APPROVE, title: '审批预订' },
      ],
    },
    {
      key: 'member',
      title: '成员管理',
      permissions: [
        { key: PERMISSIONS.MEMBER_VIEW, title: '查看成员' },
        { key: PERMISSIONS.MEMBER_MANAGE, title: '管理成员' },
      ],
    },
    {
      key: 'billing',
      title: '账单管理',
      permissions: [
        { key: PERMISSIONS.BILLING_VIEW, title: '查看账单' },
        { key: PERMISSIONS.BILLING_EXPORT, title: '导出账单' },
        { key: PERMISSIONS.BILLING_RECHARGE, title: '充值' },
      ],
    },
    {
      key: 'role',
      title: '角色管理',
      permissions: [
        { key: PERMISSIONS.ROLE_VIEW, title: '查看角色' },
        { key: PERMISSIONS.ROLE_MANAGE, title: '管理角色' },
      ],
    },
    {
      key: 'enterprise',
      title: '企业设置',
      permissions: [
        { key: PERMISSIONS.ENTERPRISE_SETTINGS, title: '企业设置' },
      ],
    },
    {
      key: 'platform',
      title: '平台管理',
      permissions: [
        { key: PERMISSIONS.PLATFORM_MANAGE, title: '平台管理' },
      ],
    },
  ], []);

  // 构建树形数据
  const treeData = useMemo(() => {
    return permissionGroups.map(group => ({
      title: group.title,
      key: group.key,
      children: group.permissions.map(perm => ({
        title: perm.title,
        key: perm.key,
        isLeaf: true,
      })),
    }));
  }, [permissionGroups]);

  // 获取所有的key（用于搜索时展开）
  const getAllKeys = useMemo(() => {
    const keys = [];
    permissionGroups.forEach(group => {
      keys.push(group.key);
      group.permissions.forEach(perm => {
        keys.push(perm.key);
      });
    });
    return keys;
  }, [permissionGroups]);

  // 搜索过滤
  const filteredTreeData = useMemo(() => {
    if (!searchValue) return treeData;

    const filterTree = (data) => {
      return data.reduce((acc, node) => {
        const title = node.title.toLowerCase();
        const search = searchValue.toLowerCase();
        
        if (node.children) {
          const filteredChildren = filterTree(node.children);
          if (filteredChildren.length > 0 || title.includes(search)) {
            acc.push({
              ...node,
              children: filteredChildren,
            });
          }
        } else if (title.includes(search)) {
          acc.push(node);
        }
        
        return acc;
      }, []);
    };

    return filterTree(treeData);
  }, [treeData, searchValue]);

  // 搜索时自动展开
  React.useEffect(() => {
    if (searchValue) {
      const keys = [];
      permissionGroups.forEach(group => {
        const hasMatch = group.permissions.some(perm => 
          perm.title.toLowerCase().includes(searchValue.toLowerCase())
        );
        if (hasMatch || group.title.toLowerCase().includes(searchValue.toLowerCase())) {
          keys.push(group.key);
        }
      });
      setExpandedKeys(keys);
      setAutoExpandParent(true);
    } else {
      setExpandedKeys([]);
    }
  }, [searchValue, permissionGroups]);

  // 处理权限选择变化
  const handleCheck = (checkedKeysValue, info) => {
    // 过滤掉分组的key，只保留具体的权限key
    const leafKeys = checkedKeysValue.filter(key => {
      return !permissionGroups.some(group => group.key === key);
    });
    
    if (onChange) {
      onChange(leafKeys);
    }
  };

  // 处理展开/收起
  const handleExpand = (expandedKeysValue) => {
    setExpandedKeys(expandedKeysValue);
    setAutoExpandParent(false);
  };

  // 搜索
  const handleSearch = (e) => {
    setSearchValue(e.target.value);
  };

  return (
    <div className="permission-tree-container">
      <div className="mb-4">
        <Search
          placeholder="搜索权限..."
          prefix={<SearchOutlined />}
          allowClear
          onChange={handleSearch}
          style={{ marginBottom: 8 }}
        />
      </div>

      {filteredTreeData.length > 0 ? (
        <Tree
          checkable={checkable}
          disabled={disabled}
          checkedKeys={checkedPermissions}
          expandedKeys={expandedKeys}
          autoExpandParent={autoExpandParent}
          onExpand={handleExpand}
          onCheck={handleCheck}
          treeData={filteredTreeData}
          selectable={false}
          className="permission-tree"
        />
      ) : (
        <Empty description="没有匹配的权限" />
      )}

      {checkedPermissions.length > 0 && (
        <Alert
          message={`已选择 ${checkedPermissions.length} 个权限`}
          type="info"
          showIcon
          className="mt-4"
        />
      )}
    </div>
  );
};
