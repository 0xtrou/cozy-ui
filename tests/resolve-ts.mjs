// Lets `node --test` load the dependency-free src/spatial/*.ts modules directly. Node's ESM resolver does not
// probe for the .ts extension, and the sources must keep extensionless imports: the shadcn registry copies them
// into user projects, where `.ts` import specifiers would need allowImportingTsExtensions. Registered for the
// whole run:
//   node --import ./tests/resolve-ts.mjs --test tests/*.test.mjs
import { register, registerHooks } from "node:module";
import { resolve, resolveSync } from "./resolve-ts-hooks.mjs";

if (typeof registerHooks === "function") {
  registerHooks({ resolve: resolveSync });
} else {
  // Node 22 before 22.15 has no synchronous hook API yet.
  register("./resolve-ts-hooks.mjs", import.meta.url);
}
