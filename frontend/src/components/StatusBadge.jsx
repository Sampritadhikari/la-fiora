const STATUS_STYLES = {
  Pending: 'bg-amber-100/90 text-amber-900 border-amber-300',
  Confirmed: 'bg-emerald-100/90 text-emerald-900 border-emerald-300',
  Preparing: 'bg-sky-100/90 text-sky-900 border-sky-300',
  Ready: 'bg-indigo-100/90 text-indigo-900 border-indigo-300',
  Completed: 'bg-espresso text-gold border-espresso',
  Rejected: 'bg-red-100/90 text-red-900 border-red-300',
  Cancelled: 'bg-stone-200 text-stone-700 border-stone-300',
  Paid: 'bg-emerald-100/90 text-emerald-900 border-emerald-300',
  New: 'bg-amber-100/90 text-amber-900 border-amber-300',
  Read: 'bg-beige text-espresso border-gold/40',
  Resolved: 'bg-emerald-100/90 text-emerald-900 border-emerald-300',
  Approved: 'bg-emerald-100/90 text-emerald-900 border-emerald-300',
};

export default function StatusBadge({ status }) {
  const cls = STATUS_STYLES[status] || 'bg-beige text-espresso border-gold/40';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full border ${cls}`}
    >
      {status}
    </span>
  );
}
