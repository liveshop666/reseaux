export const metadata = { title: "Politique de confidentialité · Réseau SolveLab" };

/** Page publique demandée par TikTok / Meta (politique de confidentialité). */
export default function Confidentialite() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10 text-sm leading-relaxed">
      <h1 className="mb-4 font-head text-3xl font-extrabold uppercase">Politique de confidentialité</h1>
      <p className="mb-3">Réseau (Studio SolveLab, édité par SolveLab) ne collecte que ce qui est nécessaire pour publier les contenus de son propriétaire : les jetons d&apos;accès fournis par les plateformes (TikTok, YouTube, Meta, LinkedIn) après autorisation, le nom et l&apos;avatar du compte connecté, et les textes, photos et vidéos préparés par l&apos;utilisateur.</p>
      <p className="mb-3">Ces données sont stockées de façon sécurisée (Supabase, Union européenne), ne sont jamais vendues ni partagées avec des tiers, et servent uniquement à publier ce que l&apos;utilisateur a validé. L&apos;utilisateur peut à tout moment déconnecter un compte ou demander la suppression de ses données à contact@solvelab.fr.</p>
      <h2 className="mt-6 mb-2 font-semibold">Privacy Policy (English)</h2>
      <p className="mb-3">Réseau only stores what is needed to publish its owner&apos;s content: access tokens granted by the platforms after authorization, the connected account name and avatar, and the captions, images and videos prepared by the user. Data is stored securely (Supabase, EU), never sold or shared with third parties, and used only to publish what the user confirmed. The user can disconnect any account or request deletion at any time by writing to contact@solvelab.fr.</p>
    </main>
  );
}
