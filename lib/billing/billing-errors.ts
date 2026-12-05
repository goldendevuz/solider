/**
 * User-facing billing error messages shared by server actions and API routes.
 * Kept free of Next.js imports so server actions and background jobs can use
 * them without pulling in the route runtime.
 */
export const BILLING_ERRORS = {
  accountSuspended:
    "Billing is disabled while this account has an active payment dispute or fraud hold. Contact support before making another payment.",
} as const;
