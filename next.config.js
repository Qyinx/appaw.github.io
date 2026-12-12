const os = require('os');

/** @type {import('next').NextConfig} */
const AGENT_LINK_HEADER =
  '<https://appaw.store/.well-known/api-catalog>; rel="api-catalog", <https://appaw.store/llms.txt>; rel="describedby"; type="text/plain", <https://appaw.store/.well-known/agent-skills/index.json>; rel="describedby"; type="application/json", </sitemap.xml>; rel="sitemap"';

function lanDevOrigins() {
  const hosts = new Set();
  for (const addrs of Object.values(os.networkInterfaces())) {
    for (const addr of addrs || []) {
      const family = addr.family === 4 || addr.family === 'IPv4';
      if (family && !addr.internal) hosts.add(addr.address);
    }
  }
  return [...hosts];
}

const isProd = process.env.NODE_ENV === 'production';

const nextConfig = {
  // Phone/LAN testing: `next dev --hostname 0.0.0.0` does not allow 192.168.x.x
  // unless listed. Without this, Safari loads HTML but /_next JS is blocked —
  // hamburger and buttons never hydrate.
  allowedDevOrigins: lanDevOrigins(),
  // Static export for production deploy only. Dev needs API routes (/api/admin/*).
  ...(isProd ? { output: 'export' } : {}),
  trailingSlash: true,
  // Inline CSS into HTML so Clarity (and similar) capture styles in the DOM snapshot.
  // Hashed /_next/static/css/*.css files are deleted on each GitHub Pages deploy;
  // Clarity refetches those URLs at replay time and otherwise shows unstyled HTML.
  experimental: {
    // Cap collect workers — default (cpus-1) thrashs Windows when RAM is tight.
    cpus: 4,
    staticGenerationMaxConcurrency: 4,
    inlineCss: true,
    optimizePackageImports: ['lucide-react'],
  },
  images: {
    unoptimized: true,
    qualities: [75, 85, 90, 100],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          ...(isProd
            ? [
                {
                  key: 'Strict-Transport-Security',
                  value: 'max-age=31536000; includeSubDomains',
                },
              ]
            : []),
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Link', value: AGENT_LINK_HEADER },
        ],
      },
      {
        source: '/images-optimized/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      // Immutable only in production. In `next dev` this traps stale Turbopack
      // chunks (e.g. removed async loaders like jspdf-autotable) and breaks HMR.
      ...(isProd
        ? [
            {
              source: '/_next/static/:path*',
              headers: [
                {
                  key: 'Cache-Control',
                  value: 'public, max-age=31536000, immutable',
                },
              ],
            },
          ]
        : []),
    ];
  },
  // Dev / next start only — ignored by static export (GitHub Pages).
  // Production: public/_redirects (302) + patch-gh-pages-spa-fallback.mjs for GH Pages.
  async redirects() {
    return [
      {
        source: '/admin/trade-cards',
        destination: '/collection/list/',
        permanent: false,
      },
      {
        source: '/admin/trade-cards/',
        destination: '/collection/list/',
        permanent: false,
      },
      {
        source: '/zh/admin/trade-cards',
        destination: '/zh/collection/list/',
        permanent: false,
      },
      {
        source: '/zh/admin/trade-cards/',
        destination: '/zh/collection/list/',
        permanent: false,
      },
      {
        source: '/guides/regrade-or-reholder',
        destination: '/guides/psa-reholder-guide/',
        permanent: true,
      },
      {
        source: '/guides/regrade-or-reholder/',
        destination: '/guides/psa-reholder-guide/',
        permanent: true,
      },
      {
        source: '/zh/guides/regrade-or-reholder',
        destination: '/zh/guides/psa-reholder-guide/',
        permanent: true,
      },
      {
        source: '/zh/guides/regrade-or-reholder/',
        destination: '/zh/guides/psa-reholder-guide/',
        permanent: true,
      },
      {
        source: '/business/psa-protector',
        destination: '/products/psa-protectors/',
        permanent: true,
      },
      {
        source: '/business/psa-protector/',
        destination: '/products/psa-protectors/',
        permanent: true,
      },
      {
        source: '/zh/business/psa-protector',
        destination: '/zh/products/psa-protectors/',
        permanent: true,
      },
      {
        source: '/zh/business/psa-protector/',
        destination: '/zh/products/psa-protectors/',
        permanent: true,
      },
      {
        source: '/business/card-trading',
        destination: '/business/',
        permanent: true,
      },
      {
        source: '/business/card-trading/',
        destination: '/business/',
        permanent: true,
      },
      {
        source: '/business/card-trading/:path*',
        destination: '/business/',
        permanent: true,
      },
      {
        source: '/zh/business/card-trading',
        destination: '/zh/business/',
        permanent: true,
      },
      {
        source: '/zh/business/card-trading/',
        destination: '/zh/business/',
        permanent: true,
      },
      {
        source: '/zh/business/card-trading/:path*',
        destination: '/zh/business/',
        permanent: true,
      },
      // Doubled locale prefix (already-localized `/zh/...` hrefs passed through LocalLink).
      {
        source: '/zh/zh',
        destination: '/zh/',
        permanent: true,
      },
      {
        source: '/zh/zh/',
        destination: '/zh/',
        permanent: true,
      },
      {
        source: '/zh/zh/:path*',
        destination: '/zh/:path*',
        permanent: true,
      },
    ];
  },
  // Proxy image requests through Next.js in dev to avoid CORS issues.
  // (rewrites are ignored in static export builds — in production the backend
  //  must have CORS configured for the deployed origin)
  // Note: `/api/imgproxy` is now obsolete — images are fetched directly
  // from the backend URL and the backend must allow CORS for the site.
  // Custom domain (appaw.store) - no basePath needed
  async rewrites() {
    return {
      beforeFiles: [
        // Static Bloomberg terminal HTML lives in public/ (not an App Router page).
        // next dev does not directory-index public/**/index.html — map clean URL.
        // Static export / GH Pages still serve the file as /poku/dashboard/index.html.
        {
          source: '/poku/dashboard',
          destination: '/poku/dashboard/index.html',
        },
        {
          source: '/poku/dashboard/',
          destination: '/poku/dashboard/index.html',
        },
        {
          source: '/poku/dashboard/oripa-column',
          destination: '/poku/dashboard/oripa-column.html',
        },
        {
          source: '/poku/dashboard/oripa-column/',
          destination: '/poku/dashboard/oripa-column.html',
        },
        {
          source: '/collection/p/:id((?!view|_)[^/]+)/',
          destination: '/collection/p/view/',
        },
        {
          source: '/zh/collection/p/:id((?!view|_)[^/]+)/',
          destination: '/zh/collection/p/view/',
        },
        {
          source: '/admin/psa-grading/orders/:orderId((?!view)[^/]+)/',
          destination: '/admin/psa-grading/orders/view/',
        },
        {
          source: '/zh/admin/psa-grading/orders/:orderId((?!view)[^/]+)/',
          destination: '/zh/admin/psa-grading/orders/view/',
        },
        {
          source: '/admin/psa-grading/batches/:referenceCode((?!view|new)[^/]+)/',
          destination: '/admin/psa-grading/batches/view/',
        },
        {
          source: '/zh/admin/psa-grading/batches/:referenceCode((?!view|new)[^/]+)/',
          destination: '/zh/admin/psa-grading/batches/view/',
        },
      ],
    };
  },
}

module.exports = nextConfig
