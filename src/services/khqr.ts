import { randomBytes } from "node:crypto"

import { config } from "../config.ts"

export type KhqrCharge = { qrPayload: string; expiresAt: Date }

const TTL_MS = 10 * 60 * 1000

export const newPaymentReference = () => `PAY-${randomBytes(5).toString("hex").toUpperCase()}`

export async function createKhqrCharge(input: {
  reference: string
  amount: number
  currency?: "USD" | "KHR"
}): Promise<KhqrCharge> {
  const expiresAt = new Date(Date.now() + TTL_MS)
  if (config.KHQR_MODE === "mock") {
    const qrPayload = `KHQR-MOCK|${input.reference}|${input.amount.toFixed(2)}|${input.currency ?? "USD"}`
    return { qrPayload, expiresAt }
  }
  throw new Error("KHQR live mode is not implemented. Add your payment provider in services/khqr.ts.")
}
