import { mkdtempSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

export const root = resolve(import.meta.dirname, '..');

/**
 * Builds a part of the site for Node, loads it and passes it to `task`. `folder` holds the build, with the
 * pictures in `assets`, and is only there until `task` has finished. `entry` is a file of `src`; the caller knows what it exports.
 */
export async function withSiteBuild<Result>(
  entry: string,
  task: (module: unknown, folder: string) => Result | Promise<Result>,
): Promise<Result> {
  // Inside the project, so the build finds the packages it imports.
  const folder = mkdtempSync(join(root, `.prerender-${entry}-`));
  try {
    await build({
      root,
      configFile: join(root, 'vite.config.ts'),
      logLevel: 'warn',
      build: { ssr: `src/${entry}.tsx`, outDir: folder, copyPublicDir: false, ssrEmitAssets: true },
    });
    const module: unknown = await import(pathToFileURL(join(folder, `${entry}.js`)).href);
    return await task(module, folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}
