'use client';

import { ConfigProvider } from 'antd';
import enUS from 'antd/locale/en_US';
import ruRU from 'antd/locale/ru_RU';
import { StoreProvider } from './StoreProvider';
import { LocaleProvider, useLocale, ThemeProvider, useTheme } from '../hooks';
import type { ReactNode } from 'react';

function AntdConfigProvider({ children }: { children: ReactNode }) {
  const { locale } = useLocale();
  const { theme } = useTheme();

  const antdLocale = locale === 'ru' ? ruRU : enUS;

  return (
    <ConfigProvider theme={theme} locale={antdLocale}>
      {children}
    </ConfigProvider>
  );
}

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <StoreProvider>
      <ThemeProvider>
        <LocaleProvider>
          <AntdConfigProvider>{children}</AntdConfigProvider>
        </LocaleProvider>
      </ThemeProvider>
    </StoreProvider>
  );
}
