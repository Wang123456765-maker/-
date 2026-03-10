import React, { useState, useEffect, forwardRef } from 'react';
import { TreeSelect, Select, Space, Tag, Checkbox, Divider } from 'antd';
import { UserOutlined, TeamOutlined } from '@ant-design/icons';

/**
 * 参会人/部门级联选择器
 * 
 * 功能：
 * - 部门树形选择
 * - 成员多选
 * - 联动过滤：选择部门后，成员列表自动筛选该部门下的成员
 * - 包含子部门选项
 */
export const OrgCascader = forwardRef(({ 
  value, 
  onChange, 
  placeholder = "选择参会人",
  style = { width: '100%' }
}, ref) => {
  const [selectedDepts, setSelectedDepts] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [includeSubDepts, setIncludeSubDepts] = useState(true);

  // Mock 数据 - 部门树
  const departmentTree = [
    {
      value: 'dept-1',
      title: '技术部',
      key: 'dept-1',
      children: [
        { value: 'dept-1-1', title: '前端组', key: 'dept-1-1' },
        { value: 'dept-1-2', title: '后端组', key: 'dept-1-2' },
        { value: 'dept-1-3', title: '测试组', key: 'dept-1-3' },
      ],
    },
    {
      value: 'dept-2',
      title: '产品部',
      key: 'dept-2',
      children: [
        { value: 'dept-2-1', title: '设计组', key: 'dept-2-1' },
        { value: 'dept-2-2', title: '产品组', key: 'dept-2-2' },
      ],
    },
    {
      value: 'dept-3',
      title: '市场部',
      key: 'dept-3',
    },
  ];

  // Mock 数据 - 成员列表
  const allUsers = [
    { id: 'u1', name: '张三', deptId: 'dept-1-1', avatar: 'ZS' },
    { id: 'u2', name: '李四', deptId: 'dept-1-2', avatar: 'LS' },
    { id: 'u3', name: '王五', deptId: 'dept-2-1', avatar: 'WW' },
    { id: 'u4', name: '赵六', deptId: 'dept-2-2', avatar: 'ZL' },
    { id: 'u5', name: '田七', deptId: 'dept-3', avatar: 'TQ' },
    { id: 'u6', name: '钱八', deptId: 'dept-1-1', avatar: 'QB' },
    { id: 'u7', name: '孙九', deptId: 'dept-1-3', avatar: 'SJ' },
    { id: 'u8', name: '周十', deptId: 'dept-2-1', avatar: 'ZS' },
  ];

  // 根据选择的部门过滤成员
  const filteredUsers = allUsers.filter(user => {
    if (selectedDepts.length === 0) return true;
    
    // 如果包含子部门，需要检查父级关系（简化处理：只要部门ID前缀匹配或者直接匹配）
    if (includeSubDepts) {
      return selectedDepts.some(deptId => user.deptId.startsWith(deptId));
    }
    
    return selectedDepts.includes(user.deptId);
  });

  const handleDeptChange = (vals) => {
    setSelectedDepts(vals);
    // 重置不在过滤结果中的已选成员（可选）
    // const validUserIds = filteredUsers.map(u => u.id);
    // setSelectedUsers(prev => prev.filter(id => validUserIds.includes(id)));
  };

  const handleUserChange = (vals) => {
    setSelectedUsers(vals);
    onChange?.({
      departments: selectedDepts,
      users: vals,
      includeSubDepts
    });
  };

  return (
    <div className="org-cascader-container" style={style} ref={ref}>
      <Space orientation="vertical" style={{ width: '100%' }} size="small">
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <TreeSelect
            treeData={departmentTree}
            value={selectedDepts}
            onChange={handleDeptChange}
            treeCheckable
            placeholder="选择部门"
            multiple
            showCheckedStrategy={TreeSelect.SHOW_PARENT}
            style={{ flex: 1 }}
            maxTagCount="responsive"
            prefix={<TeamOutlined style={{ color: '#8c8c8c' }} />}
          />
          <Checkbox 
            checked={includeSubDepts} 
            onChange={e => setIncludeSubDepts(e.target.checked)}
            style={{ fontSize: 12, whiteSpace: 'nowrap' }}
          >
            含子部门
          </Checkbox>
        </div>
        
        <Select
          mode="multiple"
          value={selectedUsers}
          onChange={handleUserChange}
          placeholder={placeholder}
          style={{ width: '100%' }}
          maxTagCount="responsive"
          optionFilterProp="label"
          prefix={<UserOutlined style={{ color: '#8c8c8c' }} />}
        >
          {filteredUsers.map(user => (
            <Select.Option key={user.id} value={user.id} label={user.name}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{user.name}</span>
                <Tag size="small" style={{ fontSize: 10 }}>{user.deptId}</Tag>
              </div>
            </Select.Option>
          ))}
        </Select>
      </Space>
    </div>
  );
});

OrgCascader.displayName = 'OrgCascader';