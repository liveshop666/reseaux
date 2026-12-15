"use client";
import { PrefetchKind } from "next/dist/client/components/router-reducer/router-reducer-types";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Prépare une page entière (données comprises) : le clic l'affiche tout de suite. */
export function usePreload() {
  const router = useRouter();
  return (href: string) => router.prefetch(href, { kind: PrefetchKind.FULL });
}

/**
 * Garde les pages du menu prêtes d'avance. Une page déjà prête n'est pas redemandée ;
 * rien ne tourne quand l'onglet est caché.
 */
export function Preload({ hrefs }: { hrefs: string[] }) {
  const router = useRouter();
  const key = hrefs.join("\n");
  useEffect(() => {
    const run = () => {
      if (document.visibilityState !== "visible") return;
      for (const h of key.split("\n")) router.prefetch(h, { kind: PrefetchKind.FULL });
    };
    const first = setTimeout(run, 300);
    const every = setInterval(run, 15_000);
    document.addEventListener("visibilitychange", run);
    return () => { clearTimeout(first); clearInterval(every); document.removeEventListener("visibilitychange", run); };
  }, [key, router]);
  return null;
}

/** La page affichée vient de la réserve ? On la met à jour derrière, sans faire attendre. */
export function Fresh({ at }: { at: number }) {
  const router = useRouter();
  useEffect(() => {
    if (Date.now() - at > 60_000) router.refresh();
    // une seule fois, à l'ouverture de la page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
