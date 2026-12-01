import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

const storage = getStorage();

/**
 * Upload a barber profile photo. The file URI is fetched, converted to a blob,
 * and uploaded to `barbers/photos/{shopId}/{barberId}/{timestamp}.jpg`. Returns
 * the public download URL.
 */
export async function uploadBarberPhoto(
  uri: string,
  shopId: string,
  barberId: string
): Promise<string> {
  const response = await fetch(uri);
  const blob = await response.blob();
  const path = `barbers/photos/${shopId}/${barberId}/${Date.now()}.jpg`;
  const r = ref(storage, path);
  await uploadBytes(r, blob, { contentType: blob.type || "image/jpeg" });
  return getDownloadURL(r);
}
