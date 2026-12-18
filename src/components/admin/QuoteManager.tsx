import { FormEvent, useMemo, useRef, useState } from "react";
import { getQuoteReadyEvents, getRetryPrefill } from "./quote-manager-model.js";

type QuotePreview = {
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
  event?: { reference?: string; event_title?: string };
};

type DeliveryResult = {
  id: string;
  reference: string;
  recipientEmail: string;
  sendStatus: string;
  deliveryDate: string;
};

type QuoteEvent = {
  id: string;
  reference?: string;
  event_title?: string;
  client_email?: string;
  status: string;
};

type QuoteDelivery = {
  id: string;
  event_id: string;
  reference?: string;
  recipient_email: string;
  send_status: string;
  delivery_date?: string | null;
};

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";
const money = new Intl.NumberFormat("fr-BE", { style: "currency", currency: "EUR" });

export function QuoteManager({
  token,
  events,
  quotes,
  refresh,
}: {
  token: string;
  events: QuoteEvent[];
  quotes: QuoteDelivery[];
  refresh: () => Promise<void>;
}) {
  const [eventId, setEventId] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [subject, setSubject] = useState("Votre devis SAP Studio");
  const [introduction, setIntroduction] = useState(
    "Veuillez trouver notre proposition en pièce jointe.",
  );
  const [description, setDescription] = useState("Production événementielle");
  const [quantity, setQuantity] = useState("1");
  const [unitPriceEuros, setUnitPriceEuros] = useState("0");
  const [taxRatePercent, setTaxRatePercent] = useState("21");
  const [notes, setNotes] = useState("Offre valable 30 jours.");
  const [approved, setApproved] = useState(false);
  const [retryQuoteId, setRetryQuoteId] = useState("");
  const [retryReference, setRetryReference] = useState("");
  const [preview, setPreview] = useState<QuotePreview | null>(null);
  const [delivery, setDelivery] = useState<DeliveryResult | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const quoteReadyEvents = useMemo(() => getQuoteReadyEvents(events), [events]);

  const draft = useMemo(
    () => ({
      eventId: eventId.trim(),
      recipientEmail: recipientEmail.trim(),
      subject,
      introduction,
      lineItems: [
        {
          description,
          quantity: Number(quantity),
          unitPriceCents: Math.round(Number(unitPriceEuros) * 100),
        },
      ],
      taxRatePercent: Number(taxRatePercent),
      notes,
    }),
    [
      eventId,
      recipientEmail,
      subject,
      introduction,
      description,
      quantity,
      unitPriceEuros,
      taxRatePercent,
      notes,
    ],
  );

  async function request<T>(path: string, body: object): Promise<T> {
    const response = await fetch(`${apiUrl}${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token.trim()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const details = Array.isArray(payload.fields) ? ` (${payload.fields.join(", ")})` : "";
      throw new Error(`${payload.error || "Le devis ne peut pas être traité."}${details}`);
    }
    return payload as T;
  }

  async function prepare(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    setDelivery(null);
    try {
      setPreview(await request<QuotePreview>("/api/admin/quotes/prepare", draft));
    } catch (reason) {
      setPreview(null);
      setError(reason instanceof Error ? reason.message : "La préparation a échoué.");
    } finally {
      setPending(false);
    }
  }

  function prepareRetry(quote: QuoteDelivery) {
    const prefill = getRetryPrefill(quote, events);
    if (!prefill) return;
    setEventId(prefill.eventId);
    setRecipientEmail(prefill.recipientEmail);
    setRetryQuoteId(prefill.quoteId);
    setRetryReference(quote.reference || quote.id);
    setPreview(null);
    setDelivery(null);
    setApproved(false);
    setError("");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function send() {
    if (!approved) {
      setError("Vous devez valider explicitement le devis avant son envoi.");
      return;
    }
    setPending(true);
    setError("");
    try {
      const result = await request<DeliveryResult>(
        `/api/admin/quotes/${encodeURIComponent(eventId.trim())}/send`,
        { ...draft, approved: true },
      );
      setDelivery(result);
      setRetryQuoteId(result.id);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "L'envoi a échoué.");
    } finally {
      setPending(false);
      await refresh().catch(() => undefined);
    }
  }

  async function retry() {
    if (!approved || !retryQuoteId.trim()) {
      setError("Validez le devis et renseignez l'identifiant de l'envoi à relancer.");
      return;
    }
    setPending(true);
    setError("");
    try {
      setDelivery(
        await request<DeliveryResult>(
          `/api/admin/quotes/${encodeURIComponent(retryQuoteId.trim())}/retry`,
          { ...draft, approved: true },
        ),
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "La nouvelle tentative a échoué.");
    } finally {
      setPending(false);
      await refresh().catch(() => undefined);
    }
  }

  return (
    <section
      aria-labelledby="quote-manager-title"
      className="mx-auto max-w-5xl px-6 py-12 md:px-12 lg:px-16"
    >
      <div className="border border-primary/20 p-6 md:p-10">
        <p className="text-sm uppercase tracking-[0.2em] text-muted">Administration</p>
        <h1 id="quote-manager-title" className="mt-3 text-4xl md:text-5xl">
          Préparer un devis
        </h1>
        <p className="mt-4 max-w-3xl text-muted">
          Le contenu reste uniquement dans ce formulaire. Le PDF est généré au moment de l’envoi,
          joint à l’e-mail puis supprimé du serveur. Aucun PDF, contenu, URL ou chemin Storage n’est
          archivé.
        </p>

        {quotes.length > 0 && (
          <section
            className="mt-8 border-t border-primary/20 pt-6"
            aria-labelledby="quote-history-title"
          >
            <h2 id="quote-history-title" className="text-2xl">
              Historique des devis
            </h2>
            <p className="mt-2 text-sm text-muted">
              Pour relancer un devis, sélectionnez sa ligne. Le dossier et le destinataire seront
              préremplis ; le contenu du devis n’est pas archivé et doit être recréé.
            </p>
            <div className="mt-4 overflow-x-auto border border-primary/20">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-primary/20">
                  <tr>
                    {["Référence", "Destinataire", "Statut", "Date", "Action"].map((heading) => (
                      <th className="px-4 py-3 font-medium" key={heading}>
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {quotes.map((quote) => {
                    const retryAvailable = Boolean(getRetryPrefill(quote, events));
                    return (
                      <tr className="border-b border-primary/10 last:border-0" key={quote.id}>
                        <td className="px-4 py-3">{quote.reference || "—"}</td>
                        <td className="px-4 py-3">{quote.recipient_email}</td>
                        <td className="px-4 py-3">{quote.send_status}</td>
                        <td className="px-4 py-3">
                          {quote.delivery_date
                            ? new Date(quote.delivery_date).toLocaleString("fr-BE")
                            : "—"}
                        </td>
                        <td className="px-4 py-3">
                          {quote.send_status === "echec" ? (
                            <button
                              className="site-link border border-primary px-3 py-2 disabled:opacity-50"
                              type="button"
                              disabled={!retryAvailable || pending}
                              onClick={() => prepareRetry(quote)}
                            >
                              Préparer la relance
                            </button>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <form ref={formRef} className="mt-10 grid gap-6 md:grid-cols-2" onSubmit={prepare}>
          <label>
            Dossier à deviser
            <select
              className="contact-field"
              value={eventId}
              onChange={(change) => {
                const selected = quoteReadyEvents.find((event) => event.id === change.target.value);
                setEventId(change.target.value);
                setRecipientEmail(selected?.client_email || "");
                setRetryQuoteId("");
                setRetryReference("");
                setPreview(null);
                setApproved(false);
              }}
              required
            >
              <option value="">Choisir un dossier en préparation</option>
              {quoteReadyEvents.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.reference || event.id} · {event.event_title || "Dossier sans titre"}
                </option>
              ))}
            </select>
            {quoteReadyEvents.length === 0 && (
              <span className="mt-2 block text-sm text-muted">
                Aucun dossier en préparation accessible.
              </span>
            )}
          </label>
          <label>
            E-mail du destinataire
            <input
              className="contact-field"
              type="email"
              value={recipientEmail}
              onChange={(event) => setRecipientEmail(event.target.value)}
              required
            />
          </label>
          <label className="md:col-span-2">
            Objet
            <input
              className="contact-field"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              required
            />
          </label>
          <label className="md:col-span-2">
            Introduction
            <textarea
              className="contact-field min-h-28"
              value={introduction}
              onChange={(event) => setIntroduction(event.target.value)}
              required
            />
          </label>
          <label>
            Description de la ligne
            <input
              className="contact-field"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              required
            />
          </label>
          <label>
            Quantité
            <input
              className="contact-field"
              type="number"
              min="1"
              step="1"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              required
            />
          </label>
          <label>
            Prix unitaire hors TVA (€)
            <input
              className="contact-field"
              type="number"
              min="0"
              step="0.01"
              value={unitPriceEuros}
              onChange={(event) => setUnitPriceEuros(event.target.value)}
              required
            />
          </label>
          <label>
            TVA (%)
            <input
              className="contact-field"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={taxRatePercent}
              onChange={(event) => setTaxRatePercent(event.target.value)}
              required
            />
          </label>
          <label className="md:col-span-2">
            Notes
            <textarea
              className="contact-field min-h-24"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </label>
          <button
            className="site-link justify-center border border-primary px-6 py-3 disabled:opacity-50"
            type="submit"
            disabled={pending}
          >
            {pending ? "Traitement…" : "Préparer et vérifier"}
          </button>
        </form>

        {preview && (
          <div className="mt-10 border-l-4 border-primary pl-6" aria-label="Aperçu du devis">
            <h2 className="text-2xl">Validation avant envoi</h2>
            <p className="mt-3">Dossier : {preview.event?.reference || eventId}</p>
            {retryQuoteId && <p>Relance de la référence : {retryReference}</p>}
            <p>Sous-total : {money.format(preview.subtotalCents / 100)}</p>
            <p>TVA : {money.format(preview.taxCents / 100)}</p>
            <p className="font-semibold">Total : {money.format(preview.totalCents / 100)}</p>
            <label className="mt-5 flex items-start gap-3">
              <input
                type="checkbox"
                checked={approved}
                onChange={(event) => setApproved(event.target.checked)}
              />
              <span>
                Je valide le contenu et autorise la génération temporaire puis l’envoi du PDF.
              </span>
            </label>
            <button
              className="site-link mt-5 border border-primary px-6 py-3 disabled:opacity-50"
              type="button"
              disabled={pending || !approved}
              onClick={retryQuoteId ? retry : send}
            >
              {retryQuoteId ? "Valider et relancer" : "Valider et envoyer"}
            </button>
          </div>
        )}

        <div className="mt-8" aria-live="polite">
          {error && (
            <p className="text-red-700" role="alert">
              {error}
            </p>
          )}
          {delivery && (
            <p className="text-green-700">
              Devis {delivery.reference} envoyé à {delivery.recipientEmail}. Statut :{" "}
              {delivery.sendStatus}.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
