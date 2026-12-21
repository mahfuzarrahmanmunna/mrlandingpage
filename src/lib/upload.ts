/** Image upload limits shared by the admin UI and the upload route. */
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

/** Kept under the 4.5 MB request-body cap of common serverless hosts. */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
