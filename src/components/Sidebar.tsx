import {
  Dumbbell,
  Flame,
  Music,
  Settings,
  Shield,
  Swords,
  TrendingDown,
  User,
  Utensils,
  VolumeX,
  X,
} from 'lucide-react';
import { GameState } from '../types/rpg';
import { MusicMode } from '../utils/soundFx';

export type ActiveTab =
  | 'character'
  | 'workout'
  | 'battle'
  | 'armory'
  | 'nutrition'
  | 'progress'
  | 'settings';

interface SidebarProps {
  state: GameState;
  activeTab: ActiveTab;
  mobileOpen: boolean;
  musicEnabled: boolean;
  musicMode: MusicMode;
  bonfireEnabled: boolean;
  onToggleMusic: () => void;
  onToggleBonfire: () => void;
  onCloseMobile: () => void;
  onSelectTab: (tab: ActiveTab) => void;
}

export function Sidebar({
  state,
  activeTab,
  mobileOpen,
  musicEnabled,
  musicMode,
  bonfireEnabled,
  onToggleMusic,
  onToggleBonfire,
  onCloseMobile,
  onSelectTab,
}: SidebarProps) {
  const mainNavItems: {
    id: ActiveTab;
    label: string;
    icon: typeof User;
    badge?: string | number;
  }[] = [
    { id: 'character', label: 'Karakter', icon: User },
    { id: 'workout', label: 'Workout & Misi', icon: Dumbbell },
    { id: 'battle', label: 'Battle Arena', icon: Swords },
    {
      id: 'armory',
      label: 'Armory & Badge',
      icon: Shield,
      badge: state.inventoryIds.length,
    },
    { id: 'nutrition', label: 'Defisit & Menu ID', icon: Utensils },
    { id: 'progress', label: 'Progres & Jadwal', icon: TrendingDown },
  ];

  const handleSelect = (id: ActiveTab) => {
    onSelectTab(id);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex flex-col h-full bg-[#0d0b09] border-r border-[#3d3326] select-none">
      {/* Brand Header */}
      <div className="px-5 py-5 border-b border-[#3d3326]/80 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-[#18130f] border border-[#c99e52]/60 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5 text-[#e26d28] bonfire-flicker" />
          </div>
          <div className="min-w-0">
            <div className="font-[var(--font-decorative)] text-base font-bold text-[#c99e52] tracking-wider truncate">
              ASHEN OATH
            </div>
            <div className="text-[11px] font-[var(--font-lore)] italic text-[#9a8f7e] truncate">
              Fitness RPG
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Tutup menu sidebar"
          className="lg:hidden min-h-[36px] min-w-[36px] rounded-lg bg-[#14110f] border border-[#3d3326] text-[#9a8f7e] hover:text-[#e0d8c8] flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Primary RPG Menu */}
      <nav aria-label="Menu utama RPG" className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        {mainNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors flex items-center justify-between gap-2.5 cursor-pointer ${
                isActive
                  ? 'bg-[#1d1814] text-[#c99e52] border border-[#c99e52]/55 shadow-sm'
                  : 'text-[#9a8f7e] hover:text-[#e0d8c8] hover:bg-[#14110f] border border-transparent'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#e26d28]' : 'text-[#9a8f7e]'
                  }`}
                />
                <span className="truncate whitespace-nowrap">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`font-mono text-xs tabular-nums ${
                    isActive ? 'text-[#fbbf24]' : 'text-[#9a8f7e]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Ambient Audio (Musik & Bonfire) + Unified Settings Anchor */}
      <div className="p-3 border-t border-[#3d3326]/80 space-y-1.5">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onToggleMusic}
            aria-pressed={musicEnabled}
            title={
              musicEnabled
                ? musicMode === 'boss'
                  ? 'Musik Boss Theme Aktif'
                  : 'Musik Shrine Theme Aktif'
                : 'Musik Latar Mati'
            }
            className={`min-h-[40px] px-2.5 py-2 rounded-xl text-[11px] font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer border ${
              musicEnabled
                ? 'bg-[#14110f] border-[#c99e52]/40 text-[#c99e52] hover:bg-[#1d1814]'
                : 'bg-[#090807] border-[#3d3326]/70 text-[#9a8f7e] hover:text-[#e0d8c8]'
            }`}
          >
            {musicEnabled ? (
              <Music className="w-3.5 h-3.5 text-[#c99e52] shrink-0" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="truncate whitespace-nowrap">
              {musicEnabled ? (musicMode === 'boss' ? 'Boss' : 'Musik') : 'Musik Off'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleBonfire}
            aria-pressed={bonfireEnabled}
            title={bonfireEnabled ? 'Suara Api Bonfire Aktif' : 'Suara Api Bonfire Mati'}
            className={`min-h-[40px] px-2.5 py-2 rounded-xl text-[11px] font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer border ${
              bonfireEnabled
                ? 'bg-[#1a110b] border-[#e26d28]/50 text-[#e26d28] hover:bg-[#24160d]'
                : 'bg-[#090807] border-[#3d3326]/70 text-[#9a8f7e] hover:text-[#e0d8c8]'
            }`}
          >
            <Flame
              className={`w-3.5 h-3.5 shrink-0 ${
                bonfireEnabled ? 'text-[#e26d28] bonfire-flicker' : 'text-[#9a8f7e]'
              }`}
            />
            <span className="truncate whitespace-nowrap">
              {bonfireEnabled ? 'Bonfire' : 'Api Off'}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => handleSelect('settings')}
          className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors flex items-center gap-3 cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-[#1d1814] text-[#c99e52] border border-[#c99e52]/55 shadow-sm'
              : 'text-[#9a8f7e] hover:text-[#e0d8c8] hover:bg-[#14110f] border border-transparent'
          }`}
        >
          <Settings
            className={`w-4 h-4 shrink-0 ${
              activeTab === 'settings' ? 'text-[#e26d28]' : 'text-[#9a8f7e]'
            }`}
          />
          <span className="whitespace-nowrap">Pengaturan</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen z-30">
        {navContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={onCloseMobile}
            aria-hidden="true"
            className="fixed inset-0 bg-black/75"
          />
          <aside className="relative w-72 max-w-[82vw] h-full z-10 shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
