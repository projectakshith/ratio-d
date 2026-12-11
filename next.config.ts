import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
  cacheStartUrl: false,
  dynamicStartUrl: false,
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  reloadOnOnline: false,
  fallbacks: {
    image: "/icons/icon-192.png",
  },
  workboxOptions: {
    skipWaiting: false,
    clientsClaim: true,
    // Keep next-pwa's default exclusions and fetch emoji subsets only when needed.
    exclude: [
      /\/_next\/static\/.*(?<!\.p)\.woff2/,
      /\.map$/,
      /^manifest.*\.js$/,
      /noto-color-emoji-.*\.woff2?$/,
    ],
    runtimeCaching: [
      {
        urlPattern: ({ request }) => request.mode === 'navigate',
        handler: "StaleWhileRevalidate",
        options: {
          cacheName: "pages",
          expiration: {
            maxEntries: 32,
            maxAgeSeconds: 60 * 60 * 24 * 7,
          },
        },
      },
      {
        urlPattern: ({ request, url }) => {
          const isSameOrigin = self.origin === url.origin;
          return isSameOrigin && (
            request.headers.get('RSC') === '1' || 
            url.searchParams.has('_rsc') ||
            url.pathname.startsWith('/_next/data/')
          );
        },
        handler: "StaleWhileRevalidate",
        options: {
          cacheName: "next-data",
          expiration: {
            maxEntries: 256,
            maxAgeSeconds: 60 * 60 * 24,
          },
        },
      },
      {
        urlPattern: /\.(?:jpg|jpeg|gif|png|svg|ico|webp)$/i,
        handler: "StaleWhileRevalidate",
        options: {
          cacheName: "static-image-assets",
          expiration: {
            maxEntries: 128,
            maxAgeSeconds: 60 * 60 * 24 * 30,
          },
        },
      },
      {
        urlPattern: /\.(?:mp4|webm|ogg|mp3|wav|flac|aac)$/i,
        handler: "CacheFirst",
        options: {
          cacheName: "static-media-assets",
          expiration: {
            maxEntries: 32,
            maxAgeSeconds: 60 * 60 * 24 * 30,
          },
        },
      },
      {
        urlPattern: /\/fonts\/.+\.(?:otf|ttf|woff2?)$/i,
        handler: "CacheFirst",
        options: {
          cacheName: "local-fonts",
          expiration: {
            maxEntries: 20,
            maxAgeSeconds: 60 * 60 * 24 * 365,
          },
        },
      },
      {
        urlPattern: /\/_next\/static.+\.js$/i,
        handler: "CacheFirst",
        options: {
          cacheName: "next-static-js-assets",
          expiration: {
            maxEntries: 128,
            maxAgeSeconds: 60 * 60 * 24 * 30,
          },
        },
      },
      {
        urlPattern: /\/_next\/static.+\.css$/i,
        handler: "CacheFirst",
        options: {
          cacheName: "next-static-style-assets",
          expiration: {
            maxEntries: 64,
            maxAgeSeconds: 60 * 60 * 24 * 30,
          },
        },
      },
      {
        urlPattern: ({ url }) => url.origin === self.origin,
        handler: "StaleWhileRevalidate",
        options: {
          cacheName: "others",
          expiration: {
            maxEntries: 200,
            maxAgeSeconds: 60 * 60 * 24,
          },
        },
      },
    ],
  },
});

const workerUrl = process.env.NEXT_PUBLIC_WORKER_URL ?? "";
const portalAuthUrl = process.env.NEXT_PUBLIC_PORTAL_AUTH_URL ?? "";
const backendUrls = (process.env.NEXT_PUBLIC_BACKEND_URLS || process.env.NEXT_PUBLIC_BACKEND || "").split(",").map(u => u.trim()).filter(Boolean);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async headers() {
    const connectSrc = [
      "'self'",
      "https://getratiod.lol",
      "https://*.getratiod.lol",
      "https://api.getratiod.lol",
      "https://academia.srmist.edu.in",
      "https://sp.srmist.edu.in",
      "https://srm-pyq-api.onrender.com",
      "https://va.vercel-scripts.com",
      "https://1.1.1.1",
      "https://one.one.one.one",
      portalAuthUrl,
      workerUrl,
      ...backendUrls,
      "http://localhost:*",
      "http://127.0.0.1:*",
      "http://localhost:8000",
      "http://localhost:8001",
      "ws://localhost:*"
    ].filter(Boolean).join(" ");

    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: https://academia.srmist.edu.in https://cdn.discordapp.com https://media.discordapp.net",
              `connect-src ${connectSrc}`,
              "font-src 'self'",
              "frame-src 'self' https: blob: data:",
              "frame-ancestors 'none'",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default withPWA(nextConfig);
