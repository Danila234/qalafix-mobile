import { useEffect, useMemo, useState } from 'react';
import {
  MapPin,
  ClipboardList,
  Clock,
  CheckCircle2,
  Download,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
  ChartNoAxesCombined,
} from 'lucide-react';
import { supabase } from '../services/supabase';
import { getErrorMessage } from '../services/adminStorage';
import { useSettings } from '../context/SettingsContext';
import { useTranslation } from '../context/useTranslation';

const DISTRICTS = [
  'Бостандыкский',
  'Алмалинский',
  'Медеуский',
  'Ауэзовский',
  'Турксибский',
  'Жетысуский',
  'Наурызбайский',
  'Алатауский',
];

const DISTRICT_NAMES: Record<string, Record<'ru' | 'kk' | 'en', string>> = {
  Бостандыкский: {
    ru: 'Бостандыкский',
    kk: 'Бостандық',
    en: 'Bostandyk',
  },
  Алмалинский: {
    ru: 'Алмалинский',
    kk: 'Алмалы',
    en: 'Almaly',
  },
  Медеуский: {
    ru: 'Медеуский',
    kk: 'Медеу',
    en: 'Medeu',
  },
  Ауэзовский: {
    ru: 'Ауэзовский',
    kk: 'Әуезов',
    en: 'Auezov',
  },
  Турксибский: {
    ru: 'Турксибский',
    kk: 'Түрксіб',
    en: 'Turksib',
  },
  Жетысуский: {
    ru: 'Жетысуский',
    kk: 'Жетісу',
    en: 'Zhetysu',
  },
  Наурызбайский: {
    ru: 'Наурызбайский',
    kk: 'Наурызбай',
    en: 'Nauryzbay',
  },
  Алатауский: {
    ru: 'Алатауский',
    kk: 'Алатау',
    en: 'Alatau',
  },
  'Не определён': {
    ru: 'Не определён',
    kk: 'Анықталмаған',
    en: 'Unknown',
  },
};

const translations = {
  ru: {
    title: 'Районы',
    description: 'Статистика обращений по районам Алматы',
    refresh: 'Обновить',
    export: 'Экспорт',
    loading: 'Загрузка статистики...',
    loadError: 'Не удалось загрузить статистику районов.',
    totalReports: 'Всего обращений',
    activeReports: 'Активные обращения',
    resolvedReports: 'Решённые обращения',
    unknownDistrict: 'Район не определён',
    cityDistricts: 'Районы Алматы',
    selectDistrict: 'Выберите район для просмотра подробной статистики.',
    district: 'Район',
    total: 'Всего',
    new: 'Новых',
    unreviewed: 'Не рассмотрено',
    progress: 'В работе',
    resolved: 'Решено',
    rejected: 'Отклонено',
    resolutionRate: 'Процент решённых',
    activeAge: 'Возраст активных',
    averageResolution: 'Средний срок решения',
    averageResolutionDays: 'Средний срок решения, дней',
    showInTable: 'Показать в таблице',
    unknownTitle: 'Не определён район',
    unknownDescription: 'В адресах этих обращений не удалось распознать название района. Они учитываются в общей статистике и экспорте.',
    districtPerformance: 'Работа по районам',
    allDistricts: 'Все районы',
    resolvedPercent: '% решённых',
    resolutionTime: 'Срок решения',
    shownDistricts: 'Показано районов',
    of: 'из',
    days: 'дн.',
    periods: {
      all: 'За всё время',
      month: 'Текущий месяц',
      quarter: 'Текущий квартал',
      year: 'Текущий год',
    },
  },
  kk: {
    title: 'Аудандар',
    description: 'Алматы аудандары бойынша өтініштер статистикасы',
    refresh: 'Жаңарту',
    export: 'Экспорттау',
    loading: 'Статистика жүктелуде...',
    loadError: 'Аудандар статистикасын жүктеу мүмкін болмады.',
    totalReports: 'Барлық өтініштер',
    activeReports: 'Белсенді өтініштер',
    resolvedReports: 'Шешілген өтініштер',
    unknownDistrict: 'Аудан анықталмаған',
    cityDistricts: 'Алматы аудандары',
    selectDistrict: 'Толық статистиканы көру үшін ауданды таңдаңыз.',
    district: 'Аудан',
    total: 'Барлығы',
    new: 'Жаңа',
    unreviewed: 'Қаралмаған',
    progress: 'Орындалуда',
    resolved: 'Шешілді',
    rejected: 'Қабылданбады',
    resolutionRate: 'Шешілген өтініштер үлесі',
    activeAge: 'Белсенді өтініштердің мерзімі',
    averageResolution: 'Орташа шешу мерзімі',
    averageResolutionDays: 'Орташа шешу мерзімі, күн',
    showInTable: 'Кестеде көрсету',
    unknownTitle: 'Аудан анықталмаған',
    unknownDescription: 'Бұл өтініштердің мекенжайларынан аудан атауын анықтау мүмкін болмады. Олар жалпы статистикада және экспортта ескеріледі.',
    districtPerformance: 'Аудандар бойынша жұмыс',
    allDistricts: 'Барлық аудандар',
    resolvedPercent: 'Шешілгендер %',
    resolutionTime: 'Шешу мерзімі',
    shownDistricts: 'Көрсетілген аудандар',
    of: '/',
    days: 'күн',
    periods: {
      all: 'Барлық уақыт',
      month: 'Ағымдағы ай',
      quarter: 'Ағымдағы тоқсан',
      year: 'Ағымдағы жыл',
    },
  },
  en: {
    title: 'Districts',
    description: 'Report statistics by district in Almaty',
    refresh: 'Refresh',
    export: 'Export',
    loading: 'Loading statistics...',
    loadError: 'Unable to load district statistics.',
    totalReports: 'Total reports',
    activeReports: 'Active reports',
    resolvedReports: 'Resolved reports',
    unknownDistrict: 'Unknown district',
    cityDistricts: 'Almaty districts',
    selectDistrict: 'Select a district to view detailed statistics.',
    district: 'District',
    total: 'Total',
    new: 'New',
    unreviewed: 'Not reviewed',
    progress: 'In progress',
    resolved: 'Resolved',
    rejected: 'Rejected',
    resolutionRate: 'Resolution rate',
    activeAge: 'Age of active reports',
    averageResolution: 'Average resolution time',
    averageResolutionDays: 'Average resolution time, days',
    showInTable: 'Show in table',
    unknownTitle: 'Unknown district',
    unknownDescription: 'The district could not be identified from the addresses of these reports. They are included in the overall statistics and export.',
    districtPerformance: 'District performance',
    allDistricts: 'All districts',
    resolvedPercent: 'Resolved %',
    resolutionTime: 'Resolution time',
    shownDistricts: 'Districts shown',
    of: 'of',
    days: 'days',
    periods: {
      all: 'All time',
      month: 'Current month',
      quarter: 'Current quarter',
      year: 'Current year',
    },
  },
};

type DistrictStat = {
  district: string;
  total: number;
  new_count: number;
  progress_count: number;
  resolved_count: number;
  rejected_count: number;
  avg_resolution_days: number | null;
  avg_active_days: number | null;
};

type Period = 'all' | 'month' | 'quarter' | 'year';

type DistrictTranslations =
  (typeof translations)[keyof typeof translations];

function emptyDistrict(district: string): DistrictStat {
  return {
    district,
    total: 0,
    new_count: 0,
    progress_count: 0,
    resolved_count: 0,
    rejected_count: 0,
    avg_resolution_days: null,
    avg_active_days: null,
  };
}

function getPeriodStart(period: Period): string | null {
  if (period === 'all') return null;

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Almaty',
    year: 'numeric',
    month: 'numeric',
  }).formatToParts(new Date());

  const year = Number(
    parts.find(part => part.type === 'year')?.value
  );

  const month = Number(
    parts.find(part => part.type === 'month')?.value
  );

  const startMonth =
    period === 'year'
      ? 1
      : period === 'quarter'
        ? Math.floor((month - 1) / 3) * 3 + 1
        : month;

  return new Date(
    `${year}-${String(startMonth).padStart(2, '0')}-01T00:00:00+05:00`
  ).toISOString();
}

function percentage(item: DistrictStat) {
  return item.total
    ? Math.round(item.resolved_count / item.total * 100)
    : 0;
}

function exportDistricts(
  rows: DistrictStat[],
  t: DistrictTranslations,
  localizeDistrict: (district: string) => string
) {
  const values = [
    [
      t.district,
      t.total,
      t.new,
      t.progress,
      t.resolved,
      t.rejected,
      t.resolutionRate,
      t.averageResolutionDays,
    ],
    ...rows.map(row => [
      localizeDistrict(row.district),
      row.total,
      row.new_count,
      row.progress_count,
      row.resolved_count,
      row.rejected_count,
      percentage(row),
      row.avg_resolution_days ?? '',
    ]),
  ];

  const csv = values
    .map(row => row.map(value =>
      `"${String(value).replace(/"/g, '""')}"`
    ).join(';'))
    .join('\r\n');

  const blob = new Blob(
    ['\uFEFF', csv],
    { type: 'text/csv;charset=utf-8;' }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = `qalafix-districts-${new Date().toISOString().slice(0, 10)}.csv`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Districts() {
  const { language } = useSettings();
  const { locale, formatNumber } = useTranslation();

  const t = translations[language];

  const [selected, setSelected] = useState(DISTRICTS[0]);
  const [period, setPeriod] = useState<Period>('all');
  const [filter, setFilter] = useState('all');
  const [rows, setRows] = useState<DistrictStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const localizeDistrict = (district: string) => {
    return DISTRICT_NAMES[district]?.[language] ?? district;
  };

  const districtTitle = (district: string) => {
    const name = localizeDistrict(district);

    if (language === 'en') {
      return `${name} District`;
    }

    if (language === 'kk') {
      return `${name} ауданы`;
    }

    return `${name} район`;
  };

  const formatDays = (value: number | null) => {
    if (value === null) return '—';

    return `${value.toLocaleString(locale, {
      maximumFractionDigits: 1,
    })} ${t.days}`;
  };

  useEffect(() => {
    let active = true;
    let running = false;
    let pending = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const load = async () => {
      if (!active) return;

      if (running) {
        pending = true;
        return;
      }

      running = true;
      setRefreshing(true);

      try {
        const { data, error: requestError } = await supabase.rpc(
          'admin_district_stats',
          {
            p_from: getPeriodStart(period),
            p_to: null,
          }
        );

        if (requestError) throw requestError;
        if (!active) return;

        const result = (data ?? []) as DistrictStat[];

        setRows(result);
        setError('');
      } catch (requestError) {
        if (active) {
          setError(getErrorMessage(requestError));
        }
      } finally {
        running = false;

        if (active) {
          setLoading(false);
          setRefreshing(false);

          if (pending) {
            pending = false;
            void load();
          }
        }
      }
    };

    const schedule = () => {
      if (timer) clearTimeout(timer);

      timer = setTimeout(() => {
        if (!document.hidden) void load();
      }, 400);
    };

    void load();

    const channel = supabase
      .channel(`admin-districts-${period}-${refreshKey}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'reports',
        },
        schedule
      )
      .subscribe();

    const interval = setInterval(() => {
      if (!document.hidden) void load();
    }, 60000);

    const onVisible = () => {
      if (!document.hidden) void load();
    };

    document.addEventListener(
      'visibilitychange',
      onVisible
    );

    window.addEventListener('online', onVisible);

    return () => {
      active = false;

      if (timer) clearTimeout(timer);

      clearInterval(interval);

      document.removeEventListener(
        'visibilitychange',
        onVisible
      );

      window.removeEventListener('online', onVisible);

      void supabase.removeChannel(channel);
    };
  }, [period, refreshKey]);

  const districts = useMemo(() => {
    const map = new Map(
      rows.map(row => [row.district, row])
    );

    return DISTRICTS.map(name =>
      map.get(name) ?? emptyDistrict(name)
    );
  }, [rows]);

  const unknown = rows.find(
    row => row.district === 'Не определён'
  ) ?? emptyDistrict('Не определён');

  const current = districts.find(
    row => row.district === selected
  ) ?? districts[0];

  const tableRows = filter === 'all'
    ? districts
    : districts.filter(row => row.district === filter);

  const totals = useMemo(() => {
    return rows.reduce(
      (result, row) => ({
        total: result.total + row.total,
        active: result.active + row.new_count + row.progress_count,
        resolved: result.resolved + row.resolved_count,
        rejected: result.rejected + row.rejected_count,
      }),
      {
        total: 0,
        active: 0,
        resolved: 0,
        rejected: 0,
      }
    );
  }, [rows]);

  const maxReports = Math.max(
    1,
    ...districts.map(row => row.total)
  );

  const stats = [
    {
      icon: ClipboardList,
      value: totals.total,
      label: t.totalReports,
      accent: 'bg-primary-light text-primary',
    },
    {
      icon: Clock,
      value: totals.active,
      label: t.activeReports,
      accent: 'bg-warning/10 text-warning',
    },
    {
      icon: CheckCircle2,
      value: totals.resolved,
      label: t.resolvedReports,
      accent: 'bg-success/10 text-success',
    },
    {
      icon: MapPin,
      value: unknown.total,
      label: t.unknownDistrict,
      accent: 'bg-error/10 text-error',
    },
  ];

  return (
    <div className="admin-page space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-text-dark">
            {t.title}
          </h1>

          <p className="mt-2 text-sm text-text-gray">
            {t.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={period}
            onChange={event => {
              setLoading(true);
              setRows([]);
              setError('');
              setPeriod(event.target.value as Period);
            }}
            className="rounded-xl border border-border bg-white px-4 py-2.5 text-sm"
          >
            {Object.entries(t.periods).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          <button
            disabled={loading || refreshing}
            onClick={() => setRefreshKey(key => key + 1)}
            className="flex items-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm hover:bg-bg disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? 'animate-spin' : ''}
            />

            {t.refresh}
          </button>

          <button
            disabled={loading || !!error}
            onClick={() => exportDistricts(
              filter === 'all'
                ? [...districts, unknown]
                : tableRows,
              t,
              localizeDistrict
            )}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            <Download size={16} />

            {t.export}
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-error/20 bg-error/5 p-4 text-sm text-error">
          <AlertCircle size={20} />

          {language === 'ru'
            ? error
            : t.loadError}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-80 items-center justify-center gap-3 text-sm text-text-gray">
          <LoaderCircle
            size={22}
            className="animate-spin text-primary"
          />

          {t.loading}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {stats.map(stat => (
              <div
                key={stat.label}
                className="rounded-2xl border border-border bg-white p-5"
              >
                <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${stat.accent}`}>
                  <stat.icon
                    size={20}
                    strokeWidth={1.8}
                  />
                </div>

                <p className="text-2xl font-bold text-text-dark">
                  {formatNumber(stat.value)}
                </p>

                <p className="mt-1 text-xs text-text-gray">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-5 xl:grid-cols-3">
            <div className="rounded-2xl border border-border bg-white p-6 xl:col-span-2">
              <h3 className="mb-5 text-lg font-semibold text-text-dark">
                {t.cityDistricts}
              </h3>

              <div className="rounded-xl bg-bg/60 p-6">
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
                  {districts.map(district => {
                    const active =
                      selected === district.district;

                    return (
                      <button
                        key={district.district}
                        onClick={() =>
                          setSelected(district.district)
                        }
                        className={`rounded-xl border-2 p-5 text-left transition-all ${
                          active
                            ? 'border-primary bg-primary text-white shadow-md'
                            : 'border-primary/10 bg-white text-text-dark hover:border-primary/50'
                        }`}
                      >
                        <p className="text-sm font-semibold">
                          {localizeDistrict(district.district)}
                        </p>

                        <p className="mt-2 text-2xl font-bold">
                          {formatNumber(district.total)}
                        </p>

                        <div className={`mt-3 h-1.5 overflow-hidden rounded-full ${
                          active
                            ? 'bg-white/20'
                            : 'bg-primary-light'
                        }`}>
                          <div
                            className={`h-full rounded-full ${
                              active
                                ? 'bg-white'
                                : 'bg-primary'
                            }`}
                            style={{
                              width: `${district.total / maxReports * 100}%`,
                            }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className="mt-4 text-xs text-text-gray">
                {t.selectDistrict}
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-white p-6">
              <div className="mb-5 flex items-center gap-2">
                <MapPin
                  size={20}
                  className="text-primary"
                />

                <h3 className="text-lg font-semibold text-text-dark">
                  {districtTitle(selected)}
                </h3>
              </div>

              <div className="mb-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-primary-light p-4">
                  <p className="text-2xl font-bold text-primary">
                    {formatNumber(current.total)}
                  </p>

                  <p className="mt-1 text-xs text-text-gray">
                    {t.totalReports}
                  </p>
                </div>

                <div className="rounded-xl bg-success/10 p-4">
                  <p className="text-2xl font-bold text-success">
                    {formatNumber(current.resolved_count)}
                  </p>

                  <p className="mt-1 text-xs text-text-gray">
                    {t.resolved}
                  </p>
                </div>
              </div>

              <div className="space-y-4 text-sm">
                {[
                  [
                    t.unreviewed,
                    formatNumber(current.new_count),
                  ],
                  [
                    t.progress,
                    formatNumber(current.progress_count),
                  ],
                  [
                    t.rejected,
                    formatNumber(current.rejected_count),
                  ],
                  [
                    t.resolutionRate,
                    `${formatNumber(percentage(current))}%`,
                  ],
                  [
                    t.activeAge,
                    formatDays(current.avg_active_days),
                  ],
                  [
                    t.averageResolution,
                    formatDays(current.avg_resolution_days),
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-3"
                  >
                    <span className="text-text-gray">
                      {label}
                    </span>

                    <span className="font-medium text-text-dark">
                      {value}
                    </span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setFilter(selected)}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-bg px-4 py-3 text-sm font-medium hover:border-primary"
              >
                <ChartNoAxesCombined size={17} />

                {t.showInTable}
              </button>
            </div>
          </div>

          {unknown.total > 0 && (
            <div className="flex items-start gap-3 rounded-xl border border-warning/20 bg-warning/5 p-4">
              <AlertCircle
                size={20}
                className="shrink-0 text-warning"
              />

              <div>
                <p className="text-sm font-semibold text-text-dark">
                  {t.unknownTitle}: {formatNumber(unknown.total)}
                </p>

                <p className="mt-1 text-xs text-text-gray">
                  {t.unknownDescription}
                </p>
              </div>
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border border-border bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
              <h3 className="font-semibold text-text-dark">
                {t.districtPerformance}
              </h3>

              <select
                value={filter}
                onChange={event =>
                  setFilter(event.target.value)
                }
                className="rounded-lg border border-border bg-white px-3 py-2 text-xs"
              >
                <option value="all">
                  {t.allDistricts}
                </option>

                {DISTRICTS.map(district => (
                  <option
                    key={district}
                    value={district}
                  >
                    {localizeDistrict(district)}
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="border-b border-border bg-bg/50">
                  <tr>
                    {[
                      t.district,
                      t.total,
                      t.new,
                      t.progress,
                      t.resolved,
                      t.rejected,
                      t.resolvedPercent,
                      t.resolutionTime,
                    ].map(label => (
                      <th
                        key={label}
                        className="px-4 py-3 text-xs font-semibold text-text-gray"
                      >
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {tableRows.map(district => (
                    <tr
                      key={district.district}
                      className={`border-b border-border last:border-0 ${
                        selected === district.district
                          ? 'bg-primary-light/40'
                          : 'hover:bg-bg/50'
                      }`}
                    >
                      <td className="px-4 py-4">
                        <button
                          onClick={() =>
                            setSelected(district.district)
                          }
                          className="text-sm font-semibold text-text-dark hover:text-primary"
                        >
                          {localizeDistrict(district.district)}
                        </button>
                      </td>

                      {[
                        district.total,
                        district.new_count,
                        district.progress_count,
                        district.resolved_count,
                        district.rejected_count,
                      ].map((value, index) => (
                        <td
                          key={index}
                          className="px-4 py-4 text-sm"
                        >
                          {formatNumber(value)}
                        </td>
                      ))}

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">
                            {formatNumber(percentage(district))}%
                          </span>

                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-bg">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{
                                width: `${percentage(district)}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-sm">
                        {formatDays(
                          district.avg_resolution_days
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-border px-5 py-4 text-xs text-text-gray">
              {t.shownDistricts}: {formatNumber(tableRows.length)} {t.of} {formatNumber(DISTRICTS.length)}
            </div>
          </div>
        </>
      )}
    </div>
  );
}