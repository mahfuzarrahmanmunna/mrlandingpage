"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { IMAGE_TYPES, MAX_UPLOAD_BYTES } from "@/lib/upload";
import { ListEditor } from "./ListEditor";
import type { Img } from "./product-form";
import { AdminField, inputCls } from "./ui";

const MAX_DIMENSION = 2000;
/** Larger files are shrunk: multi-megabyte originals make the storefront photos time out. */
const SHRINK_ABOVE_BYTES = 400 * 1024;

/** Shrinks heavy photos in the browser; small files are sent untouched. */
async function prepare(file: File): Promise<Blob> {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error("Use a JPG, PNG, WebP or GIF image.");
  const fits = file.size <= MAX_UPLOAD_BYTES;
  if (file.size <= SHRINK_ABOVE_BYTES || (fits && file.type === "image/gif")) return file;
  if (file.type === "image/gif") throw new Error("GIF is too large (max 4 MB).");

  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) {
    if (fits) return file;
    throw new Error("This image could not be read.");
  }
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const encode = (type: string) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.88));
  // Browsers without WebP encoding return a PNG. JPEG would lose a logo's transparency,
  // so it is used only for photos that cannot be sent as they are.
  if (fits) {
    const webp = await encode("image/webp");
    return webp && webp.type === "image/webp" && webp.size < file.size ? webp : file;
  }
  for (const type of ["image/webp", "image/jpeg"]) {
    const blob = await encode(type);
    if (blob && blob.size <= MAX_UPLOAD_BYTES) return blob;
  }
  throw new Error("Image is too large (max 4 MB).");
}

type OnBusy = (delta: 1 | -1) => void;

/** Uploads files, returning the URLs that succeeded; failures end up in `error`. */
function useImageUpload(onBusy: OnBusy) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function upload(files: File[]) {
    if (!files.length) return [];
    setUploading(true);
    setError("");
    onBusy(1);
    const urls: string[] = [];
    const failures: string[] = [];
    try {
      for (const file of files) {
        try {
          const blob = await prepare(file);
          const body = new FormData();
          body.set("image", blob, file.name);
          const res = await fetch("/api/admin/upload", { method: "POST", body });
          if (res.status === 401) {
            router.replace("/admin/login");
            return urls;
          }
          const data = await res.json().catch(() => null);
          if (!res.ok || !data?.url) throw new Error(data?.error ?? "Upload failed.");
          urls.push(data.url);
        } catch (err) {
          const text = err instanceof TypeError ? "Network error. Please retry." : (err as Error).message;
          failures.push(`${file.name}: ${text}`);
        }
      }
      return urls;
    } finally {
      setError(failures.join(" "));
      setUploading(false);
      onBusy(-1);
    }
  }

  return { upload, uploading, error, setError };
}

function FileButton({
  children,
  label,
  multiple,
  disabled,
  onFiles,
  className = "",
}: {
  children: ReactNode;
  label?: string;
  multiple?: boolean;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
  className?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button
        type="button"
        aria-label={label}
        disabled={disabled}
        onClick={() => input.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const files = [...e.dataTransfer.files];
          onFiles(multiple ? files : files.slice(0, 1));
        }}
        className={`min-h-11 rounded-[var(--radius-sm)] border border-dashed border-steel px-4 text-sm text-graphite transition hover:border-ink hover:text-ink disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      >
        {children}
      </button>
      <input
        ref={input}
        type="file"
        hidden
        accept={IMAGE_TYPES.join(",")}
        multiple={multiple}
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = ""; // lets the same file be picked again
          onFiles(files);
        }}
      />
    </>
  );
}

function Thumb({ url, alt }: { url: string; alt: string }) {
  return (
    <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-[var(--radius-sm)] border border-rule bg-linen">
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- saved URLs may use hosts next/image does not allow
        <img src={url} alt={alt} className="size-full object-contain" />
      ) : (
        <span className="text-xs text-mist">No image</span>
      )}
    </div>
  );
}

/** One optional image (logo, share image). */
export function ImageField({
  label,
  value,
  onChange,
  onBusy,
  error,
  hint,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  onBusy: OnBusy;
  error?: string;
  hint?: string;
}) {
  const { upload, uploading, error: uploadError } = useImageUpload(onBusy);
  const problem = uploadError || error;
  return (
    <div role="group" aria-label={label}>
      <span className="mb-1.5 block text-xs font-semibold text-graphite">{label}</span>
      <div className="flex items-center gap-4">
        <Thumb url={value} alt={label} />
        <div className="flex flex-wrap gap-2">
          <FileButton
            disabled={uploading}
            onFiles={async (files) => {
              const [url] = await upload(files);
              if (url) onChange(url);
            }}
          >
            {uploading ? "Uploading…" : value ? "Change image" : "Upload image"}
          </FileButton>
          {value ? (
            <button type="button" disabled={uploading} onClick={() => onChange("")} className="min-h-11 rounded px-2 text-xs text-danger hover:bg-danger-soft disabled:opacity-30">
              Remove
            </button>
          ) : null}
        </div>
      </div>
      {problem ? (
        <p role="alert" className="mt-1 text-xs text-danger">
          {problem}
        </p>
      ) : hint ? (
        <p className="mt-1 text-xs text-mist">{hint}</p>
      ) : null}
    </div>
  );
}

/** Ordered image list with multi-file upload. */
export function ImagesEditor({
  items,
  onChange,
  onBusy,
  altBase,
  max = 12,
}: {
  items: Img[];
  onChange: (v: Img[]) => void;
  onBusy: OnBusy;
  /** Starting alt text for new images, e.g. the product title. */
  altBase: string;
  max?: number;
}) {
  const { upload, uploading, error, setError } = useImageUpload(onBusy);
  // Other fields can be edited while an upload runs, so apply results to the latest props.
  const latest = useRef({ items, onChange });
  useEffect(() => {
    latest.current = { items, onChange };
  });
  const room = max - items.length;

  async function add(files: File[]) {
    if (!files.length) return;
    const urls = await upload(files.slice(0, room));
    if (files.length > room) setError(`Only ${max} images are allowed; the extra files were skipped.`);
    if (!urls.length) return;
    const { items: now, onChange: apply } = latest.current;
    const alt = (altBase.trim() || "Product image").slice(0, 190);
    apply([...now, ...urls.map((url, i) => ({ url, alt: `${alt} ${now.length + i + 1}`, placeholder: false }))]);
  }

  async function replace(index: number, files: File[]) {
    const [url] = await upload(files);
    if (!url) return;
    const { items: now, onChange: apply } = latest.current;
    apply(now.map((img, i) => (i === index ? { ...img, url, placeholder: false } : img)));
  }

  return (
    <div className="grid gap-3">
      <ListEditor
        items={items}
        onChange={onChange}
        max={max}
        locked={uploading}
        empty="No images yet. Upload photos from your device."
        render={(img, update, i) => (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Thumb url={img.url} alt={img.alt} />
            <div className="grid flex-1 gap-3">
              <AdminField label="Alt text (describe the image)">
                <input className={inputCls} value={img.alt} onChange={(e) => update({ alt: e.target.value })} />
              </AdminField>
              <div className="flex flex-wrap items-center gap-4">
                <FileButton label={`Change image ${i + 1}`} disabled={uploading} onFiles={(files) => replace(i, files)}>
                  Change image
                </FileButton>
                <label className="flex min-h-10 items-center gap-2 text-xs text-graphite">
                  <input type="checkbox" checked={img.placeholder} onChange={(e) => update({ placeholder: e.target.checked })} />
                  Placeholder
                </label>
              </div>
            </div>
          </div>
        )}
      />
      {room > 0 ? (
        <FileButton multiple disabled={uploading} onFiles={add} className="min-h-20 w-full">
          {uploading ? "Uploading…" : "+ Upload images (click or drop files here)"}
        </FileButton>
      ) : null}
      {error ? (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
