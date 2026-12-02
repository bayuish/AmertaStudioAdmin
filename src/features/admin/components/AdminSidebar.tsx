import React, { useState } from 'react';
import {
  LayoutDashboard,
  Cpu,
  Users,
  Printer,
  Settings,
  ArrowLeft,
  Camera,
  Layers,
  Sparkles,
  Pin,
  PinOff,
  Layout,
  Palette,
  Type,
  Tag,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { useAdminTheme } from '../AdminThemeContext';

export type AdminTab =
  | 'overview'
  | 'hardware'
  | 'customers'
  | 'print_history'
  | 'builder_frames'
  | 'builder_layout'
  | 'builder_filters'
  | 'builder_branding'
  | 'builder_packages'
  | 'settings';

interface AdminSidebarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  isPinned: boolean;
  onTogglePin: () => void;
  onReturnToBooth: () => void;
  cpuTemp?: number;
  cameraStatus?: string;
  paperRemaining: number;
}

interface NavGroup {
  id?: AdminTab;
  label: string;
  icon: React.ElementType;
  badge?: string;
  children?: {
    id: AdminTab;
    label: string;
    icon: React.ElementType;
    badge?: string;
  }[];
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  onSelectTab,
  isPinned,
  onTogglePin,
  onReturnToBooth,
  cpuTemp = 51.4,
  cameraStatus = 'Level 0 (Normal)',
  paperRemaining = 84,
}) => {
  const { isDark } = useAdminTheme();
  const [isHovered, setIsHovered] = useState(false);

  // State untuk melipat/membuka parent group "Manajemen UI User"
  const [isUserUiOpen, setIsUserUiOpen] = useState(true);

  const isExpanded = isPinned || isHovered;

  const isChildActive = [
    'builder_frames',
    'builder_layout',
    'builder_filters',
    'builder_branding',
    'builder_packages'
  ].includes(activeTab);

  const navGroups: NavGroup[] = [
    { id: 'overview', label: 'Ikhtisar & Omset', icon: LayoutDashboard },
    { id: 'hardware', label: 'Device Monitoring', icon: Cpu, badge: `${cpuTemp}°C` },
    { id: 'customers', label: 'Data Pelanggan', icon: Users },
    { id: 'print_history', label: 'Riwayat Cetak', icon: Printer, badge: `${paperRemaining}` },
    {
      label: 'Manajemen UI User',
      icon: Sparkles,
      badge: 'CMS',
      children: [
        { id: 'builder_frames', label: 'Frame & Slot Foto', icon: Layers },
        { id: 'builder_layout', label: 'Layout & Alur Layar', icon: Layout },
        { id: 'builder_filters', label: 'Studio Filter Foto', icon: Palette },
        { id: 'builder_branding', label: 'Teks & Masthead Koran', icon: Type },
        { id: 'builder_packages', label: 'Paket & Harga', icon: Tag },
      ]
    },
    { id: 'settings', label: 'Pengaturan Studio', icon: Settings },
  ];

  return (
    <div
      className="relative shrink-0 z-[99999] select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        if (!isPinned) {
          onTogglePin();
        }
      }}
    >
      {/* Structural Spacer (Tracks isExpanded so Header Content Shifts and is Never Covered) */}
      <div
        className={`h-screen transition-[width] duration-300 ease-in-out shrink-0 ${
          isExpanded ? 'w-72' : 'w-[76px]'
        }`}
      />

      {/* Actual Sidebar Drawer */}
      <aside
        className={`fixed top-0 left-0 bottom-0 h-screen flex flex-col justify-between transition-all duration-300 ease-out border-r z-[99999] ${
          isExpanded ? 'w-72 shadow-2xl' : 'w-[76px] shadow-sm'
        } ${
          isDark
            ? 'bg-[#241B18] border-[#715C47]/40 text-[#FBFAF7]'
            : 'bg-[#FFFFFF] border-[#D7CEBD] text-[#301813]'
        }`}
      >
        {/* Top Header Section with Official Amerta Logo (Unclipped in all states) */}
        <div>
          <div
            className={`h-16 box-border px-3.5 border-b flex items-center justify-between transition-colors ${
              isDark ? 'border-[#715C47]/40' : 'border-[#D7CEBD]'
            }`}
          >
            {/* Logo Image & Sub-brand (Unclipped & Proportionally Scaled) */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`rounded-xl flex items-center justify-center shrink-0 border transition-all ${
                  isExpanded ? 'px-2 py-1 bg-[#FAF7F2] dark:bg-[#1A1412] border-[#D7CEBD] dark:border-[#715C47]/60' : 'w-11 h-10 p-1 bg-[#FAF7F2] dark:bg-[#1A1412] border-[#D7CEBD] dark:border-[#715C47]/60'
                }`}
              >
                <img
                  src="/assets/LogoAmerta.png"
                  alt="Amerta Studio Logo"
                  className={`${
                    isExpanded ? 'h-7 max-w-[120px]' : 'h-5 max-w-[38px]'
                  } w-auto object-contain transition-all select-none`}
                />
              </div>

              {isExpanded && (
                <div className="min-w-0 animate-fadeIn">
                  <p
                    className={`text-[10px] font-mono font-bold tracking-widest uppercase truncate ${
                      isDark ? 'text-[#9B8C79]' : 'text-[#552E22]'
                    }`}
                  >
                    by JGK System
                  </p>
                  <p
                    className={`text-[9px] font-mono tracking-wider uppercase truncate mt-0.5 ${
                      isDark ? 'text-[#9B8C79]/80' : 'text-[#715C47]'
                    }`}
                  >
                    Control Hub & Telemetry
                  </p>
                </div>
              )}
            </div>

            {/* Pin / Lock Toggle Button */}
            {isExpanded && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onTogglePin();
                }}
                title={
                  isPinned
                    ? 'Sidebar Terkunci (Klik untuk lepas)'
                    : 'Kunci Sidebar (Klik agar tetap terbuka)'
                }
                className={`p-1.5 rounded-lg border text-xs transition ${
                  isPinned
                    ? isDark
                      ? 'bg-[#1A1412] text-[#D7CEBD] border-[#715C47]'
                      : 'bg-[#F4EFE6] text-[#552E22] border-[#9B8C79] shadow-xs'
                    : isDark
                      ? 'text-[#9B8C79] hover:text-[#FBFAF7] border-transparent hover:border-[#715C47]/40'
                      : 'text-[#715C47] hover:text-[#301813] border-transparent hover:border-[#D7CEBD]'
                }`}
              >
                {isPinned ? <Pin className="w-4 h-4" /> : <PinOff className="w-4 h-4" />}
              </button>
            )}
          </div>

          {/* Navigation Items (Supporting Parent & Child Indented Sub-menus) */}
          <nav className="p-3 space-y-1.5 overflow-y-auto max-h-[calc(100vh-180px)]">
            {navGroups.map((group, idx) => {
              const Icon = group.icon;

              // Top-level item without children
              if (!group.children && group.id) {
                const isActive = activeTab === group.id;
                return (
                  <button
                    key={group.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectTab(group.id!);
                    }}
                    title={!isExpanded ? group.label : undefined}
                    className={`w-full flex items-center rounded-xl text-xs font-mono font-medium tracking-wide transition-all ${
                      isExpanded
                        ? 'justify-between px-3.5 py-2.5'
                        : 'justify-center w-11 h-11 mx-auto p-0'
                    } ${
                      isActive
                        ? isDark
                          ? 'bg-[#1A1412] text-[#FBFAF7] font-bold border border-[#715C47] shadow-xs'
                          : 'bg-[#F4EFE6] text-[#301813] font-bold border border-[#9B8C79]/80 shadow-xs'
                        : isDark
                          ? 'text-[#9B8C79] hover:text-[#FBFAF7] hover:bg-[#1A1412]/60 border border-transparent'
                          : 'text-[#715C47] hover:text-[#301813] hover:bg-[#FAF7F2] border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          isActive
                            ? isDark
                              ? 'text-[#D7CEBD]'
                              : 'text-[#552E22]'
                            : isDark
                              ? 'text-[#9B8C79]'
                              : 'text-[#715C47]'
                        }`}
                      />
                      {isExpanded && <span className="truncate">{group.label}</span>}
                    </div>

                    {isExpanded && group.badge && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold shadow-xs border ${
                          isDark
                            ? 'bg-[#1A1412] border-[#715C47] text-[#D7CEBD]'
                            : 'bg-[#FFFFFF] border-[#D7CEBD] text-[#552E22]'
                        }`}
                      >
                        {group.badge}
                      </span>
                    )}
                  </button>
                );
              }

              // Parent Group with Child Items (e.g., Manajemen UI User)
              if (group.children) {
                const isGroupActive = isChildActive;
                return (
                  <div key={idx} className="space-y-1">
                    {/* Parent Header */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsUserUiOpen(!isUserUiOpen);
                        if (!isChildActive && group.children && group.children[0]) {
                          onSelectTab(group.children[0].id);
                        }
                      }}
                      title={!isExpanded ? group.label : undefined}
                      className={`w-full flex items-center rounded-xl text-xs font-mono font-medium tracking-wide transition-all ${
                        isExpanded
                          ? 'justify-between px-3.5 py-2.5'
                          : 'justify-center w-11 h-11 mx-auto p-0'
                      } ${
                        isGroupActive
                          ? isDark
                            ? 'bg-[#1A1412]/80 text-[#FBFAF7] font-bold border border-[#715C47]/70'
                            : 'bg-[#F4EFE6]/80 text-[#301813] font-bold border border-[#9B8C79]/60'
                          : isDark
                            ? 'text-[#9B8C79] hover:text-[#FBFAF7] hover:bg-[#1A1412]/40'
                            : 'text-[#715C47] hover:text-[#301813] hover:bg-[#FAF7F2]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isGroupActive
                              ? isDark ? 'text-[#D7CEBD]' : 'text-[#552E22]'
                              : isDark ? 'text-[#9B8C79]' : 'text-[#715C47]'
                          }`}
                        />
                        {isExpanded && <span className="truncate">{group.label}</span>}
                      </div>

                      {isExpanded && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          {group.badge && (
                            <span
                              className={`text-[9px] px-1.5 py-0.5 rounded font-bold border ${
                                isDark
                                  ? 'bg-[#1A1412] border-[#715C47] text-[#D7CEBD]'
                                  : 'bg-[#552E22] border-[#552E22] text-[#FBFAF7]'
                              }`}
                            >
                              {group.badge}
                            </span>
                          )}
                          {isUserUiOpen ? (
                            <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5 opacity-70" />
                          )}
                        </div>
                      )}
                    </button>

                    {/* Sub-menu Children list (Anak-anak dari Manajemen UI User) */}
                    {isExpanded && isUserUiOpen && (
                      <div className="pl-4 pr-1 space-y-1 border-l-2 ml-4 border-[#D7CEBD]/50 dark:border-[#715C47]/40 py-1">
                        {group.children.map((child) => {
                          const ChildIcon = child.icon;
                          const isSubActive = activeTab === child.id;
                          return (
                            <button
                              key={child.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectTab(child.id);
                              }}
                              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[11px] font-mono transition-all ${
                                isSubActive
                                  ? isDark
                                    ? 'bg-[#552E22] text-[#FBFAF7] font-bold shadow-xs'
                                    : 'bg-[#552E22] text-[#FBFAF7] font-bold shadow-xs'
                                  : isDark
                                    ? 'text-[#9B8C79] hover:text-[#FBFAF7] hover:bg-[#1A1412]'
                                    : 'text-[#715C47] hover:text-[#301813] hover:bg-[#F4EFE6]'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <ChildIcon className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">{child.label}</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              return null;
            })}
          </nav>
        </div>

        {/* Bottom Section: Telemetry & Return to Studio UI */}
        <div
          className={`p-3 border-t transition-colors space-y-3 ${
            isDark ? 'border-[#715C47]/40' : 'border-[#D7CEBD]'
          }`}
        >
          {/* Expanded Hardware Telemetry Snapshot */}
          {isExpanded && (
            <div
              className={`p-3 rounded-xl border space-y-2 animate-fadeIn ${
                isDark ? 'bg-[#1A1412] border-[#715C47]/40' : 'bg-[#FAF7F2] border-[#D7CEBD]'
              }`}
            >
              <div
                className={`flex items-center justify-between text-[11px] font-mono ${
                  isDark ? 'text-[#9B8C79]' : 'text-[#715C47]'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5" /> Mini PC
                </span>
                <span className={`font-bold ${isDark ? 'text-[#FBFAF7]' : 'text-[#301813]'}`}>
                  {cpuTemp}°C
                </span>
              </div>
              <div
                className={`flex items-center justify-between text-[11px] font-mono ${
                  isDark ? 'text-[#9B8C79]' : 'text-[#715C47]'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5" /> Canon 200D
                </span>
                <span className="text-emerald-600 text-[10px] font-bold">{cameraStatus}</span>
              </div>
              <div
                className={`flex items-center justify-between text-[11px] font-mono ${
                  isDark ? 'text-[#9B8C79]' : 'text-[#715C47]'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" /> Kertas Foto
                </span>
                <span
                  className={`font-bold ${
                    paperRemaining <= 15
                      ? 'text-amber-500'
                      : isDark
                        ? 'text-[#FBFAF7]'
                        : 'text-[#301813]'
                  }`}
                >
                  {paperRemaining} lbr
                </span>
              </div>
            </div>
          )}

          {/* Button Return to Layar Utama Booth */}
          {isExpanded ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onReturnToBooth();
              }}
              title="Kembali ke Layar Utama Bilik Foto"
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#552E22] hover:bg-[#3A1C15] text-[#FBFAF7] text-xs font-mono font-bold tracking-wider uppercase transition shadow-sm hover:shadow"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Layar Utama Booth</span>
            </button>
          ) : (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onReturnToBooth();
                }}
                title="Kembali ke Layar Utama Bilik Foto"
                className="w-11 h-11 rounded-xl bg-[#552E22] hover:bg-[#3A1C15] text-[#FBFAF7] flex items-center justify-center transition shadow-sm"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
