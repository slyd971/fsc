"use client";

import { usePathname } from "next/navigation";
import { useIsPresentationTool } from "next-sanity/hooks";

/** Shown when draft preview is on outside the Studio, so it can be turned off. */
export function DraftModeBanner() {
  const isPresentationTool = useIsPresentationTool();
  const pathname = usePathname();

  if (isPresentationTool !== false || pathname?.startsWith("/studio")) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-1/2 z-[100] -translate-x-1/2 rounded-full bg-black/85 px-4 py-2 text-xs text-white shadow-lg">
      Aperçu des brouillons activé ·{" "}
      <a href="/api/draft-mode/disable" className="underline">
        Quitter l&apos;aperçu
      </a>
    </div>
  );
}
