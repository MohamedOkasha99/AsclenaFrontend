/**
 * Signed-URL upload flow.
 *
 *   POST /uploads/sign  { filename, mime, size }
 *   → { upload_id, url, method, headers, file_id, expires_at }
 *
 *   client PUTs the bytes to `url` with `headers`, then resource
 *   creation posts `file_id` (e.g. POST /patients/:id/imaging).
 */
import { api } from "@/lib/api";
import type { SignedUploadUrl } from "@/types/api";

const USE_MOCK = !import.meta.env.VITE_API_BASE_URL;

export interface SignUploadInput {
  filename: string;
  mime: string;
  size: number;
}

export async function signUpload(input: SignUploadInput): Promise<SignedUploadUrl> {
  if (USE_MOCK) {
    return {
      upload_id: `up_${Math.random().toString(36).slice(2, 8)}`,
      file_id: `f_${Math.random().toString(36).slice(2, 8)}`,
      url: URL.createObjectURL(new Blob()),
      method: "PUT",
      headers: { "Content-Type": input.mime },
      expires_at: new Date(Date.now() + 60_000).toISOString(),
    };
  }
  return api.post<SignedUploadUrl>("/uploads/sign", input);
}

/** Upload a single file with progress reporting via XHR. */
export function uploadFile(
  signed: SignedUploadUrl,
  file: File,
  onProgress?: (pct: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(signed.method, signed.url, true);
    for (const [k, v] of Object.entries(signed.headers)) xhr.setRequestHeader(k, v);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress((e.loaded / e.total) * 100);
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new Error(`Upload failed: ${xhr.status}`));
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.send(file);
  });
}

export async function uploadSingle(file: File, onProgress?: (pct: number) => void) {
  const signed = await signUpload({
    filename: file.name,
    mime: file.type || "application/octet-stream",
    size: file.size,
  });
  await uploadFile(signed, file, onProgress);
  return signed.file_id;
}