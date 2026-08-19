import { NavLink } from "react-router-dom";
import { Icon } from "./Icon";
import { ToolsMenu } from "./ToolsMenu";
import { useTheme } from "../context/ThemeContext";

const links = [
  { to: "/", label: "Overview" },
  { to: "/match-comparison", label: "Match Comparison" },
  { to: "/event-performance", label: "Event Performance" },
  { to: "/rx-impact", label: "Rx Impact" },
  { to: "/roi-analysis", label: "ROI Analysis" },
];

export function TopNav({ onSearch, search }: { onSearch: (v: string) => void; search: string }) {
  const { theme, toggleTheme } = useTheme();
  return (
    <header className="fixed top-0 left-0 w-full z-50 h-20 bg-surface-container-low/85 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-4 md:px-16 box-border">
      <div className="flex items-center gap-8 min-w-0">
        <span className="font-headline text-2xl text-primary tracking-tight whitespace-nowrap">
          PharmaROI Insight
        </span>
        <nav className="hidden lg:flex items-center gap-6 h-full">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) =>
                `font-body text-[15px] pb-1.5 border-b-2 transition-colors whitespace-nowrap ${
                  isActive
                    ? "text-primary font-semibold border-primary"
                    : "text-on-surface-variant border-transparent hover:text-primary"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="flex items-center gap-3 md:gap-4">
        <div className="relative hidden md:block">
          <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 !text-base text-on-surface-variant" />
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search event ID…"
            className="bg-surface-bright border border-white/10 text-on-surface text-sm rounded-full py-2 pl-9 pr-4 w-52 focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-on-surface-variant/70"
          />
        </div>
        <ToolsMenu />
        <button
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          onClick={toggleTheme}
          className="p-2 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-bright transition-colors"
        >
          <Icon name={theme === "dark" ? "light_mode" : "dark_mode"} />
        </button>
        <button aria-label="settings" className="p-2 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-bright transition-colors">
          <Icon name="settings" />
        </button>
        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-on-primary font-semibold border border-white/10 ml-1">
          PR
        </div>
      </div>
    </header>
  );
}
