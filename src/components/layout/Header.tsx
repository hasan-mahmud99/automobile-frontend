"use client";

import { Maximize2, Menu, Minimize2, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import NotificationBell from "@/components/layout/NotificationBell";
import ProfileMenu from "@/components/layout/ProfileMenu";
import SearchBar from "@/components/layout/SearchBar";

interface HeaderProps {
  onMenuClick: () => void;
  searchPlaceholder?: string;
}

export default function Header({ onMenuClick, searchPlaceholder }: HeaderProps) {
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    function handleFullscreenChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/95 backdrop-blur">
      <div className="flex items-center gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Toggle navigation menu"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50"
        >
          <Menu className="h-5 w-5" strokeWidth={2} />
        </button>

        <div className="hidden flex-1 md:flex">
          <SearchBar placeholder={searchPlaceholder} />
        </div>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setIsMobileSearchOpen((value) => !value)}
            aria-label="Toggle search"
            aria-expanded={isMobileSearchOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 md:hidden"
          >
            {isMobileSearchOpen ? (
              <X className="h-5 w-5" strokeWidth={2} />
            ) : (
              <Search className="h-5 w-5" strokeWidth={2} />
            )}
          </button>
          <NotificationBell />
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className="hidden h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 sm:flex"
          >
            {isFullscreen ? (
              <Minimize2 className="h-[18px] w-[18px]" strokeWidth={2} />
            ) : (
              <Maximize2 className="h-[18px] w-[18px]" strokeWidth={2} />
            )}
          </button>
          <ProfileMenu />
        </div>
      </div>

      {isMobileSearchOpen && (
        <div className="border-t border-slate-100 px-4 py-3 md:hidden">
          <SearchBar placeholder={searchPlaceholder} />
        </div>
      )}
    </header>
  );
}
