import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // une page déjà ouverte se réaffiche tout de suite (elle se met à jour derrière, voir Fresh)
  experimental: { staleTimes: { dynamic: 300, static: 300 } },
  // librairies mail (IMAP/SMTP) : chargées telles quelles côté serveur
  serverExternalPackages: ["imapflow", "nodemailer", "mailparser"],
};

export default nextConfig;
