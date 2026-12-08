export const errorMessage = (err: unknown) => (err instanceof Error ? err.message : String(err))

export const isUniqueViolation = (err: unknown) =>
  typeof err === "object" && err !== null && "code" in err && err.code === "23505"
