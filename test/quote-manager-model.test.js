import test from "node:test";
import assert from "node:assert/strict";
import {
  getQuoteReadyEvents,
  getRetryPrefill,
} from "../src/components/admin/quote-manager-model.js";

const events = [
  { id: "event-ready", reference: "EVT-001", event_title: "Mariage", status: "en_preparation" },
  { id: "event-new", reference: "EVT-002", event_title: "Conférence", status: "demande_recue" },
];

test("quote event selector contains only dossiers ready for a quote", () => {
  assert.deepEqual(getQuoteReadyEvents(events), [events[0]]);
});

test("failed quote row prefills its event, recipient and delivery id", () => {
  assert.deepEqual(
    getRetryPrefill(
      {
        id: "delivery-123",
        event_id: "event-ready",
        recipient_email: "client@example.com",
        send_status: "echec",
      },
      events,
    ),
    {
      eventId: "event-ready",
      recipientEmail: "client@example.com",
      quoteId: "delivery-123",
    },
  );
});

test("failed quote cannot be selected for retry when its dossier is unavailable or not ready", () => {
  assert.equal(
    getRetryPrefill(
      {
        id: "delivery-123",
        event_id: "event-new",
        recipient_email: "client@example.com",
        send_status: "echec",
      },
      events,
    ),
    null,
  );
  assert.equal(
    getRetryPrefill(
      {
        id: "delivery-123",
        event_id: "missing-event",
        recipient_email: "client@example.com",
        send_status: "echec",
      },
      events,
    ),
    null,
  );
});
