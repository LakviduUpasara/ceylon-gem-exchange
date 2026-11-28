import "server-only";

/**
 * Resend transactional email integration boundary.
 */
export interface EmailDispatchPayload {
  to: string;
  subject: string;
  templateId: string;
}
