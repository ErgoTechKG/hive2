import type { ThemeConfig } from 'antd/es/config-provider/context';

export interface RoleThemeConfig {
  token: ThemeConfig['token'];
  name: string;
  description: string;
}

export const roleThemes: Record<string, RoleThemeConfig> = {
  professor: {
    name: '教授主题',
    description: '教授角色专属主题配色',
    token: {
      colorPrimary: '#1A73E8',  // 教授蓝
      borderRadius: 8,
      fontSize: 14,
    },
  },
  student: {
    name: '学生主题',
    description: '学生角色专属主题配色',
    token: {
      colorPrimary: '#4CAF50',  // 学生绿
      borderRadius: 8,
      fontSize: 14,
    },
  },
  secretary: {
    name: '秘书主题', 
    description: '科研秘书角色专属主题配色',
    token: {
      colorPrimary: '#7C4DFF',  // 秘书紫
      borderRadius: 8,
      fontSize: 14,
    },
  },
  leader: {
    name: '领导主题',
    description: '领导角色专属主题配色',
    token: {
      colorPrimary: '#FF9800',  // 领导金
      borderRadius: 8,
      fontSize: 14,
    },
  },
  default: {
    name: '默认主题',
    description: '系统默认主题配色',
    token: {
      colorPrimary: '#1890ff',
      borderRadius: 8,
      fontSize: 14,
    },
  },
};

export const getThemeByRole = (role?: string): RoleThemeConfig => {
  if (!role || !roleThemes[role]) {
    return roleThemes.default;
  }
  return roleThemes[role];
};