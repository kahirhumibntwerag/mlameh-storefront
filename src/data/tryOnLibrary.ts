export interface TryOnLook {
  id: string;
  createdAt: number;
  image: Blob;
  productSlug: string;
  colorId: string;
  title: string;
  titleAr?: string;
  color: string;
  colorAr?: string;
  colorMatched: boolean;
}

type NewTryOnLook = Omit<TryOnLook, 'id' | 'createdAt' | 'image'> & { image: string };

const databaseName = 'mlameh-try-on-library';
const storeName = 'looks';

function openLibrary(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(storeName, { keyPath: 'id' });
    };
    request.onsuccess = () => {
      const database = request.result;
      database.onversionchange = () => database.close();
      resolve(database);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => {
      reject(new Error('The saved try-on library is busy in another tab.'));
      request.onsuccess = () => request.result.close();
    };
  });
}

async function useStore<T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const database = await openLibrary();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(storeName, mode);
      const request = operation(transaction.objectStore(storeName));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error ?? new Error('Try-on storage operation was interrupted.'));
    });
  } finally {
    database.close();
  }
}

function generatedImageBlob(image: string): Blob {
  const separator = image.indexOf(',');
  const mimeType = /^data:(image\/(?:jpeg|png|webp));base64$/.exec(image.slice(0, separator))?.[1];
  if (separator < 0 || !mimeType) throw new Error('Choose a generated JPEG, PNG or WebP preview.');

  const decoded = atob(image.slice(separator + 1));
  const validSignature =
    (mimeType === 'image/jpeg' && decoded.startsWith('\xFF\xD8\xFF')) ||
    (mimeType === 'image/png' && decoded.startsWith('\x89PNG\r\n\x1A\n')) ||
    (mimeType === 'image/webp' && decoded.startsWith('RIFF') && decoded.slice(8, 12) === 'WEBP');
  if (!validSignature) throw new Error('The generated preview is not a valid image.');

  const bytes = Uint8Array.from(decoded, byte => byte.charCodeAt(0));
  return new Blob([bytes], { type: mimeType });
}

export async function saveTryOnLook(input: NewTryOnLook): Promise<TryOnLook> {
  const image = generatedImageBlob(input.image);
  const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
  const look: TryOnLook = {
    id,
    createdAt: Date.now(),
    image,
    productSlug: input.productSlug,
    colorId: input.colorId,
    title: input.title,
    titleAr: input.titleAr,
    color: input.color,
    colorAr: input.colorAr,
    colorMatched: input.colorMatched,
  };
  await useStore('readwrite', store => store.add(look));
  return look;
}

export async function listTryOnLooks(): Promise<TryOnLook[]> {
  const looks = await useStore<TryOnLook[]>('readonly', store => store.getAll());
  return looks.sort((left, right) => right.createdAt - left.createdAt);
}

export async function removeTryOnLook(id: string): Promise<void> {
  await useStore('readwrite', store => store.delete(id));
}

export async function clearTryOnLooks(): Promise<void> {
  await useStore('readwrite', store => store.clear());
}
