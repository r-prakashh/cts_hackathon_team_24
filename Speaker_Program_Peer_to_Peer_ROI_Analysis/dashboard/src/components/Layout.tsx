import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { TopNav } from "./TopNav";
import { SideNav } from "./SideNav";
import { Icon } from "./Icon";
import { ChatWidget } from "./ChatWidget";

export type LayoutContext = { search: string };

export function Layout() {
  const [search, setSearch] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-surface-base overflow-x-hidden">
      <TopNav search={search} onSearch={setSearch} />
      <SideNav open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      <button
        onClick={() => setMobileNavOpen(true)}
        className="lg:hidden fixed bottom-5 right-5 z-30 h-12 w-12 rounded-full bg-gradient-to-br from-primary to-secondary text-on-primary shadow-xl flex items-center justify-center"
        aria-label="Open filters"
      >
        <Icon name="tune" />
      </button>

      <main className="pt-20 lg:pl-64 min-h-screen">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-16 py-10">
          <div key={location.pathname} className="animate-fade-in">
            <Outlet context={{ search } satisfies LayoutContext} />
          </div>
        </div>
      </main>

      <ChatWidget />
    </div>
  );
}
