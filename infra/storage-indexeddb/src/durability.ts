/*
 * Without being asked, the browser keeps the reader's database as "best-effort" storage: it
 * may evict it, whole and without warning, when the device runs short of space or the site
 * goes unused for a while. Asking for persistent storage takes it off that list — Chrome
 * grants it without a prompt to an installed app or a site the reader engages with, Safari to
 * a home-screen app, Firefox asks the reader. Only the reader can then clear it (site data,
 * or uninstalling).
 *
 * Page only: `persist()` is not exposed to workers (the service worker never needs it — the
 * grant covers the whole origin). Typed by hand, as this package compiles against the
 * WebWorker lib.
 */

interface PersistableStorage {
  persisted?: () => Promise<boolean>;
  persist?: () => Promise<boolean>;
}

/**
 * Asks the browser to keep the reader's data on the device for good. Resolves to whether it
 * is now kept; never rejects. Cheap to call on every start: the grant depends on the browser's
 * view of the site (installed, engaged with…), which can change between visits.
 */
export async function keepOnDevice(storage: PersistableStorage | undefined = navigator.storage): Promise<boolean> {
  try {
    if (!storage?.persist) return false;
    if (await storage.persisted?.()) return true;
    return await storage.persist();
  } catch {
    return false; // an old or locked-down browser: the data stays best-effort, nothing breaks
  }
}
