"use client";
import Link from "next/link";
import { useEffect, useOptimistic, useTransition } from "react";
import { markSeenAction, trashAllAction, trashMailAction } from "@/app/mail-actions";
import { usePreload } from "@/components/Instant";
import { Empty } from "@/components/ui";
import type { Folder, MailSummary } from "@/lib/mail";

export type MailRow = MailSummary & { when: string };
const keyOf = (m: { box: Folder; uid: number }) => `${m.box}-${m.uid}`;

/** Mails ouverts pendant cette visite : affichés « lus » même si la liste vient de la réserve. */
const opened = new Set<string>();

/** Marque le mail comme lu quand il est vraiment ouvert (pas quand il est préparé d'avance). */
export function MarkSeen({ box, uid, seen }: { box: Folder; uid: number; seen: boolean }) {
  useEffect(() => {
    const k = keyOf({ box, uid });
    if (seen || opened.has(k)) return;
    opened.add(k);
    void markSeenAction(box, uid);
  }, [box, uid, seen]);
  return null;
}

/** Listes de mails avec suppression immédiate à l'écran (un mail, ou tout d'un coup). */
export function MailBoxes({ folder, mails, total }: { folder: "inbox" | "sent"; mails: MailRow[]; total: number }) {
  const [busy, start] = useTransition();
  const [gone, hide] = useOptimistic<string[], string[]>([], (cur, add) => [...cur, ...add]);
  const preload = usePreload();
  const shown = mails.filter((m) => !gone.includes(keyOf(m)));

  const remove = (m: MailRow) => {
    if (!confirm(`Mettre « ${m.subject} » à la corbeille ? (aussi dans ta boîte OVH)`)) return;
    start(async () => {
      hide([keyOf(m)]);
      const r = await trashMailAction(m.box, m.uid);
      if (r.error) alert(r.error);
    });
  };
  const removeAll = () => {
    const what = folder === "sent"
      ? `tes ${total} mails envoyés`
      : `tes ${total} mails reçus, y compris les messages LinkedIn et les réservations Cal.com`;
    if (!confirm(`Tout mettre à la corbeille : ${what} ?\n\nC'est aussi supprimé dans ta boîte OVH. Tu peux les récupérer dans la corbeille OVH.`)) return;
    start(async () => {
      hide(mails.map(keyOf));
      const main = mails.filter((m) => m.box === folder).map((m) => m.uid);
      const r = await trashAllAction(folder, main.length ? Math.max(...main) : 0, mails.filter((m) => m.box === "spam").map((m) => m.uid));
      if (r.error) alert(r.error);
    });
  };

  const list = (items: MailRow[]) => (
    <ul className="card divide-y divide-border">
      {items.map((m) => {
        const href = `/mails/${m.uid}${m.box !== "inbox" ? `?d=${m.box}` : ""}`;
        const seen = m.seen || opened.has(keyOf(m));
        return (
          <li key={keyOf(m)} className="group flex items-center hover:bg-soft">
            <Link href={href} onMouseEnter={() => preload(href)} onTouchStart={() => preload(href)} onFocus={() => preload(href)} className="flex min-w-0 flex-1 items-baseline gap-3 px-4 py-3">
              <span suppressHydrationWarning className={`size-2 shrink-0 rounded-full ${seen ? "bg-transparent" : "bg-accent"}`} title={seen ? "Lu" : "Non lu"} />
              <span className="min-w-0 flex-1">
                <span className={`block truncate text-sm ${seen ? "text-muted" : "font-semibold text-text"}`}>{folder === "sent" ? `À : ${m.to}` : m.from}</span>
                <span className={`block truncate text-sm ${seen ? "text-muted" : "text-text"}`}>{m.subject}</span>
              </span>
              <span className="shrink-0 text-xs text-muted">{m.when}</span>
            </Link>
            <button type="button" onClick={() => remove(m)} aria-label={`Supprimer « ${m.subject} »`} title="Supprimer"
              className="mr-2 shrink-0 rounded px-2 py-1 text-sm text-muted md:opacity-0 md:group-hover:opacity-100 hover:text-rose-600 focus:opacity-100">🗑</button>
          </li>
        );
      })}
    </ul>
  );
  const section = (title: string, items: MailRow[], hint: string) => {
    const unread = items.filter((m) => !m.seen && !opened.has(keyOf(m))).length;
    return (
      <section className="mt-8">
        <h2 className="mb-2 flex items-center gap-2 font-semibold">{title}
          {unread > 0 && <span className="rounded-full bg-rose-500 px-2 text-xs text-white">{unread} nouveau{unread > 1 ? "x" : ""}</span>}
        </h2>
        {items.length ? list(items) : <div className="card"><Empty>{hint}</Empty></div>}
      </section>
    );
  };
  const normal = folder === "inbox" ? shown.filter((m) => m.kind === "mail") : shown;

  return (
    <>
      {mails.length > 0 && (
        <div className="-mt-2 mb-2 flex justify-end">
          <button type="button" onClick={removeAll} disabled={busy} className="btn-danger">{busy ? "Suppression…" : `🗑 Tout supprimer (${total})`}</button>
        </div>
      )}
      {normal.length ? list(normal) : <div className="card"><Empty>Aucun mail ici.</Empty></div>}
      {folder === "inbox" && section("💼 Messages LinkedIn", shown.filter((m) => m.kind === "linkedin"), "Aucun message LinkedIn reçu.")}
      {folder === "inbox" && section("📅 Réservations Cal.com", shown.filter((m) => m.kind === "cal"), "Aucune réservation reçue.")}
    </>
  );
}
