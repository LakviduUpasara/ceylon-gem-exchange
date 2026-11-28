import "server-only";

/**
 * Cloudinary integration boundary for public gemstone media (images and videos).
 * Private verification documents and payment evidence must never use public Cloudinary buckets.
 */
export interface PublicMediaAsset {
  publicId: string;
  secureUrl: string;
  format: string;
}
