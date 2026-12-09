// Resolve hooks registered by tests/resolve-ts.mjs: extensionless relative imports get their .ts extension.
// Two flavours of the same rule, because Node ships the synchronous registerHooks() only from 22.15 on and
// the asynchronous register() elsewhere: the synchronous nextResolve() returns the entry (or throws), the
// asynchronous one returns a promise.
const hasExtension = (specifier) => /\.[a-z]+$/i.test(specifier);
const wantsTs = (specifier) => specifier.startsWith(".") && !hasExtension(specifier);
const isNotFound = (error) => error?.code === "ERR_MODULE_NOT_FOUND";

export async function resolve(specifier, context, nextResolve) {
  if (wantsTs(specifier)) {
    try {
      return await nextResolve(`${specifier}.ts`, context);
    } catch (error) {
      if (!isNotFound(error)) throw error;
    }
  }
  return nextResolve(specifier, context);
}

export function resolveSync(specifier, _context, nextResolve) {
  if (wantsTs(specifier)) {
    try {
      return nextResolve(`${specifier}.ts`);
    } catch (error) {
      if (!isNotFound(error)) throw error;
    }
  }
  return nextResolve(specifier);
}
