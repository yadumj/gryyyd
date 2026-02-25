import { createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import { HomeWrapper } from './components/HomeWrapper';
import { LogsWrapper } from './components/LogsWrapper';
import { ProgressWrapper } from './components/ProgressWrapper';
import { SettingsWrapper } from './components/SettingsWrapper';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: HomeWrapper },
      { path: 'logs', Component: LogsWrapper },
      { path: 'progress', Component: ProgressWrapper },
      { path: 'settings', Component: SettingsWrapper },
    ],
  },
]);