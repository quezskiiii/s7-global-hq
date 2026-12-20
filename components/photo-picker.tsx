"use client";

import { useRef, useState } from "react";
import { Camera, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import {
  MAX_PHOTOS,
  PHOTO_ACCEPT_ATTR,
  validateSelectedPhoto,
} from "@/lib/photo-rules";

export interface PickedPhoto {
  file: File;
  previewUrl: string;
}

/**
 * Compress a decodable image to a max-1600px JPEG so uploads stay
 * small (photos are stored in the DB). HEIC and anything the browser
 * cannot decode pass through unchanged; the server validates bytes.
 */
export async function preparePhoto(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    for (const quality of [0.82, 0.65, 0.5]) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality),
      );
      if (blob && blob.size <= 900_000) return blob;
      if (blob && quality === 0.5) return blob;
    }
    return file;
  } catch {
    return file;
  }
}

export function PhotoPicker({
  photos,
  onChange,
}: {
  photos: PickedPhoto[];
  onChange: (photos: PickedPhoto[]) => void;
}) {
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function addFiles(list: FileList | null): void {
    if (!list) return;
    const errors: string[] = [];
    const next = [...photos];
    for (const file of Array.from(list)) {
      if (next.length >= MAX_PHOTOS) {
        errors.push(`Up to ${MAX_PHOTOS} photos per request.`);
        break;
      }
      const problem = validateSelectedPhoto(file);
      if (problem) {
        errors.push(problem);
        continue;
      }
      next.push({ file, previewUrl: URL.createObjectURL(file) });
    }
    setError(errors[0] ?? "");
    onChange(next);
    if (inputRef.current) inputRef.current.value = "";
  }

  function remove(index: number): void {
    const target = photos[index];
    if (target) URL.revokeObjectURL(target.previewUrl);
    onChange(photos.filter((_, i) => i !== index));
  }

  return (
    <div className="grid gap-2">
      <Label htmlFor="bf-photos">
        Upload photos for a flat quote (up to {MAX_PHOTOS})
      </Label>
      <input
        ref={inputRef}
        id="bf-photos"
        type="file"
        accept={PHOTO_ACCEPT_ATTR}
        multiple
        className="hidden"
        onChange={(e) => addFiles(e.target.files)}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-600 px-3 py-4 text-sm font-semibold text-slate-300 transition hover:border-cyan-400 hover:text-cyan-200"
      >
        <Camera className="h-4 w-4" aria-hidden />
        {photos.length === 0
          ? "Add photos of everything going"
          : `Add more photos (${photos.length}/${MAX_PHOTOS})`}
      </button>
      <p className="text-xs text-slate-500">
        JPG, PNG, WEBP, or HEIC, up to 10MB each. Photos go only to the
        owner for your quote — never posted publicly.
      </p>
      {error && <p className="text-sm text-red-300">{error}</p>}
      {photos.length > 0 && (
        <ul className="grid grid-cols-4 gap-2 sm:grid-cols-5">
          {photos.map((photo, i) => (
            <li key={photo.previewUrl} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.previewUrl}
                alt={`Upload preview ${i + 1}: ${photo.file.name}`}
                className="h-20 w-full rounded-lg border border-slate-700 bg-slate-900 object-cover"
              />
              <button
                type="button"
                onClick={() => remove(i)}
                aria-label={`Remove photo ${i + 1}`}
                className="absolute right-1 top-1 rounded-full bg-slate-950/80 p-1 text-slate-200 transition hover:text-red-300"
              >
                <X className="h-3.5 w-3.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
