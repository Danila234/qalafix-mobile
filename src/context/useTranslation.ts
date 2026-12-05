import { useSettings } from './SettingsContext';

const dictionary = {
  totalReports: ['Всего обращений', 'Барлық өтініштер', 'Total reports'],
  newReports: ['Новые обращения', 'Жаңа өтініштер', 'New reports'],
  new: ['Новые', 'Жаңа', 'New'],
  progress: ['В работе', 'Орындалуда', 'In progress'],
  resolved: ['Решено', 'Шешілді', 'Resolved'],
  rejected: ['Отклонено', 'Қабылданбады', 'Rejected'],
  dashboardTitle: ['Обзор города', 'Қалаға шолу', 'City overview'],
  dashboardDescription: [
    'Мониторинг и обработка обращений жителей Алматы',
    'Алматы тұрғындарының өтініштерін бақылау және өңдеу',
    'Monitoring and processing reports from Almaty residents',
  ],
  refresh: ['Обновить', 'Жаңарту', 'Refresh'],
  reportsByCategory: ['Обращения по категориям', 'Санаттар бойынша өтініштер', 'Reports by category'],
  categoryDescription: [
    'Распределение всех зарегистрированных проблем',
    'Барлық тіркелген мәселелердің бөлінісі',
    'Distribution of all registered issues',
  ],
  performance: ['Результативность', 'Нәтижелілік', 'Performance'],
  resolutionRate: ['Доля решённых обращений', 'Шешілген өтініштердің үлесі', 'Resolution rate'],
  noData: ['Нет данных', 'Деректер жоқ', 'No data'],
  requiresAttention: ['Требуют внимания', 'Назар аударуды қажет етеді', 'Requires attention'],
  newComplaints: ['Новые жалобы', 'Жаңа шағымдар', 'New complaints'],
  supportRequests: ['Запросы поддержки', 'Қолдау сұраулары', 'Support requests'],
  recentReports: ['Последние обращения', 'Соңғы өтініштер', 'Recent reports'],
  allReports: ['Все обращения', 'Барлық өтініштер', 'All reports'],
  loadingData: ['Загрузка данных', 'Деректер жүктелуде', 'Loading data'],
  unavailable: ['Данные недоступны', 'Деректер қолжетімсіз', 'Data unavailable'],
  noReports: ['Обращений пока нет', 'Әзірге өтініштер жоқ', 'No reports yet'],
  report: ['Обращение', 'Өтініш', 'Report'],
  address: ['Адрес', 'Мекенжай', 'Address'],
  status: ['Статус', 'Мәртебе', 'Status'],
  date: ['Дата', 'Күні', 'Date'],
  openReport: ['Открыть обращение', 'Өтінішті ашу', 'Open report'],
  lastUpdate: ['Последнее обновление', 'Соңғы жаңарту', 'Last updated'],
  of: ['из', '/', 'of'],
  trash: ['Мусор', 'Қоқыс', 'Waste'],
  roads: ['Дороги', 'Жолдар', 'Roads'],
  lights: ['Уличное освещение', 'Көше жарығы', 'Street lighting'],
  stops: ['Остановки', 'Аялдамалар', 'Bus stops'],
  playgrounds: ['Детские площадки', 'Балалар алаңдары', 'Playgrounds'],
  other: ['Другое', 'Басқа', 'Other'],
  error: [
    'Не удалось загрузить данные. Попробуйте снова.',
    'Деректерді жүктеу мүмкін болмады. Қайталап көріңіз.',
    'Unable to load data. Please try again.',
  ],
} as const;

export type TranslationKey = keyof typeof dictionary;

export function useTranslation() {
  const { language } = useSettings();

  const index =
    language === 'kk'
      ? 1
      : language === 'en'
        ? 2
        : 0;

  const locale =
    language === 'kk'
      ? 'kk-KZ'
      : language === 'en'
        ? 'en-GB'
        : 'ru-RU';

  const tr = (key: TranslationKey): string =>
    dictionary[key][index];

  const category = (key: string): string => {
    if (Object.prototype.hasOwnProperty.call(dictionary, key)) {
      return tr(key as TranslationKey);
    }

    return tr('other');
  };

  const formatNumber = (value: number): string =>
    new Intl.NumberFormat(locale).format(value);

  const formatDate = (value: string): string => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return '—';
    }

    return new Intl.DateTimeFormat(locale, {
      timeZone: 'Asia/Almaty',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  return {
    language,
    locale,
    tr,
    category,
    formatNumber,
    formatDate,
  };
}