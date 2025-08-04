import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { ConfigProvider, App as AntApp } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { getThemeByRole } from './config/theme';
import { router } from './routes';
import { tokenUtils, userUtils } from './utils/auth';
import 'dayjs/locale/zh-cn';
import './App.css';

function App() {
  // Get user from localStorage to apply theme
  const user = userUtils.getUser();
  const theme = getThemeByRole(user?.role);

  return (
    <ConfigProvider
      locale={zhCN}
      theme={theme}
    >
      <AntApp>
        <RouterProvider router={router} />
      </AntApp>
    </ConfigProvider>
  );
}

export default App;