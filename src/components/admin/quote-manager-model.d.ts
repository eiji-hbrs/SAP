export type QuoteManagerEvent = {
  id: string;
  reference?: string;
  event_title?: string;
  client_email?: string;
  status: string;
};

export type QuoteManagerDelivery = {
  id: string;
  event_id: string;
  reference?: string;
  recipient_email: string;
  send_status: string;
  delivery_date?: string | null;
};

export function getQuoteReadyEvents<T extends QuoteManagerEvent>(events: T[]): T[];
export function getRetryPrefill(
  quote: QuoteManagerDelivery,
  events: QuoteManagerEvent[],
): { eventId: string; recipientEmail: string; quoteId: string } | null;
