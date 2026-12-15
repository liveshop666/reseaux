import Link from "next/link";
import { Fresh, Preload } from "@/components/Instant";
import { MailBoxes } from "@/components/MailBoxes";
import { PageHeader } from "@/components/ui";
import { errorMessage, fmtRelative } from "@/lib/format";
import { listReceived, mailAddress, mailReady, readFolder, type Folder, type MailSummary } from "@/lib/mail";

export const dynamic = "force-dynamic";

type SP = Promise<{ d?: string; ok?: string }>;

export default async function Mails({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const folder: Folder = sp.d === "sent" ? "sent" : "inbox";

  let box: { mails: MailSummary[]; total: number } = { mails: [], total: 0 };
  let error: string | null = null;
  if (mailReady()) {
    try { box = folder === "inbox" ? await listReceived(100) : await readFolder(folder, 40); } catch (e) { error = errorMessage(e); }
  }
  return (
    <div className="mx-auto max-w-4xl">
      <Fresh key={folder} at={Date.now()} />
      <Preload hrefs={["/mails", "/mails?d=sent"]} />
      <PageHeader title={<>Ma<span className="text-warm">ils</span></>} subtitle={mailAddress()}
        action={<Link href="/mails/nouveau" className="btn-primary">✍️ Nouveau mail</Link>} />

      {sp.ok === "envoye" && <div className="card mb-4 border-emerald-500/40 p-3 text-sm">✅ Mail envoyé.</div>}

      <div className="mb-4 flex gap-1.5 text-sm">
        <Link href="/mails" className={`rounded-full px-3 py-1 ${folder === "inbox" ? "bg-accent text-accent-fg" : "bg-soft-2 text-muted"}`}>📥 Reçus</Link>
        <Link href="/mails?d=sent" className={`rounded-full px-3 py-1 ${folder === "sent" ? "bg-accent text-accent-fg" : "bg-soft-2 text-muted"}`}>📤 Envoyés</Link>
      </div>

      {!mailReady() ? (
        <div className="card p-4 text-sm">⚪ Boîte mail pas encore branchée : il manque <code>MAIL_PASSWORD</code> dans Vercel.</div>
      ) : error ? (
        <div className="card border-rose-500/40 p-4 text-sm">⚠️ Impossible de lire la boîte mail : {error}</div>
      ) : (
        <MailBoxes key={folder} folder={folder} total={box.total} mails={box.mails.map((m) => ({ ...m, when: fmtRelative(m.date) }))} />
      )}
    </div>
  );
}
