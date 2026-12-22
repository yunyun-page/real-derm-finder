import react from '@vitejs/plugin-react';
import { cloudflare } from '@cloudflare/vite-plugin';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    cloudflare({
      configPath: './wrangler.jsonc',
    }),
  ],
  environments: {
    client: {
      build: {
        rolldownOptions: {
          output: {
            codeSplitting: {
              groups: [
                {
                  name: 'vendor-react',
                  test: /node_modules[\\/](react|react-dom)[\\/]/,
                },
                {
                  name: 'vendor-leaflet',
                  test: /node_modules[\\/]leaflet[\\/]/,
                },
              ],
            },
          },
        },
      },
    },
  },
});
