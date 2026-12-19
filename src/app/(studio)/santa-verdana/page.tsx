import { PageHeader, Pill } from "@/components/ui";

/** Plan de revenus de la série. Page d'information : aucune inscription, aucune connexion, rien ne part d'ici. */
type Line = { name: string; url?: string; need: string };
type Pillar = { title: string; goal: string; lines: Line[] };

const PILLARS: Pillar[] = [
  {
    title: "1. Publicité des plateformes",
    goal: "Une vidéo verticale de plus d'une minute, sans filigrane, publiée partout.",
    lines: [
      { name: "YouTube", url: "https://studio.youtube.com", need: "1 000 abonnés + 10 millions de vues Shorts en 90 jours (conditions doublées pour les nouveaux au 1er février 2027)." },
      { name: "TikTok", url: "https://www.tiktok.com/tiktokstudio", need: "Compte personnel, 10 000 abonnés + 100 000 vues en 30 jours, vidéos de plus d'1 minute." },
      { name: "Facebook", url: "https://business.facebook.com", need: "Sur invitation de Meta (onglet « Monétisation » de la Page pour se signaler)." },
      { name: "Snapchat Spotlight", url: "https://profile.snapchat.com", need: "Sur invitation : environ 50 000 abonnés et beaucoup d'heures regardées." },
      { name: "Instagram", url: "https://www.instagram.com", need: "Pas de revenu direct fiable en France : sert de vitrine pour les marques." },
      { name: "X", url: "https://x.com", need: "Demande X Premium (payant) : écarté tant que tu ne veux aucun frais." },
    ],
  },
  {
    title: "2. Pubs 3D pour des entreprises",
    goal: "15 à 30 secondes : le produit du client dans l'univers, un héros joue avec.",
    lines: [
      { name: "ComeUp", url: "https://comeup.com/fr", need: "1er choix (France). 50 € à 150 € au départ." },
      { name: "Fiverr", url: "https://www.fiverr.com", need: "2e (international). 60 € à 200 €." },
      { name: "Malt", url: "https://www.malt.fr", need: "Plus tard, avec un portfolio et un SIRET. 200 € à 500 €." },
      { name: "Whop", url: "https://whop.com", need: "Campagnes payées aux vues." },
    ],
  },
  {
    title: "3. Musiques en fond sonore",
    goal: "Choisir les titres qui collent à l'épisode. À signaler comme « collaboration commerciale ».",
    lines: [
      { name: "SoundCampaign", url: "https://soundcamps.com", need: "18 ans ; minimum d'abonnés à vérifier à l'inscription." },
      { name: "Playlist Push", url: "https://playlistpush.com", need: "Sélection des créateurs ; minimum à vérifier à l'inscription." },
    ],
  },
  {
    title: "4. Démarcher des marques",
    goal: "La preuve d'abord : une mini démo gratuite de 10 à 15 secondes avec leur produit.",
    lines: [{ name: "Cibles", need: "Jouets et culture geek, jeux vidéo et mobiles, applis grand public, boissons et snacks décalés." }],
  },
  {
    title: "5. Cadre légal",
    goal: "Zéro frais d'entrée : commission sur les ventes seulement.",
    lines: [{ name: "Micro-entreprise", url: "https://formalites.entreprises.gouv.fr", need: "Gratuite, à ouvrir avant de vendre régulièrement (guichet unique)." }],
  },
];

export default function SantaVerdana() {
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title={<>Santa <span className="text-warm">Verdana</span></>} subtitle="Le plan pour gagner de l'argent avec la série." />
      <div className="card mb-4 border-amber-500/40 p-3 text-sm">
        ⏸️ <strong>En attente : on fait d&apos;abord grandir l&apos;audience.</strong> Aucune inscription, aucun démarchage, rien en vente.
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {PILLARS.map((p) => (
          <section key={p.title} className="card p-4">
            <h2 className="font-head text-2xl font-extrabold uppercase">{p.title}</h2>
            <p className="mt-1 text-sm text-muted">{p.goal}</p>
            <ul className="mt-3 space-y-2 text-sm">
              {p.lines.map((l) => (
                <li key={l.name} className="rounded-lg border border-border bg-soft p-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{l.name}</span>
                    <Pill>plus tard</Pill>
                    {l.url && <a href={l.url} target="_blank" rel="noopener noreferrer" className="btn-ghost ml-auto px-2 py-1 text-xs">Ouvrir ↗</a>}
                  </div>
                  <p className="mt-1 text-muted">{l.need}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="mt-4 text-xs text-muted">Seuils relevés le 19/12/2026 sur des sites d&apos;information : à revérifier sur chaque plateforme le jour venu.</p>
    </div>
  );
}
