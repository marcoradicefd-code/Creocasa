import type { NextConfig } from "next";

// Security headers applicati a tutte le risposte. Set "sicuro e non-breaking": difesa in
// profondita' senza rischi. NB: una CSP stretta NON e' qui di proposito - Next App Router
// inietta script inline (RSC streaming) che richiederebbero nonce via middleware; con la
// superficie XSS gia' verificata nulla (input utente mai in HTML, JSON-LD escapato), la CSP
// resta un follow-up deliberato, non un blocco al lancio.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  // HSTS: onorato solo su HTTPS (ignorato su localhost). Senza includeSubDomains/preload
  // per non vincolare eventuali sottodomini dell'agenzia.
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
