import express from "express"

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024

export const imageBody = express.raw({ type: ["image/jpeg", "image/png", "image/webp"], limit: MAX_IMAGE_BYTES })

export function sniffImageType(buf: Buffer): "image/jpeg" | "image/png" | "image/webp" | null {
  if (buf.length < 12) return null
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg"
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png"
  if (buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WEBP") return "image/webp"
  return null
}

export const IMAGE_URL_SQL = `CASE WHEN p.image_type IS NOT NULL
  THEN '/api/products/' || p.id || '/image?v=' || EXTRACT(EPOCH FROM p.image_updated_at)::bigint END AS "imageUrl"`

export const LOGO_URL_SQL = `CASE WHEN s.logo_type IS NOT NULL
  THEN '/api/shops/' || s.slug || '/logo?v=' || EXTRACT(EPOCH FROM s.logo_updated_at)::bigint END AS "logoUrl"`
