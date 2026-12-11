export type CashOutStory = {
  id: string;
  title: string;
  image: File;
  postedAt: number;
};

const databaseName = "worm-app-3:stories";
const storeName = "cash-out-stories";

function openStoryDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withStoryStore<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>) {
  const database = await openStoryDatabase();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(storeName, mode);
      const request = run(transaction.objectStore(storeName));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error ?? request.error);
    });
  } finally {
    database.close();
  }
}

export async function readCashOutStories(): Promise<CashOutStory[]> {
  const stories: CashOutStory[] = await withStoryStore("readonly", (store) => store.getAll());
  return stories.sort((a, b) => b.postedAt - a.postedAt);
}

export async function saveCashOutStory(image: File, title: string): Promise<CashOutStory> {
  const postedAt = Date.now();
  const nonce = crypto.getRandomValues(new Uint32Array(2)).join("-");
  const story = { id: `${postedAt}-${nonce}`, title, image, postedAt };
  await withStoryStore("readwrite", (store) => store.add(story));
  return story;
}
