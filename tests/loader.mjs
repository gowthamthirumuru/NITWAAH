import fs from "node:fs";
import module from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC_ROOT = path.join(PROJECT_ROOT, "src");

function resolveWithExtension(basePath) {
  const candidates = [
    basePath,
    `${basePath}.ts`,
    `${basePath}.tsx`,
    path.join(basePath, "index.ts"),
    path.join(basePath, "index.tsx"),
  ];
  return candidates.find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
}

function getFormatForPath(filePath) {
  if (filePath.endsWith(".ts") || filePath.endsWith(".tsx")) {
    return "module-typescript";
  }
  return undefined;
}

module.registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const target = resolveWithExtension(path.join(SRC_ROOT, specifier.slice(2)));
      if (target) {
        return {
          url: pathToFileURL(target).href,
          format: getFormatForPath(target),
          shortCircuit: true,
        };
      }
    }

    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      context.parentURL?.startsWith("file:") &&
      !path.extname(specifier)
    ) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      const target = resolveWithExtension(path.resolve(parentDir, specifier));
      if (target) {
        return {
          url: pathToFileURL(target).href,
          format: getFormatForPath(target),
          shortCircuit: true,
        };
      }
    }

    return nextResolve(specifier, context);
  },
});
