"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { errorMessage } from "@/lib/format";
import { asFolder, markSeen, sendMail, trashAll, trashMail, type Folder } from "@/lib/mail";

/** Met un mail à la corbeille (aussi dans la boîte OVH). */
export async function trashMailAction(folder: Folder, uid: number, goBack = false): Promise<{ error?: string }> {
  await requireUser();
  try {
    await trashMail(asFolder(folder), uid);
  } catch (e) {
    return { error: `Suppression impossible : ${errorMessage(e)}` };
  }
  revalidatePath("/mails");
  if (goBack) redirect(folder === "sent" ? "/mails?d=sent" : "/mails");
  return {};
}

/** Met tous les mails reçus (ou envoyés) à la corbeille, d'un seul coup. */
export async function trashAllAction(folder: "inbox" | "sent", maxUid: number, spamUids: number[]): Promise<{ error?: string }> {
  await requireUser();
  const ok = (n: unknown) => Number.isInteger(n) && (n as number) >= 0;
  if (!ok(maxUid) || !Array.isArray(spamUids) || !spamUids.every((n) => ok(n) && n > 0)) return { error: "Demande invalide." };
  let error: string | undefined;
  try {
    await trashAll(folder === "sent" ? "sent" : "inbox", maxUid, spamUids);
  } catch (e) {
    error = `Suppression impossible : ${errorMessage(e)}`;
  }
  revalidatePath("/mails");
  return { error };
}

/** Marque un mail comme lu à son ouverture — sans bloquer si ça rate. */
export async function markSeenAction(folder: Folder, uid: number): Promise<void> {
  await requireUser();
  if (Number.isInteger(uid) && uid > 0) await markSeen(asFolder(folder), uid).catch(() => {});
}

const EMAIL = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;

/** Envoie un mail (nouveau ou réponse) depuis la boîte pro. */
export async function sendMailAction(_prev: { error?: string } | undefined, formData: FormData): Promise<{ error?: string }> {
  await requireUser();
  const to = String(formData.get("to") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const subject = String(formData.get("subject") ?? "").trim();
  const text = String(formData.get("text") ?? "").trim();
  const inReplyTo = String(formData.get("inReplyTo") ?? "").trim() || undefined;
  const references = String(formData.get("references") ?? "").split(" ").map((s) => s.trim()).filter(Boolean);

  if (!to.length || to.some((t) => !EMAIL.test(t))) return { error: "Adresse du destinataire invalide." };
  if (!subject) return { error: "Il manque l'objet." };
  if (!text) return { error: "Le message est vide." };

  try {
    await sendMail({ to: to.join(", "), subject, text, inReplyTo, references: references.length ? references : undefined });
  } catch (e) {
    return { error: `Envoi impossible : ${errorMessage(e)}` };
  }
  revalidatePath("/mails");
  redirect("/mails?ok=envoye");
}
