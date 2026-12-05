import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  RefreshCw,
  Inbox,
  Clock3,
  CheckCircle2,
  XCircle,
  Layers3,
  Flag,
  MessageSquare,
  ClipboardList,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react';
import {
  getDashboard,
  CATEGORY_LABELS,
  type DashboardData,
} from '../services/adminStorage';
import ReportAuthor from '../components/ReportAuthor';
import StatusBadge from '../components/StatusBadge';
import { useTranslation } from '../context/useTranslation';

export default function Dashboard() {
  const {
    tr,
    category,
    formatNumber,
    formatDate,
  } = useTranslation();

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);

    try {
      const result = await getDashboard();
      setData(result);
      setUpdatedAt(new Date().toISOString());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const metrics = [
    {
      label: tr('totalReports'),
      value: data?.total,
      icon: Layers3,
      status: 'all',
    },
    {
      label: tr('new'),
      value: data?.new,
      icon: Inbox,
      status: 'new',
    },
    {
      label: tr('progress'),
      value: data?.progress,
      icon: Clock3,
      status: 'progress',
    },
    {
      label: tr('resolved'),
      value: data?.resolved,
      icon: CheckCircle2,
      status: 'resolved',
    },
    {
      label: tr('rejected'),
      value: data?.rejected,
      icon: XCircle,
      status: 'rejected',
    },
  ];

  const resolutionRate = data?.total
    ? Math.round(data.resolved / data.total * 100)
    : 0;

  return (
    <div className="admin-page">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            {tr('dashboardTitle')}
          </h1>

          <p className="page-description">
            {tr('dashboardDescription')}
          </p>
        </div>

        <button
          className="btn"
          disabled={loading}
          onClick={() => void load()}
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />

          {tr('refresh')}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-3 rounded-lg border border-error/20 bg-error/10 p-4 text-sm text-error"
        >
          <AlertCircle size={18} />
          {tr('error')}
        </div>
      )}

      <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-5">
        {metrics.map(metric => (
          <Link
            key={metric.status}
            to={`/reports?status=${metric.status}`}
            className="panel group p-5 hover:border-primary/40"
          >
            <div className="mb-5 flex items-center justify-between">
              <metric.icon
                size={19}
                strokeWidth={1.7}
                className="text-text-gray"
              />

              <ArrowUpRight
                size={15}
                className="text-text-light group-hover:text-primary"
              />
            </div>

            <p className="text-3xl font-semibold tracking-tight tabular-nums">
              {metric.value === undefined
                ? '—'
                : formatNumber(metric.value)}
            </p>

            <p className="mt-2 text-xs text-text-gray">
              {metric.label}
            </p>
          </Link>
        ))}
      </div>

      <div className="mb-6 grid gap-5 xl:grid-cols-3">
        <section className="panel p-6 xl:col-span-2">
          <h2 className="panel-title">
            {tr('reportsByCategory')}
          </h2>

          <p className="mt-1 text-xs text-text-gray">
            {tr('categoryDescription')}
          </p>

          <div className="mt-7 space-y-5">
            {Object.keys(CATEGORY_LABELS).map(key => {
              const count = data?.categories[key] ?? 0;

              const percent = data?.total
                ? count / data.total * 100
                : 0;

              return (
                <div key={key}>
                  <div className="mb-2 flex justify-between text-xs">
                    <span>{category(key)}</span>

                    <span className="tabular-nums text-text-gray">
                      {data ? formatNumber(count) : '—'}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-bg">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{
                        width: `${percent}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="panel flex flex-col p-6">
          <h2 className="panel-title">
            {tr('performance')}
          </h2>

          <p className="mt-1 text-xs text-text-gray">
            {tr('resolutionRate')}
          </p>

          <div className="flex flex-1 flex-col items-center justify-center py-8">
            <div className="relative h-40 w-40">
              <svg
                viewBox="0 0 120 120"
                className="h-full w-full -rotate-90"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="51"
                  fill="none"
                  stroke="var(--color-border)"
                  strokeWidth="9"
                />

                <circle
                  cx="60"
                  cy="60"
                  r="51"
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={`${resolutionRate / 100 * 320.44} 320.44`}
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-semibold">
                  {data?.total
                    ? `${resolutionRate}%`
                    : '—'}
                </span>

                <span className="mt-1 text-xs text-text-gray">
                  {tr('resolved')}
                </span>
              </div>
            </div>

            <p className="mt-5 text-sm text-text-gray">
              {data
                ? `${formatNumber(data.resolved)} ${tr('of')} ${formatNumber(data.total)}`
                : tr('noData')}
            </p>
          </div>
        </section>
      </div>

      <section className="panel mb-6 p-5">
        <h2 className="panel-title mb-4">
          {tr('requiresAttention')}
        </h2>

        <div className="grid gap-3 md:grid-cols-3">
          {[
            {
              label: tr('newReports'),
              value: data?.new,
              icon: ClipboardList,
            },
            {
              label: tr('newComplaints'),
              value: data?.complaints,
              icon: Flag,
            },
            {
              label: tr('supportRequests'),
              value: data?.support,
              icon: MessageSquare,
            },
          ].map(item => (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-lg border border-border p-4"
            >
              <item.icon
                size={20}
                strokeWidth={1.6}
                className="text-text-gray"
              />

              <span className="flex-1 text-xs text-text-gray">
                {item.label}
              </span>

              <span className="text-lg font-semibold tabular-nums">
                {item.value === undefined
                  ? '—'
                  : formatNumber(item.value)}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-border p-5">
          <h2 className="panel-title">
            {tr('recentReports')}
          </h2>

          <Link
            to="/reports"
            className="flex items-center gap-2 text-xs font-medium text-primary"
          >
            {tr('allReports')}
            <ArrowUpRight size={14} />
          </Link>
        </div>

        {loading && !data ? (
          <div className="empty-state">
            <LoaderCircle
              size={25}
              className="animate-spin"
            />

            {tr('loadingData')}
          </div>
        ) : !data?.recent.length ? (
          <div className="empty-state">
            <Inbox size={30} strokeWidth={1.4} />

            {error
              ? tr('unavailable')
              : tr('noReports')}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-border bg-bg/60">
                <tr>
                  <th className="table-heading">
                    {tr('report')}
                  </th>

                  <th className="table-heading">
                    {tr('address')}
                  </th>

                  <th className="table-heading">
                    {tr('status')}
                  </th>

                  <th className="table-heading">
                    {tr('date')}
                  </th>

                  <th className="table-heading" />
                </tr>
              </thead>

              <tbody>
                {data.recent.map(report => (
                  <tr
                    key={report.id}
                    className="border-b border-border last:border-0 hover:bg-bg/50"
                  >
                    <td className="table-cell font-medium">
                      <Link to={`/reports?id=${report.id}`} className="hover:text-primary">{report.title}</Link>
                      <div className="mt-2"><ReportAuthor userId={report.user_id} /></div>
                    </td>

                    <td className="table-cell text-text-gray">
                      {report.address}
                    </td>

                    <td className="table-cell">
                      <StatusBadge status={report.status} />
                    </td>

                    <td className="table-cell whitespace-nowrap text-xs text-text-gray">
                      {formatDate(report.created_at)}
                    </td>

                    <td className="table-cell">
                      <Link
                        to={`/reports?id=${report.id}`}
                        aria-label={tr('openReport')}
                        className="text-text-gray hover:text-primary"
                      >
                        <ArrowUpRight size={17} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {updatedAt && (
        <p className="mt-5 text-xs text-text-light">
          {tr('lastUpdate')}: {formatDate(updatedAt)}
        </p>
      )}
    </div>
  );
}