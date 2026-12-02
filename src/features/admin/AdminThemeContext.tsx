import React, { createContext, useContext, useState } from 'react';

export type AdminThemeMode = 'light' | 'dark';

interface AdminThemeContextType {
  theme: AdminThemeMode;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (mode: AdminThemeMode) => void;
  cardClass: string;
  subCardClass: string;
  inputClass: string;
  textHeadingClass: string;
  textMutedClass: string;
  accentTextClass: string;
  iconBadgeClass: string;
}

const AdminThemeContext = createContext<AdminThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = 'AMERTA_ADMIN_THEME';

export const AdminThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<AdminThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // fallback
    }
    return 'light';
  });

  const setTheme = (mode: AdminThemeMode) => {
    setThemeState(mode);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // ignore
    }
  };

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
  };

  const isDark = theme === 'dark';

  const cardClass = isDark
    ? 'bg-[#241B18] border-[#715C47]/40 text-[#FBFAF7] shadow-xs'
    : 'bg-[#FFFFFF] border-[#D7CEBD] text-[#301813] shadow-xs';

  const subCardClass = isDark
    ? 'bg-[#1A1412] border-[#715C47]/30 text-[#FBFAF7]'
    : 'bg-[#FAF7F2] border-[#E8E3DF] text-[#301813]';

  const inputClass = isDark
    ? 'bg-[#1A1412] border-[#715C47]/40 text-[#FBFAF7] placeholder:text-[#9B8C79] focus:outline-none focus:border-[#D7CEBD]'
    : 'bg-[#FAF7F2] border-[#D7CEBD] text-[#301813] placeholder:text-[#9B8C79] focus:outline-none focus:border-[#552E22] focus:bg-white';

  const textHeadingClass = isDark ? 'text-[#FBFAF7]' : 'text-[#301813]';
  const textMutedClass = isDark ? 'text-[#9B8C79]' : 'text-[#715C47]';
  const accentTextClass = isDark ? 'text-[#D7CEBD]' : 'text-[#552E22]';
  const iconBadgeClass = isDark
    ? 'bg-[#1A1412] border-[#715C47]/40 text-[#D7CEBD]'
    : 'bg-[#F4EFE6] border-[#9B8C79]/30 text-[#552E22]';

  return (
    <AdminThemeContext.Provider
      value={{
        theme,
        isDark,
        toggleTheme,
        setTheme,
        cardClass,
        subCardClass,
        inputClass,
        textHeadingClass,
        textMutedClass,
        accentTextClass,
        iconBadgeClass,
      }}
    >
      {children}
    </AdminThemeContext.Provider>
  );
};

export const useAdminTheme = (): AdminThemeContextType => {
  const context = useContext(AdminThemeContext);
  if (!context) {
    throw new Error('useAdminTheme must be used within an AdminThemeProvider');
  }
  return context;
};
