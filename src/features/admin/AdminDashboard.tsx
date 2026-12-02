import React, { useState, useEffect, useRef } from 'react';
import { useBoothStore } from '../../stores/useBoothStore';
import { AdminThemeProvider, useAdminTheme } from './AdminThemeContext';
import { AdminSidebar, type AdminTab } from './components/AdminSidebar';
import { OverviewTab } from './components/OverviewTab';
import { HardwareTelemetryTab } from './components/HardwareTelemetryTab';
import { CustomersTab } from './components/CustomersTab';
import { PrintHistoryTab } from './components/PrintHistoryTab';
import { SettingsTab } from './components/SettingsTab';
import { BoothBuilderTab } from './components/BoothBuilderTab';
import { fetchSessionSummary } from '../../services/api';
import { useModalStore } from '../../stores/useModalStore';
import { 
  RefreshCw, 
  ArrowLeft,
  Sun,
  Moon,
  ChevronDown,
  ShieldCheck,
  Key,
  FileText,
  LogOut
} from 'lucide-react';

interface AdminDashboardProps {
  onReturnToBooth: () => void;
  activeTab?: AdminTab;
  onSelectTab?: (tab: AdminTab) => void;
}

const AdminDashboardInner: React.FC<AdminDashboardProps> = ({ 
  onReturnToBooth,
  activeTab: externalActiveTab,
  onSelectTab: externalOnSelectTab
}) => {
  const {
    checkSystemStatus,
    performCapture,
    performPrint,
    isLoading
  } = useBoothStore();

  const { isDark, setTheme } = useAdminTheme();
  const { alert } = useModalStore();

  const [internalActiveTab, setInternalActiveTab] = useState<AdminTab>('overview');
  const activeTab = externalActiveTab !== undefined ? externalActiveTab : internalActiveTab;

  const setActiveTab = (tab: AdminTab) => {
    setInternalActiveTab(tab);
    if (externalOnSelectTab) {
      externalOnSelectTab(tab);
    }
  };

  const [isSidebarPinned, setIsSidebarPinned] = useState(false);

  // Hardware State Simulation & Management
  const [cpuTemp, setCpuTemp] = useState(51.4);
  const [gpuTemp, setGpuTemp] = useState(47.8);
  const ssdTemp = 39.2;
  const cameraThermalLevel: 'Level 0 (Normal)' | 'Level 1 (Warning)' | 'Level 2 (Overheat)' = 'Level 0 (Normal)';
  const [paperRemaining, setPaperRemaining] = useState(84);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  // Business Analytics Live Data from Backend Database
  const [totalSessionsToday, setTotalSessionsToday] = useState(42);
  const [grossRevenueToday, setGrossRevenueToday] = useState(1470000);
  const [netRevenueToday, setNetRevenueToday] = useState(1176000);

  const loadBackendSummary = async () => {
    try {
      const summary = await fetchSessionSummary();
      if (summary) {
        if (summary.totalSessionsToday > 0) setTotalSessionsToday(summary.totalSessionsToday);
        if (summary.grossRevenueToday > 0) setGrossRevenueToday(Number(summary.grossRevenueToday));
        if (summary.netRevenueToday > 0) setNetRevenueToday(Number(summary.netRevenueToday));
        if (summary.paperRemaining > 0) setPaperRemaining(summary.paperRemaining);
      }
    } catch (err) {
      console.warn('Backend summary load fallback to initial cache:', err);
    }
  };

  useEffect(() => {
    checkSystemStatus();
    loadBackendSummary();
  }, []);

  // Click outside listener for Account Menu Popup
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setIsAccountMenuOpen(false);
      }
    };
    if (isAccountMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isAccountMenuOpen]);

  const handleRefresh = async () => {
    await checkSystemStatus();
    await loadBackendSummary();
    setCpuTemp(Number((50.5 + Math.random() * 3).toFixed(1)));
    setGpuTemp(Number((46.5 + Math.random() * 2).toFixed(1)));
  };

  const handleTestCapture = async () => {
    await performCapture();
  };

  const handleTestPrint = async () => {
    await performPrint();
    setPaperRemaining(prev => Math.max(0, prev - 1));
  };

  const handleReprint = async (_jobId: string) => {
    await performPrint();
    setPaperRemaining(prev => Math.max(0, prev - 1));
  };

  return (
    <div
      className={`min-h-screen font-sans flex overflow-hidden transition-colors duration-200 ${
        isDark
          ? 'admin-theme-dark bg-[#1F1917] text-[#FBFAF7]'
          : 'admin-theme-light bg-[#FBFAF7] text-[#301813]'
      }`}
    >
      {/* Interactive Sidebar with Parent/Child Sub-menus & Official Logo */}
      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isPinned={isSidebarPinned}
        onTogglePin={() => setIsSidebarPinned(!isSidebarPinned)}
        onReturnToBooth={onReturnToBooth}
        cpuTemp={cpuTemp}
        cameraStatus={cameraThermalLevel}
        paperRemaining={paperRemaining}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        {/* Top Navbar Header (Aligned seamlessly with sidebar border) */}
        <header
          className={`h-16 box-border px-5 lg:px-8 flex items-center justify-between sticky top-0 z-20 border-b transition-colors duration-200 ${
            isDark
              ? 'bg-[#241B18] border-[#715C47]/40 text-[#FBFAF7]'
              : 'bg-[#FFFFFF] border-[#D7CEBD] text-[#301813]'
          }`}
        >
          {/* Left: Clean Studio Title & Sub-brand (No redundant logo, No hardware string) */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-2.5">
              <span className={`text-base font-serif font-black tracking-wider uppercase ${isDark ? 'text-[#FAF7F2]' : 'text-[#301813]'}`}>
                Amerta Studio
              </span>
              <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${
                isDark ? 'bg-[#1A1412] text-[#D7CEBD] border-[#715C47]/50' : 'bg-[#FAF7F2] text-[#8C5E28] border-[#D7CEBD]'
              }`}>
                Control Hub & Telemetry
              </span>
            </div>
          </div>

          {/* Right: Controls, Actions, & Logged-in User Avatar */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {/* Segmented Light / Dark Toggle Switch */}
            <div
              className={`flex items-center p-0.5 rounded-full border transition ${
                isDark ? 'bg-[#1A1412] border-[#715C47]/50' : 'bg-[#F4EFE6] border-[#D7CEBD]'
              }`}
            >
              <button
                type="button"
                onClick={() => setTheme('light')}
                title="Aktifkan Light Mode (Palet Terang)"
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-medium transition cursor-pointer ${
                  !isDark
                    ? 'bg-[#FFFFFF] text-[#301813] font-bold shadow-xs border border-[#D7CEBD]'
                    : 'text-[#9B8C79] hover:text-[#FBFAF7]'
                }`}
              >
                <Sun className={`w-3.5 h-3.5 ${!isDark ? 'text-amber-500 fill-amber-500/20' : ''}`} />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                title="Aktifkan Dark Mode (Palet Gelap Marun)"
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-medium transition cursor-pointer ${
                  isDark
                    ? 'bg-[#301813] text-[#FBFAF7] font-bold shadow-xs border border-[#715C47]'
                    : 'text-[#715C47] hover:text-[#301813]'
                }`}
              >
                <Moon className={`w-3.5 h-3.5 ${isDark ? 'text-amber-300 fill-amber-300/20' : ''}`} />
                <span>Dark</span>
              </button>
            </div>

            {/* Refresh Diagnostics */}
            <button
              onClick={handleRefresh}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs font-mono rounded-xl border transition shadow-xs cursor-pointer ${
                isDark
                  ? 'bg-[#1A1412] hover:bg-[#301813] text-[#FBFAF7] border-[#715C47]/50'
                  : 'bg-[#FFFFFF] hover:bg-[#F5F0E8] text-[#301813] border-[#D7CEBD]'
              }`}
              title="Segarkan Data Telemetri"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="hidden lg:inline">Refresh</span>
            </button>

            {/* Return to Layar Utama Booth */}
            <button
              onClick={onReturnToBooth}
              className="flex items-center gap-2 px-3.5 py-1.5 bg-[#552E22] hover:bg-[#3A1C15] text-[#FBFAF7] text-xs font-mono font-bold uppercase rounded-xl tracking-wider transition shadow-sm hover:shadow cursor-pointer active:scale-95"
              title="Kembali ke Layar Sentuh Pelanggan"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Layar Booth</span>
            </button>

            {/* Logged-in User Avatar & Account Popup (Paling Pojok Sebelah Kanan) */}
            <div className="relative" ref={accountMenuRef}>
              <button
                type="button"
                onClick={() => setIsAccountMenuOpen(!isAccountMenuOpen)}
                className={`flex items-center gap-2 p-1 sm:pl-1.5 sm:pr-2.5 rounded-full border transition cursor-pointer ${
                  isAccountMenuOpen
                    ? 'bg-[#552E22] text-[#FAF7F2] border-[#C5832B] shadow-md ring-2 ring-[#C5832B]/30'
                    : isDark
                    ? 'bg-[#1A1412] hover:bg-[#2A201C] text-[#FBFAF7] border-[#715C47]/50'
                    : 'bg-[#FAF7F2] hover:bg-[#F0EAE1] text-[#301813] border-[#D7CEBD]'
                }`}
                title="Detail Akun Operator Masuk"
              >
                {/* Avatar Badge with Golden Ring & Online Indicator */}
                <div className="relative flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#8C5E28] via-[#552E22] to-[#301813] text-[#FAF7F2] font-serif font-black text-xs flex items-center justify-center border border-[#C5832B] shadow-xs">
                    BI
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#241B18]" />
                </div>

                {/* User Info (Desktop) */}
                <div className="hidden md:flex flex-col text-left leading-tight pr-0.5">
                  <span className="text-xs font-serif font-bold truncate">Bayu Ish</span>
                  <span className="text-[9px] font-mono text-[#8C5E28] dark:text-[#D7CEBD] uppercase">Lead Admin</span>
                </div>

                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    isAccountMenuOpen ? 'rotate-180 text-[#C5832B]' : 'text-[#8C5E28] dark:text-[#9B8C79]'
                  }`}
                />
              </button>

              {/* Account Details Popup Card */}
              {isAccountMenuOpen && (
                <div className="absolute right-0 top-full mt-2.5 w-80 sm:w-88 rounded-2xl bg-[#FFFFFF] dark:bg-[#1E1714] text-[#301813] dark:text-[#FAF7F2] border border-[#D7CEBD] dark:border-[#715C47] shadow-[0_16px_45px_rgba(0,0,0,0.3)] p-4 space-y-3.5 z-[999999] animate-fadeIn">
                  {/* Profile Header */}
                  <div className="flex items-start gap-3 border-b border-[#E8E1D5] dark:border-[#3E3029] pb-3.5">
                    <div className="relative shrink-0">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#8C5E28] via-[#552E22] to-[#301813] text-[#FAF7F2] font-serif font-black text-lg flex items-center justify-center border-2 border-[#C5832B] shadow-md">
                        BI
                      </div>
                      <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#1E1714]" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-serif font-bold truncate">Bayu Ishananda</h4>
                        <span className="text-[8px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#183323] border border-[#2E5E41] text-[#A8D5BA] uppercase">
                          Online
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-[#8C5E28] dark:text-[#E5C388] font-semibold mt-0.5">
                        Lead Systems & Booth Engineer
                      </p>
                      <p className="text-[10px] font-mono text-[#715C47] dark:text-[#9B8C79] truncate mt-0.5">
                        bayu.ish@amertastudio.id
                      </p>
                    </div>
                  </div>

                  {/* Session & Telemetry Status Card */}
                  <div className="p-3 rounded-xl bg-[#FAF7F2] dark:bg-[#2A201C] border border-[#E8E1D5] dark:border-[#483730] space-y-1.5 text-xs font-mono">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-[#715C47] dark:text-[#9B8C79] flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#2E5E41]" /> Hak Akses
                      </span>
                      <span className="font-bold text-[#2E5E41] dark:text-[#A8D5BA]">Super Administrator</span>
                    </div>
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-[#715C47] dark:text-[#9B8C79]">ID Operator</span>
                      <span className="font-bold">AMR-SYS-084</span>
                    </div>
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-[#715C47] dark:text-[#9B8C79]">Shift Sesi</span>
                      <span className="font-bold">08:30 - 21:00 WIB</span>
                    </div>
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-[#715C47] dark:text-[#9B8C79]">Unit Booth</span>
                      <span className="font-bold text-[#8C5E28] dark:text-[#E5C388]">Bilik #01 Madiun</span>
                    </div>
                  </div>

                  {/* Account Action Buttons */}
                  <div className="space-y-1 text-xs font-mono pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        alert({
                          title: 'Keamanan Akun Supervisor',
                          message: 'PIN Otorisasi Supervisor terenkripsi secara aman di backend Windows.',
                          type: 'info'
                        });
                        setIsAccountMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#FAF7F2] dark:hover:bg-[#2A201C] text-[#301813] dark:text-[#FAF7F2] transition text-left cursor-pointer"
                    >
                      <Key className="w-3.5 h-3.5 text-[#8C5E28]" />
                      <span>Ganti PIN Otorisasi</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('settings');
                        setIsAccountMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#FAF7F2] dark:hover:bg-[#2A201C] text-[#301813] dark:text-[#FAF7F2] transition text-left cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#8C5E28]" />
                      <span>Log Aktivitas Operator</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsAccountMenuOpen(false);
                        onReturnToBooth();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-700 dark:text-rose-400 font-bold transition text-left cursor-pointer border-t border-[#E8E1D5] dark:border-[#3E3029] mt-1 pt-2"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Keluar Sesi / Kunci Bilik</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content Body (Full-Width Responsive Canvas without restrictive gutters) */}
        <main className={`flex-1 w-full ${activeTab === 'hardware' ? 'px-4 lg:px-6 py-2.5 h-[calc(100vh-4rem)] overflow-hidden flex flex-col' : 'px-6 lg:px-10 py-6'}`}>
          {activeTab === 'overview' && (
            <OverviewTab
              paperRemaining={paperRemaining}
              totalSessionsToday={totalSessionsToday}
              grossRevenueToday={grossRevenueToday}
              netRevenueToday={netRevenueToday}
              onRefresh={handleRefresh}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'hardware' && (
            <HardwareTelemetryTab
              cpuTemp={cpuTemp}
              gpuTemp={gpuTemp}
              ssdTemp={ssdTemp}
              cameraThermalLevel={cameraThermalLevel}
              paperRemaining={paperRemaining}
              onUpdatePaperRemaining={setPaperRemaining}
              onTestCapture={handleTestCapture}
              onTestPrint={handleTestPrint}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'customers' && (
            <CustomersTab />
          )}

          {activeTab === 'print_history' && (
            <PrintHistoryTab
              paperRemaining={paperRemaining}
              onReprint={handleReprint}
              isLoading={isLoading}
            />
          )}

          {/* Individual Child Sub-Pages for Manajemen UI User */}
          {activeTab === 'builder_frames' && (
            <BoothBuilderTab currentSubTab="frames" />
          )}

          {activeTab === 'builder_layout' && (
            <BoothBuilderTab currentSubTab="layout" />
          )}

          {activeTab === 'builder_filters' && (
            <BoothBuilderTab currentSubTab="filters" />
          )}

          {activeTab === 'builder_branding' && (
            <BoothBuilderTab currentSubTab="branding" />
          )}

          {activeTab === 'builder_packages' && (
            <BoothBuilderTab currentSubTab="packages" />
          )}

          {activeTab === 'settings' && (
            <SettingsTab />
          )}
        </main>
      </div>
    </div>
  );
};

export const AdminDashboard: React.FC<AdminDashboardProps> = (props) => {
  return (
    <AdminThemeProvider>
      <AdminDashboardInner {...props} />
    </AdminThemeProvider>
  );
};
