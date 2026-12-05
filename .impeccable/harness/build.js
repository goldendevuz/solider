const path = require("path"), fs = require("fs"), { builtinModules } = require("module");
const root = path.resolve(__dirname, "../..");
const esbuild = require(root + "/node_modules/.pnpm/esbuild@0.25.12/node_modules/esbuild");
const postcss = require(require.resolve("postcss", { paths: [require.resolve("@tailwindcss/postcss", { paths: [root] })] }));
const tw = require(require.resolve("@tailwindcss/postcss", { paths: [root] }));
const here = __dirname;
const alias = { "convex/react": "convex-react.js", "@workos-inc/authkit-nextjs/components": "authkit.js", "next/navigation": "next-navigation.js", "next/link": "next-link.jsx", "next/dynamic": "next-dynamic.jsx", "next/image": "next-image.jsx", "next/headers": "next-headers.js", "@/lib/db/convex-client": "convex-client.js", "@/app/api/workos": "workos.js" };
const plugin = { name: "mocks", setup(b) {
  b.onResolve({ filter: /^(convex\/react|@workos-inc\/authkit-nextjs\/components|next\/(navigation|link|dynamic|image|headers)|@\/lib\/db\/convex-client|@\/app\/api\/workos)$/ }, (a) => ({ path: path.join(here, alias[a.path]) }));
  const bi = new RegExp("^(node:.*|" + builtinModules.filter((m) => !m.includes("/")).join("|") + ")(/.*)?$");
  b.onResolve({ filter: bi }, (a) => ({ path: a.path, namespace: "empty" }));
  b.onLoad({ filter: /.*/, namespace: "empty" }, () => ({ contents: "module.exports = {}", loader: "js" }));
} };
(async () => {
  await esbuild.build({ entryPoints: [here + "/entry.jsx"], bundle: true, outfile: here + "/out/app.js", plugins: [plugin], jsx: "automatic", tsconfig: root + "/tsconfig.json", format: "iife", logLevel: "error",
    loader: { ".css": "empty", ".svg": "dataurl", ".png": "dataurl" }, define: { "process.env.NODE_ENV": '"development"' },
    banner: { js: "window.process={env:{NODE_ENV:'development',NEXT_PUBLIC_CONVEX_URL:'https://demo.convex.cloud',NEXT_PUBLIC_BASE_URL:'http://localhost'},platform:'browser',cwd:()=>'/'};window.global=window;" } });
  const from = root + "/app/globals.css";
  const css = await postcss([tw({ base: root })]).process(fs.readFileSync(from, "utf8"), { from, to: here + "/out/app.css" });
  fs.writeFileSync(here + "/out/app.css", css.css);
  fs.writeFileSync(here + "/out/index.html", `<!doctype html><html lang="uz" class="h-full"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link href="https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;600;700;800&family=Martian+Mono:wght@400;600&display=swap" rel="stylesheet"><link rel="stylesheet" href="app.css"><style>:root{--font-golos:"Golos Text";--font-martian:"Martian Mono"}</style></head><body class="antialiased h-full"><div id="root"></div><script src="fixtures.js"></script><script src="app.js"></script></body></html>`);
  console.log("built", (fs.statSync(here + "/out/app.js").size / 1e6).toFixed(1), "MB js", (css.css.length / 1e3) | 0, "KB css");
})().catch((e) => { console.error(String(e.message || e).slice(0, 3000)); process.exit(1); });
