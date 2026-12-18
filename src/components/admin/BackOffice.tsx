import { useState } from 'react';

const statuses = ['New', 'In review', 'Closed'] as const;
type Status = (typeof statuses)[number];
type Enquiry = { id: string; project: string; client: string; service: string; status: Status; brief: string };

// The source project currently contains preview-only sample records, not a data service.
const sampleEnquiries: Enquiry[] = [
  { id: '001', project: 'Annual gathering', client: 'Form Studio', service: 'Event production', status: 'New', brief: 'A gathering for 600 guests in an industrial venue. The team is looking for full production support, from the stage build to show management.' },
  { id: '002', project: 'Collection launch', client: 'Object House', service: 'Spatial design', status: 'New', brief: 'An intimate launch for a new collection. The brief calls for a pared-back installation and lighting that puts the work first.' },
  { id: '003', project: 'Culture programme', client: 'Assembly', service: 'Creative direction', status: 'In review', brief: 'A two-day programme of talks and installations. The organisers would like a creative direction that connects the different experiences.' },
  { id: '004', project: 'Partner dinner', client: 'Fieldwork', service: 'Guest experience', status: 'Closed', brief: 'A seated dinner for 80 guests, with support for invitations, arrivals, and on-site hospitality.' },
];
const filters = ['All enquiries', ...statuses] as const;
type Filter = (typeof filters)[number];
const control = 'min-h-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

export function BackOffice({ onSignOut }: { onSignOut: () => void }) {
  const [enquiries, setEnquiries] = useState(sampleEnquiries);
  const [filter, setFilter] = useState<Filter>('All enquiries');
  const [selectedId, setSelectedId] = useState(sampleEnquiries[0].id);
  const [announcement, setAnnouncement] = useState('');
  const visible = enquiries.filter(item => filter === 'All enquiries' || item.status === filter);
  const selected = visible.find(item => item.id === selectedId) ?? visible[0];

  function updateStatus(enquiry: Enquiry, status: Status) {
    setEnquiries(items => items.map(item => item.id === enquiry.id ? { ...item, status } : item));
    setFilter('All enquiries');
    setSelectedId(enquiry.id);
    setAnnouncement(`${enquiry.project} moved to ${status.toLowerCase()}.`);
  }

  return (
    <main className="px-6 py-10 md:px-12 md:py-14 lg:px-16" aria-labelledby="admin-heading">
      <div className="flex justify-end"><button type="button" className="site-link text-sm underline underline-offset-4" onClick={onSignOut}>Sign out</button></div>
      <div className="mt-3 border-t-4 border-secondary bg-contact-surface px-6 py-8 text-white md:px-10 md:py-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-secondary">SAP Studio / Administration</p>
        <h1 id="admin-heading" tabIndex={-1} className="mt-3 font-display text-6xl leading-none md:text-8xl">Back office</h1>
        <p className="mt-3 text-sm leading-relaxed">Preview interface — the records below are sample data and changes are not saved.</p>
      </div>
      <div aria-label="Filter enquiries" role="group" className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {filters.map(option => {
          const count = option === 'All enquiries' ? enquiries.length : enquiries.filter(item => item.status === option).length;
          return <button key={option} type="button" aria-pressed={filter === option} onClick={() => setFilter(option)} className={`${control} border border-line p-4 text-left ${filter === option ? 'bg-action text-switch-ink' : 'bg-sand-light hover:bg-sand-deep'}`}>
            <span className="block text-sm font-semibold">{option}</span><span className="mt-2 block font-display text-4xl leading-none">{count}</span>
          </button>;
        })}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <section aria-labelledby="enquiries-heading" className="min-w-0 border border-line bg-sand-light p-5 md:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 id="enquiries-heading" className="text-2xl font-semibold tracking-tight">Enquiries</h2><p className="text-sm text-muted" role="status">{visible.length} shown</p></div>
          {visible.length ? <ul className="mt-5 divide-y divide-line border-y border-line">{visible.map(item => <li key={item.id}>
            <button type="button" aria-pressed={selected?.id === item.id} aria-controls="enquiry-details" onClick={() => setSelectedId(item.id)} className={`${control} flex w-full flex-wrap items-center justify-between gap-2 px-3 py-3 text-left hover:bg-sand-deep ${selected?.id === item.id ? 'bg-sand-deep' : ''}`}>
              <span><span className="block text-base font-semibold">{item.project}</span><span className="mt-1 block text-sm text-muted">{item.client} · {item.service}</span></span><span className="rounded-full border border-line px-2.5 py-1 text-xs font-semibold">{item.status}</span>
            </button>
          </li>)}</ul> : <p className="mt-5 text-sm text-muted">No enquiries in this view.</p>}
        </section>
        <section id="enquiry-details" aria-labelledby="details-heading" className="min-w-0 border border-line bg-sand-light p-5 md:p-7">
          <h2 id="details-heading" className="text-2xl font-semibold tracking-tight">Enquiry details</h2>
          {selected ? <><p className="mt-5 text-sm font-semibold tracking-widest text-muted">REF. {selected.id} / {selected.client}</p><h3 className="mt-2 text-xl font-semibold">{selected.project}</h3><p className="mt-3 text-sm leading-7 text-muted">{selected.brief}</p><label htmlFor="enquiry-status" className="mt-6 block text-sm font-semibold">Status</label><select id="enquiry-status" value={selected.status} onChange={event => updateStatus(selected, event.target.value as Status)} className={`${control} mt-2 w-full border border-primary bg-sand px-3 text-base`}>{statuses.map(status => <option key={status}>{status}</option>)}</select></> : <p className="mt-5 text-sm text-muted">Choose another filter to view an enquiry.</p>}
          <p className="sr-only" role="status">{announcement}</p>
        </section>
      </div>
    </main>
  );
}
