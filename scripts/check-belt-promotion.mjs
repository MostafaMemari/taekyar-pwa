import { rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

const root = path.resolve(import.meta.dirname, "..");
const entry = path.join(root, "tests", "belt-promotion.check.ts");
const outfile = path.join(os.tmpdir(), `taekyar-belt-promotion-${process.pid}.mjs`);

try {
  await build({
    entryPoints: [entry],
    outfile,
    bundle: true,
    format: "esm",
    platform: "node",
    target: "node20",
    logLevel: "silent",
    plugins: [
      {
        name: "at-alias",
        setup(build) {
          build.onResolve({ filter: /^@\// }, (args) =>
            build.resolve(`./${args.path.slice(2)}`, {
              resolveDir: path.join(root, "src"),
              kind: args.kind,
            }),
          );
        },
      },
    ],
  });
  await import(pathToFileURL(outfile).href);
} finally {
  await rm(outfile, { force: true });
}
