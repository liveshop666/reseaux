import "server-only";

/**
 * Mémoire de l'assistant = le coffre Obsidian de Rudy (dépôt GitHub privé synchronisé par Obsidian Git).
 * - La fiche `memoire/reseau-assistant.md` est ajoutée au prompt de chaque conversation.
 * - L'assistant peut chercher et lire les autres notes, et « retenir » une chose (ligne ajoutée à la fiche).
 * Variables Vercel : OBSIDIAN_GITHUB_TOKEN (jeton GitHub lecture/écriture sur le dépôt du coffre),
 * OBSIDIAN_REPO (défaut liveshop666/obsidian-solvelab), OBSIDIAN_BRANCH (défaut main).
 * Jamais lu : `_prive/`, fichiers cachés, sauvegardes `.bak`.
 */
const repo = () => process.env.OBSIDIAN_REPO?.trim() || "liveshop666/obsidian-solvelab";
const branch = () => process.env.OBSIDIAN_BRANCH?.trim() || "main";
const token = () => process.env.OBSIDIAN_GITHUB_TOKEN?.trim() || "";
export const FICHE = "memoire/reseau-assistant.md";
const TTL = 5 * 60 * 1000;

export function memoireConfigured() { return !!token(); }

async function gh<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`https://api.github.com/repos/${repo()}${path}`, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
    headers: { Authorization: `Bearer ${token()}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", ...(init?.headers ?? {}) },
  });
  const j = (await res.json().catch(() => ({}))) as T & { message?: string };
  if (!res.ok) throw new Error(`Obsidian (GitHub ${res.status}) : ${j.message ?? "erreur"}`);
  return j;
}

function interdit(p: string) {
  const s = p.replace(/\\/g, "/").replace(/^\/+/, "");
  return !s.endsWith(".md") || s.split("/").some((x) => x.startsWith("_") || x.startsWith(".")) || s.includes("..");
}

const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64");
const unb64 = (s: string) => Buffer.from(s, "base64").toString("utf8");

async function lireBrut(chemin: string): Promise<{ text: string; sha: string }> {
  const j = await gh<{ content: string; sha: string }>(`/contents/${encodeURI(chemin)}?ref=${branch()}`);
  return { text: unb64(j.content), sha: j.sha };
}

/* ---------- fiche toujours chargée (cache 5 min) ---------- */
let cache: { at: number; text: string } | null = null;

/** À appeler avant de construire le prompt (route du chat). Ne lève jamais d'erreur. */
export async function chargerMemoire(): Promise<void> {
  if (!memoireConfigured() || (cache && Date.now() - cache.at < TTL)) return;
  try { cache = { at: Date.now(), text: (await lireBrut(FICHE)).text }; } catch { /* on garde l'ancienne */ }
}
export function memoireTexte(): string { return cache?.text ?? ""; }

/* ---------- outils ---------- */
let arbre: { at: number; paths: string[] } | null = null;
async function notes(): Promise<string[]> {
  if (arbre && Date.now() - arbre.at < TTL) return arbre.paths;
  const j = await gh<{ tree: { path: string; type: string }[] }>(`/git/trees/${branch()}?recursive=1`);
  arbre = { at: Date.now(), paths: j.tree.filter((t) => t.type === "blob" && !interdit(t.path)).map((t) => t.path) };
  return arbre.paths;
}

const sansAccent = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Cherche des notes par leur nom / dossier. */
export async function chercherNotes(mots: string): Promise<string[]> {
  const ws = sansAccent(mots).split(/[^a-z0-9]+/).filter((w) => w.length > 2);
  const all = await notes();
  if (!ws.length) return all.filter((p) => p.startsWith("projets/") || p.startsWith("memoire/")).slice(0, 60);
  return all
    .map((p) => ({ p, n: ws.filter((w) => sansAccent(p).includes(w)).length }))
    .filter((x) => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 20).map((x) => x.p);
}

/** Lit une note (8 000 caractères max). */
export async function lireNote(chemin: string): Promise<string> {
  const c = chemin.replace(/^\/+/, "").replace(/\[\[|\]\]/g, "");
  const p = c.endsWith(".md") ? c : `${c}.md`;
  if (interdit(p)) throw new Error("Note interdite ou invalide.");
  const t = (await lireBrut(p)).text;
  return t.length > 8000 ? t.slice(0, 8000) + "\n…(suite coupée)" : t;
}

/** Ajoute une ligne datée dans « Ce que l'assistant a retenu » de la fiche. */
export async function retenir(fait: string): Promise<void> {
  const ligne = fait.replace(/\s+/g, " ").trim().slice(0, 500);
  if (!ligne) throw new Error("Rien à retenir.");
  if (/(mot de passe|password|api[_ -]?key|token|sk_live|sk-[a-z0-9]{10,}|\b\d{13,19}\b)/i.test(ligne)) throw new Error("Je ne garde jamais de mot de passe, de clé ou de numéro de carte.");
  const date = new Date().toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" });
  const { text, sha } = await lireBrut(FICHE);
  const nouveau = text.replace(/\s*$/, "") + `\n- ${date} : ${ligne}\n`;
  await gh(`/contents/${FICHE}`, {
    method: "PUT",
    body: JSON.stringify({ message: `Réseau retient : ${ligne.slice(0, 60)}`, content: b64(nouveau), sha, branch: branch() }),
  });
  cache = { at: Date.now(), text: nouveau };
}
