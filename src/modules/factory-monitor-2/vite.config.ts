import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      {
        name:'sevago-shared-svg-data',
        resolveId(id){if(id==='virtual:sevago-icon-data')return '\0sevago-icon-data';},
        load(id){if(id!=='\0sevago-icon-data')return;const root=path.resolve(__dirname,'../../..');const registry=JSON.parse(fs.readFileSync(path.join(root,'src/shared-icon-registry.json'),'utf8'));const records=Object.values(registry.icons).flatMap((item:any)=>[item,...Object.values(item.variants||{})]);const svgAssets=Object.fromEntries(records.map((item:any)=>[item.asset,fs.readFileSync(path.join(root,item.asset),'utf8')]));return 'export default '+JSON.stringify({...registry,svgAssets});}
      },
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
