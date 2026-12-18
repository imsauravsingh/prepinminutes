// Lets node run PrepMotion's .ts files directly: extensionless relative imports resolve to .ts.
import { registerHooks } from "node:module";

registerHooks({
  resolve(spec, ctx, next) {
    // The app's "@/" alias, so checks can load lesson files that import shared code.
    if (spec.startsWith("@/")) spec = new URL(`../../../${spec.slice(2)}`, import.meta.url).href;
    try {
      return next(spec, ctx);
    } catch (e) {
      if (/^(\.|file:)/.test(spec) && !/\.[a-z]+$/i.test(spec)) return next(`${spec}.ts`, ctx);
      throw e;
    }
  },
});
