import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Inbox,
  LoaderCircle,
  AlertCircle,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  getReports,
  getErrorMessage,
  CATEGORY_LABELS,
  STATUS_LABELS,
  type AdminReport,
} from '../services/adminStorage';
import ReportAuthor from '../components/ReportAuthor';
import StatusBadge from '../components/StatusBadge';
import ReportEditor from '../components/ReportEditor';
import { useSettings } from '../context/SettingsContext';
import { useTranslation } from '../context/useTranslation';

const PAGE_SIZE = 15;

const translations = {
  ru: {
    title: 'Обращения',
    description: 'Управление городскими проблемами и результатами их устранения',
    refresh: 'Обновить',
    allReports: 'Все обращения',
    searchPlaceholder: 'Поиск по названию, адресу или описанию',
    clearSearch: 'Очистить поиск',
    allCategories: 'Все категории',
    reset: 'Сбросить',
    retry: 'Повторить',
    loading: 'Загрузка обращений',
    empty: 'Обращения не найдены',
    emptyDescription: 'Попробуйте изменить параметры поиска',
    report: 'Обращение',
    noDescription: 'Описание отсутствует',
    unknownDistrict: 'Район не определён',
    category: 'Категория',
    address: 'Адрес',
    status: 'Статус',
    createdAt: 'Дата создания',
    deletedAuthor: 'Автор удалён',
    openReport: 'Открыть обращение',
    previousPage: 'Предыдущая страница',
    nextPage: 'Следующая страница',
    zeroReports: '0 обращений',
    of: 'из',
    loadError: 'Не удалось загрузить обращения. Попробуйте снова.',
    statuses: {
      new: 'Новые',
      progress: 'В работе',
      resolved: 'Решено',
      rejected: 'Отклонено',
    },
  },
  kk: {
    title: 'Өтініштер',
    description: 'Қалалық мәселелерді және оларды шешу нәтижелерін басқару',
    refresh: 'Жаңарту',
    allReports: 'Барлық өтініштер',
    searchPlaceholder: 'Атауы, мекенжайы немесе сипаттамасы бойынша іздеу',
    clearSearch: 'Іздеуді тазалау',
    allCategories: 'Барлық санаттар',
    reset: 'Қалпына келтіру',
    retry: 'Қайталау',
    loading: 'Өтініштер жүктелуде',
    empty: 'Өтініштер табылмады',
    emptyDescription: 'Іздеу параметрлерін өзгертіп көріңіз',
    report: 'Өтініш',
    noDescription: 'Сипаттама жоқ',
    unknownDistrict: 'Аудан анықталмаған',
    category: 'Санат',
    address: 'Мекенжай',
    status: 'Мәртебе',
    createdAt: 'Құрылған күні',
    deletedAuthor: 'Автор жойылған',
    openReport: 'Өтінішті ашу',
    previousPage: 'Алдыңғы бет',
    nextPage: 'Келесі бет',
    zeroReports: '0 өтініш',
    of: '/',
    loadError: 'Өтініштерді жүктеу мүмкін болмады. Қайталап көріңіз.',
    statuses: {
      new: 'Жаңа',
      progress: 'Орындалуда',
      resolved: 'Шешілді',
      rejected: 'Қабылданбады',
    },
  },
  en: {
    title: 'Reports',
    description: 'Manage urban issues and track their resolution',
    refresh: 'Refresh',
    allReports: 'All reports',
    searchPlaceholder: 'Search by title, address or description',
    clearSearch: 'Clear search',
    allCategories: 'All categories',
    reset: 'Reset',
    retry: 'Retry',
    loading: 'Loading reports',
    empty: 'No reports found',
    emptyDescription: 'Try changing your search filters',
    report: 'Report',
    noDescription: 'No description',
    unknownDistrict: 'Unknown district',
    category: 'Category',
    address: 'Address',
    status: 'Status',
    createdAt: 'Date created',
    deletedAuthor: 'Author deleted',
    openReport: 'Open report',
    previousPage: 'Previous page',
    nextPage: 'Next page',
    zeroReports: '0 reports',
    of: 'of',
    loadError: 'Unable to load reports. Please try again.',
    statuses: {
      new: 'New',
      progress: 'In progress',
      resolved: 'Resolved',
      rejected: 'Rejected',
    },
  },
};

const districtNames: Record<string, Record<'ru' | 'kk' | 'en', string>> = {
  'Бостандыкский': { ru: 'Бостандыкский район', kk: 'Бостандық ауданы', en: 'Bostandyk District' },
  'Алмалинский': { ru: 'Алмалинский район', kk: 'Алмалы ауданы', en: 'Almaly District' },
  'Медеуский': { ru: 'Медеуский район', kk: 'Медеу ауданы', en: 'Medeu District' },
  'Ауэзовский': { ru: 'Ауэзовский район', kk: 'Әуезов ауданы', en: 'Auezov District' },
  'Турксибский': { ru: 'Турксибский район', kk: 'Түрксіб ауданы', en: 'Turksib District' },
  'Жетысуский': { ru: 'Жетысуский район', kk: 'Жетісу ауданы', en: 'Zhetysu District' },
  'Наурызбайский': { ru: 'Наурызбайский район', kk: 'Наурызбай ауданы', en: 'Nauryzbay District' },
  'Алатауский': { ru: 'Алатауский район', kk: 'Алатау ауданы', en: 'Alatau District' },
};

export default function Reports() {
  const { language } = useSettings();

  const {
    category: localizeCategory,
    formatDate,
    formatNumber,
  } = useTranslation();

  const t = translations[language];

  const [params, setParams] = useSearchParams();
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const rawStatus = params.get('status') || 'all';

  const status =
    rawStatus === 'all' ||
    Object.prototype.hasOwnProperty.call(
      STATUS_LABELS,
      rawStatus
    )
      ? rawStatus
      : 'all';

  const selectedId = params.get('id');

  const statusItems = [
    ['all', t.allReports],
    ...Object.keys(STATUS_LABELS).map(value => [
      value,
      t.statuses[value as keyof typeof t.statuses] ||
        value,
    ]),
  ];

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setQuery(search);
      setPage(0);
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError('');

      try {
        const result = await getReports(
          page,
          PAGE_SIZE,
          query,
          status,
          category
        );

        if (!active) return;

        setReports(result.reports);
        setTotal(result.total);

        const maxPage = Math.max(
          0,
          Math.ceil(result.total / PAGE_SIZE) - 1
        );

        if (page > maxPage) {
          setPage(maxPage);
        }
      } catch (error) {
        if (active) {
          setReports([]);
          setTotal(0);
          setError(getErrorMessage(error));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, [
    page,
    query,
    status,
    category,
    refreshKey,
  ]);

  const refresh = useCallback(() => {
    setRefreshKey(value => value + 1);
  }, []);

  const closeReport = useCallback(() => {
    setParams(
      previous => {
        const next = new URLSearchParams(previous);
        next.delete('id');
        return next;
      },
      { replace: true }
    );
  }, [setParams]);

  const openReport = (id: string) => {
    setParams(previous => {
      const next = new URLSearchParams(previous);
      next.set('id', id);
      return next;
    });
  };

  const changeStatus = (value: string) => {
    setPage(0);

    setParams(previous => {
      const next = new URLSearchParams(previous);
      next.set('status', value);
      next.delete('id');
      return next;
    });
  };

  const clearFilters = () => {
    setSearch('');
    setQuery('');
    setCategory('all');
    setPage(0);
    changeStatus('all');
  };

  const totalPages = Math.max(
    1,
    Math.ceil(total / PAGE_SIZE)
  );

  return (
    <div className="admin-page">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            {t.title}
          </h1>

          <p className="page-description">
            {t.description}
          </p>
        </div>

        <button
          className="btn"
          disabled={loading}
          onClick={refresh}
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />

          {t.refresh}
        </button>
      </div>

      <section className="panel overflow-hidden">
        <div className="flex flex-wrap items-center gap-1 border-b border-border px-4 pt-3">
          {statusItems.map(([value, label]) => (
            <button
              key={value}
              onClick={() => changeStatus(value)}
              className={`border-b-2 px-3 py-3 text-xs font-medium ${
                status === value
                  ? 'border-primary text-primary'
                  : 'border-transparent text-text-gray hover:text-text-dark'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 border-b border-border p-4">
          <div className="relative min-w-[200px] flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light"
            />

            <input
              value={search}
              onChange={event =>
                setSearch(event.target.value)
              }
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="field pl-10 pr-10"
            />

            {search && (
              <button
                onClick={() => setSearch('')}
                aria-label={t.clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-gray"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal
              size={17}
              className="text-text-gray"
            />

            <select
              value={category}
              aria-label={t.category}
              onChange={event => {
                setCategory(event.target.value);
                setPage(0);
              }}
              className="field min-w-[180px]"
            >
              <option value="all">
                {t.allCategories}
              </option>

              {Object.keys(CATEGORY_LABELS).map(value => (
                <option
                  key={value}
                  value={value}
                >
                  {localizeCategory(value)}
                </option>
              ))}
            </select>
          </div>

          {(
            search ||
            category !== 'all' ||
            status !== 'all'
          ) && (
            <button
              onClick={clearFilters}
              className="px-2 py-2 text-xs font-medium text-primary"
            >
              {t.reset}
            </button>
          )}
        </div>

        {error ? (
          <div className="empty-state">
            <AlertCircle
              size={32}
              strokeWidth={1.5}
            />

            <p>
              {language === 'ru'
                ? error
                : t.loadError}
            </p>

            <button
              className="btn"
              onClick={refresh}
            >
              {t.retry}
            </button>
          </div>
        ) : loading ? (
          <div className="empty-state">
            <LoaderCircle
              size={28}
              className="animate-spin"
            />

            {t.loading}
          </div>
        ) : reports.length === 0 ? (
          <div className="empty-state">
            <Inbox
              size={36}
              strokeWidth={1.3}
            />

            <p className="font-medium text-text-dark">
              {t.empty}
            </p>

            <p className="text-xs">
              {t.emptyDescription}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead className="border-b border-border bg-bg/60">
                <tr>
                  <th className="table-heading">
                    {t.report}
                  </th>

                  <th className="table-heading">
                    {t.category}
                  </th>

                  <th className="table-heading">
                    {t.address}
                  </th>

                  <th className="table-heading">
                    {t.status}
                  </th>

                  <th className="table-heading">
                    {t.createdAt}
                  </th>

                  <th className="table-heading" />
                </tr>
              </thead>

              <tbody>
                {reports.map(report => (
                  <tr
                    key={report.id}
                    className="border-b border-border last:border-0 hover:bg-bg/50"
                  >
                    <td className="table-cell">
                      <button
                        onClick={() =>
                          openReport(report.id)
                        }
                        className="max-w-[260px] text-left"
                      >
                        <p className="font-medium leading-5 hover:text-primary">
                          {report.title}
                        </p>

                        <p className="mt-1 line-clamp-2 break-words text-xs leading-5 text-text-gray" title={report.description || undefined}>
                          {report.description?.trim() || t.noDescription}
                        </p>

                        <p className="mt-1 font-mono text-[10px] text-text-light">
                          {report.id
                            .slice(0, 8)
                            .toUpperCase()}
                        </p>

                      </button>
                      <div className="mt-2"><ReportAuthor userId={report.user_id} /></div>
                    </td>

                    <td className="table-cell text-xs text-text-gray">
                      {localizeCategory(report.category)}
                    </td>

                    <td className="table-cell max-w-[240px] text-xs leading-5 text-text-gray">
                      <p className="font-medium text-text-dark">
                        {districtNames[report.district ?? '']?.[language] ?? t.unknownDistrict}
                      </p>
                      <p className="mt-1">{report.address}</p>
                    </td>

                    <td className="table-cell">
                      <StatusBadge
                        status={report.status}
                      />
                    </td>

                    <td className="table-cell whitespace-nowrap text-xs text-text-gray">
                      {formatDate(report.created_at)}
                    </td>

                    <td className="table-cell">
                      <button
                        onClick={() =>
                          openReport(report.id)
                        }
                        aria-label={t.openReport}
                        className="rounded-lg p-2 text-text-gray hover:bg-primary-light hover:text-primary"
                      >
                        <ArrowUpRight size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-4">
          <p className="text-xs text-text-gray">
            {total > 0
              ? `${formatNumber(
                  page * PAGE_SIZE + 1
                )}–${formatNumber(
                  Math.min(
                    (page + 1) * PAGE_SIZE,
                    total
                  )
                )} ${t.of} ${formatNumber(total)}`
              : t.zeroReports}
          </p>

          <div className="flex items-center gap-2">
            <button
              className="btn"
              aria-label={t.previousPage}
              disabled={page === 0 || loading}
              onClick={() =>
                setPage(value => value - 1)
              }
            >
              <ChevronLeft size={16} />
            </button>

            <span className="px-3 text-xs text-text-gray">
              {formatNumber(page + 1)}
              {' / '}
              {formatNumber(totalPages)}
            </span>

            <button
              className="btn"
              aria-label={t.nextPage}
              disabled={
                page + 1 >= totalPages ||
                loading
              }
              onClick={() =>
                setPage(value => value + 1)
              }
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </footer>
      </section>

      {selectedId && (
        <ReportEditor
          key={selectedId}
          reportId={selectedId}
          onClose={closeReport}
          onSaved={refresh}
        />
      )}
    </div>
  );
}