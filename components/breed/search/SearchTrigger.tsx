"use client";

import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { BreedSearchPalette } from "@/components/ui/breed-search-palette";

export function SearchTrigger() {
  const [open, setOpen] = useState(false);

  // Global ⌘K / Ctrl+K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      {/* Search Trigger Button */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 h-9 px-3 rounded-lg border bg-muted/50 hover:bg-muted transition-colors cursor-pointer w-full max-w-xs"
      >
        <Search className="h-4 w-4 text-muted-foreground shrink-0" />
        <span className="text-sm text-muted-foreground flex-1 text-left truncate">
          Search breeds...
        </span>
        <kbd className="hidden sm:inline-flex h-5 items-center gap-0.5 rounded bg-background border px-1.5 font-mono text-[10px] font-medium text-muted-foreground shrink-0">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>

      {/* Search Palette */}
      <BreedSearchPalette open={open} onOpenChange={setOpen} />
    </>
  );
}

export default SearchTrigger;
