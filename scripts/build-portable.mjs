import fs from 'node:fs';
import path from 'node:path';
import { transform as transformCss } from 'lightningcss';
import { build } from 'vite';

const rootDir = process.cwd();
const tmpOutDir = path.join(rootDir, '.portable-build-tmp');
const distDir = path.join(rootDir, 'dist');
const portableHtmlPath = path.join(distDir, 'duckdb-enterprise-research-report-portable.html');
const CHROME_108_TARGET = { chrome: 108 << 16 };

function toLocalAssetPath(hrefOrSrc) {
  const clean = hrefOrSrc.split('?')[0].split('#')[0].replace(/^\/+/, '');
  return path.join(tmpOutDir, clean);
}

async function run() {
  process.env.NODE_ENV = 'production';
  try {
    await build({
      root: rootDir,
      base: './',
      mode: 'production',
      logLevel: 'info',
      build: {
        outDir: tmpOutDir,
        emptyOutDir: true,
        target: 'chrome108',
        cssTarget: 'chrome108',
        assetsInlineLimit: 100 * 1024 * 1024,
        cssCodeSplit: false,
        rolldownOptions: {
          output: {
            codeSplitting: false,
            format: 'iife',
          },
        },
      },
    });

    const indexHtmlPath = path.join(tmpOutDir, 'index.html');
    if (!fs.existsSync(indexHtmlPath)) {
      throw new Error('Portable build failed: missing generated index.html');
    }

    let html = fs.readFileSync(indexHtmlPath, 'utf8');
    const inlineScripts = [];

    // Inline local stylesheet links and downgrade modern color syntax for Chrome 108+
    html = html.replace(
      /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi,
      (fullTag, href) => {
        if (/^https?:\/\//i.test(href) || href.startsWith('//')) {
          return fullTag;
        }
        const cssPath = toLocalAssetPath(href);
        if (!fs.existsSync(cssPath)) {
          throw new Error(`Portable build failed: CSS asset not found at ${cssPath}`);
        }
        const rawCss = fs.readFileSync(cssPath);
        const { code } = transformCss({
          filename: path.basename(cssPath),
          code: rawCss,
          minify: true,
          targets: CHROME_108_TARGET,
        });
        const cssContent = Buffer.from(code)
          .toString('utf8')
          .replace(/(?<!\\)<\/(style)/gi, '<\\/$1');
        return `<style>\n${cssContent}\n</style>`;
      }
    );

    // Inline local scripts (strip type="module" since bundle is emitted as portable IIFE)
    html = html.replace(
      /<script\b[^>]*src=["']([^"']+)["'][^>]*><\/script>/gi,
      (fullTag, src) => {
        if (/^https?:\/\//i.test(src) || src.startsWith('//')) {
          return fullTag;
        }
        const jsPath = toLocalAssetPath(src);
        if (!fs.existsSync(jsPath)) {
          throw new Error(`Portable build failed: JS asset not found at ${jsPath}`);
        }
        const jsContent = fs
          .readFileSync(jsPath, 'utf8')
          .replace(/(?<!\\)<\/(script)/gi, '<\\/$1');
        inlineScripts.push(jsContent);
        return '';
      }
    );

    if (inlineScripts.length === 0) {
      throw new Error('Portable build failed: no local script bundles found to inline');
    }

    const scriptTags = inlineScripts
      .map((jsContent) => `<script>\n${jsContent}\n</script>`)
      .join('\n');

    html = html.replace(/<\/body>/i, () => `${scriptTags}\n</body>`);

    if (/assets\/index-[^"']+\.(js|css)/i.test(html)) {
      throw new Error('Portable build failed: external local bundle references still remain');
    }

    fs.mkdirSync(distDir, { recursive: true });
    fs.writeFileSync(portableHtmlPath, html, 'utf8');

    const sizeKb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
    console.log(
      `\n✓ Built single portable HTML: dist/duckdb-enterprise-research-report-portable.html (${sizeKb} KB)`
    );
  } finally {
    fs.rmSync(tmpOutDir, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
