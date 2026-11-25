import { ApiError, jsonBody, request } from "@/lib/api/http";

export type UploadPurpose =
  | "lesson-video"
  | "lesson-file"
  | "lesson-attachment"
  | "course-thumbnail"
  | "programme-cover"
  | "site-logo";

export interface SignedUpload {
  uploadUrl: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  resourceType: string;
  maxBytes: number;
  chunkBytes: number;
}

export interface UploadedFile {
  url: string;
  bytes: number;
  format: string | null;
  /** Seconds, for videos */
  duration: number | null;
  originalName: string;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

export function extensionOf(name: string): string | null {
  const match = name.match(/\.([a-z0-9]{1,8})$/i);
  return match ? match[1].toLowerCase() : null;
}

/** Staff uploads: asks our server for permission, then uploads straight to Cloudinary */
export async function uploadFile(
  file: File,
  target: { purpose: UploadPurpose; lessonId?: string; courseId?: string; programmeId?: string },
  onProgress?: (percent: number) => void
): Promise<UploadedFile> {
  const signed = await request<SignedUpload>("/api/admin/uploads/sign", jsonBody(target), "The upload couldn't start.");
  return uploadSigned(file, signed, onProgress);
}

/**
 * Uploads with a permission the server already gave.
 * Files larger than about 20 MB go in pieces, so a dropped connection costs one piece, not the whole file.
 */
export async function uploadSigned(file: File, signed: SignedUpload, onProgress?: (percent: number) => void): Promise<UploadedFile> {
  if (file.size > signed.maxBytes) {
    throw new ApiError(`This file is ${formatBytes(file.size)}. Files can be up to ${formatBytes(signed.maxBytes)}.`, 413);
  }

  const total = file.size;
  const chunk = signed.chunkBytes;
  const uploadId = total > chunk ? crypto.randomUUID() : null;
  let result: Record<string, any> | null = null;

  for (let start = 0; start === 0 || start < total; start += chunk) {
    const end = Math.min(start + chunk, total);
    result = await sendPart(
      file.slice(start, end),
      file.name,
      signed,
      uploadId ? { id: uploadId, start, end: Math.max(end - 1, 0), total } : null,
      (loaded) => onProgress?.(Math.min(100, Math.round(((start + loaded) / Math.max(total, 1)) * 100)))
    );
    if (total === 0) break;
  }

  if (!result?.secure_url) throw new ApiError("The upload didn't finish. Try again.", 0);
  onProgress?.(100);
  return {
    url: result.secure_url,
    bytes: result.bytes ?? total,
    format: result.format ?? extensionOf(file.name),
    duration: typeof result.duration === "number" ? Math.round(result.duration) : null,
    originalName: file.name,
  };
}

function sendPart(
  part: Blob,
  fileName: string,
  signed: SignedUpload,
  range: { id: string; start: number; end: number; total: number } | null,
  onLoaded: (bytes: number) => void
): Promise<Record<string, any>> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("file", part, fileName);
    form.append("api_key", signed.apiKey);
    form.append("timestamp", String(signed.timestamp));
    form.append("signature", signed.signature);
    form.append("folder", signed.folder);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", signed.uploadUrl);
    if (range) {
      xhr.setRequestHeader("X-Unique-Upload-Id", range.id);
      xhr.setRequestHeader("Content-Range", `bytes ${range.start}-${range.end}/${range.total}`);
    }
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onLoaded((event.loaded / event.total) * part.size);
    };
    xhr.onload = () => {
      let body: any = null;
      try {
        body = xhr.responseText ? JSON.parse(xhr.responseText) : null;
      } catch {
        body = null;
      }
      if (xhr.status >= 200 && xhr.status < 300) resolve(body ?? {});
      else reject(new ApiError(body?.error?.message ? `The upload failed: ${body.error.message}` : "The upload failed. Try again.", xhr.status));
    };
    xhr.onerror = () => reject(new ApiError("The upload was interrupted. Check your connection and try again.", 0));
    xhr.send(form);
  });
}
