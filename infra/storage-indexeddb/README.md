# @hmpt/infra-storage-indexeddb

`openReadingDatabase()` returns adapters for every repository port over one IndexedDB
database (`challenges`, `settings`, `achievements`). IndexedDB — not localStorage — because
the service worker reads the same state to decide on reminders.

`keepOnDevice()` (`@hmpt/infra-storage-indexeddb/durability`, page only) asks the browser for
persistent storage, so the database is never evicted when the device runs short of space or
the app goes unused — only the reader can clear it. The page calls it on every start.
