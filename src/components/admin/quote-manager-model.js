export function getQuoteReadyEvents(events) {
  return events.filter((event) => event.status === "en_preparation");
}

export function getRetryPrefill(quote, events) {
  if (!quote || quote.send_status !== "echec" || !quote.id || !quote.recipient_email) return null;

  const event = events.find(
    (item) => item.id === quote.event_id && item.status === "en_preparation",
  );
  if (!event) return null;

  return {
    eventId: event.id,
    recipientEmail: quote.recipient_email,
    quoteId: quote.id,
  };
}
