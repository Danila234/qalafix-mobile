import type { ReportStatus } from '../services/adminStorage';
import { useTranslation } from '../context/useTranslation';

const colors: Record<ReportStatus, string> = {
  new: 'bg-amber-50 text-amber-700',
  progress: 'bg-blue-50 text-blue-700',
  resolved: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700',
};

export default function StatusBadge({
  status,
}: {
  status: ReportStatus;
}) {
  const { tr } = useTranslation();

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium ${colors[status]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {tr(status)}
    </span>
  );
}