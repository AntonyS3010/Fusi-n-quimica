import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {viteSingleFile} from 'vite-plugin-singlefile';
import {fileURLToPath} from 'node:url';
const local=(s:string)=>fileURLToPath(new URL(s,import.meta.url));
const fonts=[
 ['Unbounded',700,'unbounded-latin-700-normal.woff2'],
 ['Unbounded',500,'unbounded-latin-700-normal.woff2'],
 ['Atkinson Hyperlegible Next',400,'atkinson-hyperlegible-next-latin-400-normal.woff2'],
 ['Atkinson Hyperlegible Next',700,'atkinson-hyperlegible-next-latin-700-normal.woff2'],
 ['Atkinson Hyperlegible Mono',400,'atkinson-hyperlegible-mono-latin-400-normal.woff2'],
].map(([family,weight,file])=>'@font-face{font-family:"'+family+'";font-weight:'+weight+';font-style:normal;font-display:swap;src:url("./assets/fonts/'+file+'") format("woff2");}').join('\n');
export default defineConfig({
  plugins:[{name:'arc-local-fonts',enforce:'pre',transform(code,id){if(id.endsWith('/src/index.css'))return code.replace(/^@import '@fontsource\/[^']+';\s*$/gm,'')+'\n'+fonts;}},react(),viteSingleFile()],
  resolve:{alias:{'react-router-dom':local('./local/router.tsx'),gsap:local('./local/animacion.ts')}},
  define:{'import.meta.env.VITE_API_URL':JSON.stringify('')},
  base:'./',build:{outDir:'dist-local',emptyOutDir:true,assetsInlineLimit:100000000,rollupOptions:{output:{inlineDynamicImports:true}},chunkSizeWarningLimit:3500},
});
