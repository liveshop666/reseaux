"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";

/** Réglages TikTok demandés par TikTok avant chaque publication directe (règles « Content Sharing Guidelines »). */
export type TikTokOpts = {
  privacy_level: string;
  allow_comment: boolean;
  allow_duet: boolean;
  allow_stitch: boolean;
  commercial: boolean;
  brand_organic: boolean; // « Votre marque » → Contenu promotionnel
  brand_content: boolean; // « Contenu de marque » → Partenariat rémunéré
};

type CreatorInfo = {
  creator_nickname?: string; creator_username?: string; creator_avatar_url?: string;
  privacy_level_options?: string[];
  comment_disabled?: boolean; duet_disabled?: boolean; stitch_disabled?: boolean;
  max_video_post_duration_sec?: number;
  error?: string;
};

const PRIVACY_LABEL: Record<string, string> = {
  PUBLIC_TO_EVERYONE: "Tout le monde",
  MUTUAL_FOLLOW_FRIENDS: "Amis",
  FOLLOWER_OF_CREATOR: "Abonnés",
  SELF_ONLY: "Moi uniquement",
};

export function TikTokOptions({ onChange }: { onChange: (o: TikTokOpts | null) => void }) {
  const [info, setInfo] = useState<CreatorInfo | null>(null);
  const [o, setO] = useState<TikTokOpts>({ privacy_level: "", allow_comment: false, allow_duet: false, allow_stitch: false, commercial: false, brand_organic: false, brand_content: false });

  useEffect(() => {
    fetch("/api/tiktok/creator-info", { cache: "no-store" }).then((r) => r.json()).then(setInfo).catch(() => setInfo({ error: "TikTok injoignable" }));
  }, []);

  // valide seulement si une confidentialité est choisie, et une option si « contenu commercial » est coché
  useEffect(() => {
    const ok = !!o.privacy_level && (!o.commercial || o.brand_organic || o.brand_content);
    onChange(ok ? o : null);
  }, [o, onChange]);

  const set = (p: Partial<TikTokOpts>) => setO((x) => {
    const n = { ...x, ...p };
    if (!n.commercial) { n.brand_organic = false; n.brand_content = false; }
    // un partenariat rémunéré ne peut pas être privé
    if (n.brand_content && n.privacy_level === "SELF_ONLY") n.privacy_level = "";
    return n;
  });

  if (!info) return <p className="mt-3 text-xs text-muted">Chargement du compte TikTok…</p>;
  if (info.error) return <p className="mt-3 rounded-lg bg-rose-500/10 p-2 text-xs text-rose-600 dark:text-rose-400">TikTok : {info.error} (page Comptes → Reconnecter TikTok).</p>;

  const options = info.privacy_level_options ?? [];
  return (
    <div className="mt-3 space-y-3 rounded-xl border border-border bg-soft p-3 text-sm">
      <div className="flex items-center gap-2">
        {info.creator_avatar_url && <img src={info.creator_avatar_url} alt="" className="size-8 rounded-full" />}
        <div>
          <div className="font-semibold">Publier sur TikTok en tant que {info.creator_nickname}</div>
          <div className="text-xs text-muted">@{info.creator_username}{info.max_video_post_duration_sec ? ` · vidéo de ${Math.floor(info.max_video_post_duration_sec / 60)} min max` : ""}</div>
        </div>
      </div>

      <label className="block">
        <span className="text-xs font-semibold">Qui peut voir cette vidéo ? *</span>
        <select className="input mt-1" value={o.privacy_level} onChange={(e) => set({ privacy_level: e.target.value })}>
          <option value="" disabled>Choisir…</option>
          {options.map((p) => (
            <option key={p} value={p} disabled={o.brand_content && p === "SELF_ONLY"}>{PRIVACY_LABEL[p] ?? p}</option>
          ))}
        </select>
        {o.brand_content && <span className="mt-1 block text-[11px] text-muted">Un contenu de marque ne peut pas être privé.</span>}
      </label>

      <div className="flex flex-wrap gap-4">
        <label className={`flex items-center gap-1.5 ${info.comment_disabled ? "opacity-50" : ""}`}><input type="checkbox" disabled={info.comment_disabled} checked={o.allow_comment} onChange={(e) => set({ allow_comment: e.target.checked })} /> Autoriser les commentaires</label>
        <label className={`flex items-center gap-1.5 ${info.duet_disabled ? "opacity-50" : ""}`}><input type="checkbox" disabled={info.duet_disabled} checked={o.allow_duet} onChange={(e) => set({ allow_duet: e.target.checked })} /> Duo</label>
        <label className={`flex items-center gap-1.5 ${info.stitch_disabled ? "opacity-50" : ""}`}><input type="checkbox" disabled={info.stitch_disabled} checked={o.allow_stitch} onChange={(e) => set({ allow_stitch: e.target.checked })} /> Collage</label>
      </div>

      <div>
        <label className="flex items-center gap-1.5"><input type="checkbox" checked={o.commercial} onChange={(e) => set({ commercial: e.target.checked })} /> Divulguer un contenu commercial</label>
        {o.commercial && (
          <div className="mt-2 space-y-1 pl-5 text-xs">
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={o.brand_organic} onChange={(e) => set({ brand_organic: e.target.checked })} /> Votre marque (vous faites la promotion de vous-même ou de votre entreprise)</label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={o.brand_content} onChange={(e) => set({ brand_content: e.target.checked })} /> Contenu de marque (partenariat avec une marque tierce)</label>
            {(o.brand_organic || o.brand_content) && (
              <p className="text-muted">Votre vidéo sera indiquée comme « {o.brand_content ? "Partenariat rémunéré" : "Contenu promotionnel"} ».</p>
            )}
            {!o.brand_organic && !o.brand_content && <p className="text-rose-600 dark:text-rose-400">Coche au moins une option.</p>}
          </div>
        )}
      </div>

      <p className="text-[11px] text-muted">
        En publiant, tu acceptes la{" "}
        {o.brand_content
          ? <><a className="underline" href="https://www.tiktok.com/legal/page/global/bc-policy/en" target="_blank" rel="noreferrer">Politique sur le contenu de marque</a> et la </>
          : null}
        <a className="underline" href="https://www.tiktok.com/legal/page/global/music-usage-confirmation/en" target="_blank" rel="noreferrer">Confirmation d&apos;utilisation de la musique</a> de TikTok.
        La vidéo peut mettre quelques minutes à apparaître sur ton profil.
      </p>
    </div>
  );
}
