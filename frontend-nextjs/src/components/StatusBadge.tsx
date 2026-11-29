import { normalizeStatus, type OrderStatus } from '@/lib/api';

const STYLES: Record<OrderStatus, { label: string; cls: string }> = {
  pendiente: { label: 'Pendiente', cls: 'bg-amber-50 text-amber-700 ring-amber-200' },
  completado: { label: 'Completado', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  cancelado: { label: 'Cancelado', cls: 'bg-red-50 text-red-700 ring-red-200' },
};

export default function StatusBadge({ status }: { status?: string }) {
  const s = STYLES[normalizeStatus(status)];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${s.cls}`}>
      <span className="size-1.5 rounded-full bg-current" />
      {s.label}
    </span>
  );
}
