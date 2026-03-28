import { PanelLeftOpen, Search } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { HeaderUserMenu } from "@/components/layout/header-user-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/hooks/use-i18n";

type AppHeaderProps = {
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
};

export function AppHeader({ sidebarCollapsed, onToggleSidebar }: AppHeaderProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const pathSearch = searchParams.get("q") ?? "";
  const [q, setQ] = useState(pathSearch);
  const { t } = useI18n();

  useEffect(() => {
    setQ(pathSearch);
  }, [pathSearch]);

  function submitSearch(e: FormEvent) {
    e.preventDefault();
    const trimmed = q.trim();
    navigate(`/search${trimmed ? `?q=${encodeURIComponent(trimmed)}` : ""}`);
  }

  return (
    <header className="sticky top-0 z-40 flex flex-wrap items-center gap-2 border-b border-border bg-background/80 px-4 py-3 backdrop-blur-md md:gap-3 md:px-6">
      {sidebarCollapsed ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="hidden h-9 w-9 shrink-0 md:inline-flex"
          onClick={onToggleSidebar}
          aria-label={t("sidebar.expandSidebar")}
        >
          <PanelLeftOpen className="h-5 w-5" />
        </Button>
      ) : null}

      <form
        onSubmit={submitSearch}
        className="flex min-w-0 flex-1 items-center justify-center gap-2"
      >
        <div className="relative w-full max-w-xl min-w-0">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("header.searchPlaceholder")}
            className="h-10 pl-9"
            aria-label={t("header.searchAria")}
          />
        </div>
        <Button type="submit" variant="secondary" className="shrink-0">
          {t("header.searchButton")}
        </Button>
      </form>

      <div className="ml-auto flex shrink-0 items-center md:ml-0">
        <HeaderUserMenu />
      </div>
    </header>
  );
}
