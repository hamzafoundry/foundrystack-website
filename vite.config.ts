import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';
import {OFFER_ENDS_AT} from './src/lib/offer';
import {siteSettings} from './src/site-settings';

// Gives the small script in index.html the offer's end time (0 = no offer) from src/site-settings.ts
const offerTime = {
  name: 'offer-time',
  transformIndexHtml: (html: string) =>
    html.replace('__OFFER_ENDS_AT__', String(siteSettings.spotsLeft > 0 ? OFFER_ENDS_AT : 0)),
};

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), offerTime],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
