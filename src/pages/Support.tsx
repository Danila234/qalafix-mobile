import { useSettings } from '../context/SettingsContext';
import { useTranslation } from '../context/useTranslation';

const translations: Record<string, [string, string]> = {
  "Закрыть": [
    "Жабу",
    "Close"
  ],
  "Без имени": [
    "Аты көрсетілмеген",
    "Unnamed user"
  ],
  "Статус": [
    "Мәртебе",
    "Status"
  ],
  "Отмена": [
    "Бас тарту",
    "Cancel"
  ],
  "Обновить": [
    "Жаңарту",
    "Refresh"
  ],
  "Все статусы": [
    "Барлық мәртебелер",
    "All statuses"
  ],
  "Повторить": [
    "Қайталау",
    "Retry"
  ],
  "Пользователь": [
    "Пайдаланушы",
    "User"
  ],
  "Обращение": [
    "Өтініш",
    "Report"
  ],
  "Категория": [
    "Санат",
    "Category"
  ],
  "Дата": [
    "Күні",
    "Date"
  ],
  "Открыть": [
    "Ашу",
    "Open"
  ],
  "Предыдущая страница": [
    "Алдыңғы бет",
    "Previous page"
  ],
  "Следующая страница": [
    "Келесі бет",
    "Next page"
  ],
  "Модерация обращений пользователей": [
    "Пайдаланушылар өтініштерін модерациялау",
    "Moderation of user reports"
  ],
  "из": [
    "ішінен",
    "of"
  ],
  "Новые": [
    "Жаңа",
    "New"
  ],
  "На рассмотрении": [
    "Қаралуда",
    "Under review"
  ],
  "Принятые": [
    "Қабылданған",
    "Accepted"
  ],
  "Отклонённые": [
    "Қабылданбаған",
    "Rejected"
  ],
  "Напишите ответ пользователю.": [
    "Пайдаланушыға жауап жазыңыз.",
    "Write a reply to the user."
  ],
  "Обращение в поддержку": [
    "Қолдау қызметіне өтініш",
    "Support ticket"
  ],
  "Сообщение пользователя": [
    "Пайдаланушы хабарламасы",
    "User message"
  ],
  "Обработка обращения": [
    "Өтінішті өңдеу",
    "Process ticket"
  ],
  "Ответ администрации": [
    "Әкімшілік жауабы",
    "Administration reply"
  ],
  "Напишите ответ пользователю...": [
    "Пайдаланушыға жауап жазыңыз...",
    "Write a reply to the user..."
  ],
  "Ответ будет доступен в мобильном приложении.": [
    "Жауап мобильді қолданбада қолжетімді болады.",
    "The reply will be available in the mobile app."
  ],
  "При сохранении нового или изменённого ответа пользователь получит уведомление.": [
    "Жаңа немесе өзгертілген жауап сақталғанда пайдаланушы хабарландыру алады.",
    "The user will receive a notification when a new or edited reply is saved."
  ],
  "Сохранение...": [
    "Сақталуда...",
    "Saving..."
  ],
  "Сохранить": [
    "Сақтау",
    "Save"
  ],
  "Обращения в поддержку": [
    "Қолдау қызметіне өтініштер",
    "Support tickets"
  ],
  "Вопросы пользователей и ответы администрации": [
    "Пайдаланушылар сұрақтары және әкімшілік жауаптары",
    "User questions and administration replies"
  ],
  "Тема, сообщение, пользователь или ID": [
    "Тақырып, хабарлама, пайдаланушы немесе ID",
    "Subject, message, user or ID"
  ],
  "Все категории": [
    "Барлық санаттар",
    "All categories"
  ],
  "Сбросить": [
    "Қалпына келтіру",
    "Reset"
  ],
  "Загрузка обращений...": [
    "Өтініштер жүктелуде...",
    "Loading tickets..."
  ],
  "Обращения не найдены": [
    "Өтініштер табылмады",
    "No tickets found"
  ],
  "Всего: 0": [
    "Барлығы: 0",
    "Total: 0"
  ],
  "Обращение успешно обновлено.": [
    "Өтініш сәтті жаңартылды.",
    "Ticket updated successfully."
  ],
  "Поддержка": [
    "Қолдау",
    "Support"
  ],
  "Обращения пользователей, ответы администрации и модерация жалоб": [
    "Пайдаланушылар өтініштері, әкімшілік жауаптары және шағымдарды модерациялау",
    "User tickets, administration replies and complaint moderation"
  ],
  "Разделы поддержки": [
    "Қолдау бөлімдері",
    "Support sections"
  ],
  "Вопросы, ошибки и предложения": [
    "Сұрақтар, қателер және ұсыныстар",
    "Questions, issues and suggestions"
  ],
  "Жалобы": [
    "Шағымдар",
    "Complaints"
  ],
  "Новый": [
    "Жаңа",
    "New"
  ],
  "Новая": [
    "Жаңа",
    "New"
  ],
  "В работе": [
    "Орындалуда",
    "In progress"
  ],
  "Решено": [
    "Шешілді",
    "Resolved"
  ],
  "Закрыто": [
    "Жабылды",
    "Closed"
  ],
  "Закрытые": [
    "Жабылған",
    "Closed"
  ],
  "Решённые": [
    "Шешілген",
    "Resolved"
  ],
  "Принята": [
    "Қабылданды",
    "Accepted"
  ],
  "Принято": [
    "Қабылданды",
    "Accepted"
  ],
  "Отклонена": [
    "Қабылданбады",
    "Rejected"
  ],
  "Отклонено": [
    "Қабылданбады",
    "Rejected"
  ],
  "Спам": [
    "Спам",
    "Spam"
  ],
  "Ложная информация": [
    "Жалған ақпарат",
    "False information"
  ],
  "Оскорбительное содержание": [
    "Қорлайтын мазмұн",
    "Offensive content"
  ],
  "Недопустимая фотография": [
    "Орынсыз фотосурет",
    "Inappropriate photo"
  ],
  "Дубликат обращения": [
    "Қайталанған өтініш",
    "Duplicate report"
  ],
  "Нарушение конфиденциальности": [
    "Құпиялылықты бұзу",
    "Privacy violation"
  ],
  "Другая причина": [
    "Басқа себеп",
    "Other reason"
  ],
  "Мусор": [
    "Қоқыс",
    "Trash"
  ],
  "Дороги": [
    "Жолдар",
    "Roads"
  ],
  "Освещение": [
    "Жарықтандыру",
    "Lighting"
  ],
  "Остановки": [
    "Аялдамалар",
    "Bus stops"
  ],
  "Детские площадки": [
    "Балалар алаңдары",
    "Playgrounds"
  ],
  "Другое": [
    "Басқа",
    "Other"
  ],
  "Техническая проблема": [
    "Техникалық мәселе",
    "Technical issue"
  ],
  "Ошибка": [
    "Қате",
    "Bug"
  ],
  "Предложение": [
    "Ұсыныс",
    "Suggestion"
  ],
  "Вопрос": [
    "Сұрақ",
    "Question"
  ],
  "Аккаунт": [
    "Аккаунт",
    "Account"
  ],
  "Не удалось выполнить операцию. Попробуйте снова.": [
    "Операцияны орындау мүмкін болмады. Қайталап көріңіз.",
    "Unable to complete the operation. Try again."
  ],
  "Новое": [
    "Жаңа",
    "New"
  ],
  "В обработке": [
    "Өңделуде",
    "In progress"
  ],
  "Уличное освещение": [
    "Көше жарығы",
    "Street lighting"
  ],
  "Недостаточно прав доступа.": [
    "Қолжетімділік құқығы жеткіліксіз.",
    "Access denied."
  ],
  "Недопустимый статус.": [
    "Жарамсыз мәртебе.",
    "Invalid status."
  ],
  "Ответ не должен превышать 4000 символов.": [
    "Жауап 4000 таңбадан аспауы керек.",
    "Reply must not exceed 4000 characters."
  ],
  "Необходимо написать ответ пользователю.": [
    "Пайдаланушыға жауап жазу қажет.",
    "A reply is required."
  ],
  "Обращение больше не существует.": [
    "Өтініш енді жоқ.",
    "The report no longer exists."
  ],
  "Обращение было изменено. Обновите страницу.": [
    "Өтініш өзгертілді. Бетті жаңартыңыз.",
    "The ticket has changed. Refresh the page."
  ],
  "Необходимо войти в аккаунт.": [
    "Аккаунтқа кіру қажет.",
    "Sign in required."
  ],
  "Жалоба больше не существует.": [
    "Шағым енді жоқ.",
    "The complaint no longer exists."
  ],
  "Статус жалобы изменился. Обновите данные.": [
    "Шағым мәртебесі өзгерді. Деректерді жаңартыңыз.",
    "Complaint status changed. Refresh the data."
  ],
  "Жалоба уже рассмотрена.": [
    "Шағым қаралған.",
    "Complaint already reviewed."
  ],
  "Недопустимый статус жалобы.": [
    "Шағым мәртебесі жарамсыз.",
    "Invalid complaint status."
  ]
};

function translate(value: string, language: 'ru' | 'kk' | 'en') {
  return language === 'ru' ? value : translations[value]?.[language === 'kk' ? 0 : 1] ?? value;
}

import {
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  X,
  Inbox,
  Clock,
  CheckCircle2,
  Archive,
  LoaderCircle,
  MessageSquare,
  Send,
  AlertCircle,
  Flag,
  Headphones,
} from 'lucide-react';
import UserAvatar from '../components/UserAvatar';
import Complaints from './Complaints';
import { supabase } from '../services/supabase';
import {
  getSupportTickets,
  updateSupportTicket,
  getSupportError,
  SUPPORT_STATUS_LABELS,
  SUPPORT_CATEGORY_LABELS,
} from '../services/adminSupportStorage';
import type {
  SupportTicket,
  SupportStatus,
  SupportCategory,
  SupportStats,
} from '../services/adminSupportStorage';

const PAGE_SIZE = 15;

type SupportTab = 'tickets' | 'complaints';

const STATUS_STYLES: Record<SupportStatus, string> = {
  new: 'bg-blue-50 text-blue-700',
  in_progress: 'bg-amber-50 text-amber-700',
  resolved: 'bg-green-50 text-green-700',
  closed: 'bg-slate-100 text-slate-600',
};

const STAT_CARDS = [
  { status: 'new', icon: Inbox },
  { status: 'in_progress', icon: Clock },
  { status: 'resolved', icon: CheckCircle2 },
  { status: 'closed', icon: Archive },
] as const;

function formatDate(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Almaty',
  }).format(new Date(value));
}

function TicketAvatar({
  ticket,
  large = false,
}: {
  ticket: SupportTicket;
  large?: boolean;
}) {
  return (
    <UserAvatar
      large={large}
      user={{
        id: ticket.user_id,
        name: ticket.user_name,
        email: null,
        phone: null,
        district: null,
        created_at: ticket.created_at,
        avatar_path: ticket.avatar_path,
        protected: false,
      }}
    />
  );
}

function StatusBadge({
  status,
}: {
  status: SupportStatus;
}) {
  const { language } = useSettings();
  const t = (value: string) => translate(value, language);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${STATUS_STYLES[status]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {t(SUPPORT_STATUS_LABELS[status])}
    </span>
  );
}

function TicketDrawer({
  ticket,
  onClose,
  onSaved,
}: {
  ticket: SupportTicket;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { language } = useSettings();
  const t = (value: string) => translate(value, language);
  const { locale } = useTranslation();
  const [status, setStatus] = useState(ticket.status);
  const [reply, setReply] = useState(ticket.admin_reply ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const savingRef = useRef(false);

  const changed =
    status !== ticket.status ||
    reply.trim() !== (ticket.admin_reply ?? '').trim();

  useEffect(() => {
    const previous = document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    function handleKey(event: KeyboardEvent) {
      if (
        event.key === 'Escape' &&
        !savingRef.current
      ) {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  async function save() {
    if (savingRef.current || !changed) return;

    if (
      (status === 'resolved' || status === 'closed') &&
      !reply.trim()
    ) {
      setError('Напишите ответ пользователю.');
      return;
    }

    savingRef.current = true;
    setSaving(true);
    setError('');

    try {
      await updateSupportTicket(ticket, status, reply);
      onSaved();
    } catch (e) {
      setError(getSupportError(e));
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/30"
        onClick={() => {
          if (!savingRef.current) onClose();
        }}
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-label={t("Обращение в поддержку")}
        className="relative flex h-full w-full max-w-160 flex-col bg-white shadow-xl"
      >
        <header className="flex items-center justify-between border-b border-border px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-text-dark">
              {t("Обращение в поддержку")}
            </h2>

            <p className="mt-1 text-xs text-text-gray">
              {ticket.id}
            </p>
          </div>

          <button
            className="btn"
            disabled={saving}
            onClick={onClose}
            aria-label={t("Закрыть")}
          >
            <X size={18} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-center gap-4">
            <TicketAvatar ticket={ticket} large />

            <div className="min-w-0">
              <p className="font-semibold text-text-dark">
                {ticket.user_name || t("Без имени")}
              </p>

              <p className="mt-1 text-xs text-text-gray break-all">
                {ticket.user_id}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={ticket.status} />

            <span className="rounded-md bg-bg px-2.5 py-1 text-xs text-text-gray">
              {t(SUPPORT_CATEGORY_LABELS[ticket.category])}
            </span>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-text-dark break-words">
              {ticket.subject}
            </h3>

            <p className="mt-2 text-xs text-text-gray">
              {formatDate(ticket.created_at, locale)}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-bg p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-text-dark">
              <MessageSquare size={16} />
              {t("Сообщение пользователя")}
            </div>

            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-text-dark">
              {ticket.message}
            </p>
          </div>

          <div className="border-t border-border pt-6 space-y-4">
            <h3 className="font-semibold text-text-dark">
              {t("Обработка обращения")}
            </h3>

            <label className="block space-y-2">
              <span className="field-label">{t("Статус")}</span>

              <select
                className="field w-full"
                value={status}
                disabled={saving}
                onChange={(event) =>
                  setStatus(event.target.value as SupportStatus)
                }
              >
                {Object.entries(SUPPORT_STATUS_LABELS).map(
                  ([value, label]) => (
                    <option key={value} value={value}>
                      {t(label)}
                    </option>
                  )
                )}
              </select>
            </label>

            <label className="block space-y-2">
              <span className="field-label">
                {t("Ответ администрации")}
              </span>

              <textarea
                className="field w-full resize-y"
                rows={8}
                maxLength={4000}
                value={reply}
                disabled={saving}
                placeholder={t("Напишите ответ пользователю...")}
                onChange={(event) =>
                  setReply(event.target.value)
                }
              />
            </label>

            <div className="flex justify-between gap-4 text-xs text-text-gray">
              <span>
                {t("Ответ будет доступен в мобильном приложении.")}
              </span>

              <span className="shrink-0">
                {reply.length}/4000
              </span>
            </div>

            <div className="rounded-lg bg-blue-50 p-3 text-xs leading-relaxed text-blue-700">
              {t("При сохранении нового или изменённого ответа пользователь получит уведомление.")}
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-error"
              >
                <AlertCircle size={18} className="shrink-0" />
                {t(error)}
              </div>
            )}
          </div>
        </div>

        <footer className="flex justify-end gap-3 border-t border-border bg-white px-6 py-4">
          <button
            className="btn"
            disabled={saving}
            onClick={onClose}
          >
            {t("Отмена")}
          </button>

          <button
            className="btn-primary inline-flex items-center gap-2"
            disabled={saving || !changed}
            onClick={save}
          >
            {saving ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Send size={16} />
            )}

            {saving ? t("Сохранение...") : t("Сохранить")}
          </button>
        </footer>
      </section>
    </div>
  );
}

function SupportTickets() {
  const { language } = useSettings();
  const t = (value: string) => translate(value, language);
  const { locale } = useTranslation();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);

  const [stats, setStats] = useState<SupportStats>({
    new: 0,
    in_progress: 0,
    resolved: 0,
    closed: 0,
  });

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<SupportStatus | ''>('');
  const [category, setCategory] = useState<SupportCategory | ''>('');
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selected, setSelected] = useState<SupportTicket | null>(null);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError('');

    const timer = setTimeout(async () => {
      try {
        const data = await getSupportTickets(
          search,
          status,
          category,
          page
        );

        if (!active) return;

        const lastPage = Math.max(
          0,
          Math.ceil(data.total / PAGE_SIZE) - 1
        );

        if (page > lastPage) {
          setPage(lastPage);
          return;
        }

        setTickets(data.tickets);
        setStats(data.stats);
        setTotal(data.total);
      } catch (e) {
        if (active) {
          setError(getSupportError(e));
        }
      } finally {
        if (active) setLoading(false);
      }
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, status, category, page, refreshKey]);

  useEffect(() => {
    if (!notice) return;

    const timer = setTimeout(() => {
      setNotice('');
    }, 4000);

    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    let active = true;
    let timer: number | undefined;

    function refresh() {
      if (!active) return;

      if (timer !== undefined) {
        window.clearTimeout(timer);
      }

      timer = window.setTimeout(() => {
        if (active) {
          setRefreshKey((value) => value + 1);
        }
      }, 400);
    }

    const channel = supabase
      .channel('admin-support-tickets-live')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'support_tickets',
        },
        refresh
      )
      .subscribe((state) => {
        if (state === 'SUBSCRIBED') {
          refresh();
        }
      });

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        refresh();
      }
    }, 60000);

    function handleVisibility() {
      if (document.visibilityState === 'visible') {
        refresh();
      }
    }

    document.addEventListener(
      'visibilitychange',
      handleVisibility
    );

    return () => {
      active = false;

      if (timer !== undefined) {
        window.clearTimeout(timer);
      }

      window.clearInterval(interval);

      document.removeEventListener(
        'visibilitychange',
        handleVisibility
      );

      void supabase.removeChannel(channel);
    };
  }, []);

  function resetFilters() {
    setSearch('');
    setStatus('');
    setCategory('');
    setPage(0);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-text-dark">
            {t("Обращения в поддержку")}
          </h2>

          <p className="mt-1 text-sm text-text-gray">
            {t("Вопросы пользователей и ответы администрации")}
          </p>
        </div>

        <button
          className="btn inline-flex items-center gap-2"
          disabled={loading}
          onClick={() => setRefreshKey((value) => value + 1)}
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          {t("Обновить")}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {STAT_CARDS.map(({ status: value, icon: Icon }) => (
          <button
            key={value}
            className={`panel p-5 text-left transition hover:border-primary ${
              status === value ? 'ring-1 ring-primary' : ''
            }`}
            onClick={() => {
              setStatus(status === value ? '' : value);
              setPage(0);
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-text-gray">
                {t(SUPPORT_STATUS_LABELS[value])}
              </span>

              <span
                className={`rounded-lg p-2 ${STATUS_STYLES[value]}`}
              >
                <Icon size={18} />
              </span>
            </div>

            <p className="mt-3 text-3xl font-semibold text-text-dark">
              {stats[value].toLocaleString(locale)}
            </p>
          </button>
        ))}
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg bg-green-50 p-4 text-sm text-green-700"
        >
          <CheckCircle2 size={18} />
          {t(notice)}
        </div>
      )}

      <div className="panel p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-55 flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-gray"
            />

            <input
              className="field w-full pl-10"
              placeholder={t("Тема, сообщение, пользователь или ID")}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(0);
              }}
            />
          </div>

          <select
            className="field"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as SupportStatus | '');
              setPage(0);
            }}
          >
            <option value="">{t("Все статусы")}</option>

            {Object.entries(SUPPORT_STATUS_LABELS).map(
              ([value, label]) => (
                <option key={value} value={value}>
                  {t(label)}
                </option>
              )
            )}
          </select>

          <select
            className="field"
            value={category}
            onChange={(event) => {
              setCategory(
                event.target.value as SupportCategory | ''
              );
              setPage(0);
            }}
          >
            <option value="">{t("Все категории")}</option>

            {Object.entries(SUPPORT_CATEGORY_LABELS).map(
              ([value, label]) => (
                <option key={value} value={value}>
                  {t(label)}
                </option>
              )
            )}
          </select>

          <button
            className="btn"
            onClick={resetFilters}
          >
            {t("Сбросить")}
          </button>
        </div>
      </div>

      <div className="panel overflow-hidden">
        {loading ? (
          <div className="empty-state flex items-center justify-center gap-2">
            <LoaderCircle size={20} className="animate-spin" />
            {t("Загрузка обращений...")}
          </div>
        ) : error ? (
          <div className="empty-state space-y-3">
            <p className="text-error">{t(error)}</p>

            <button
              className="btn"
              onClick={() => setRefreshKey((value) => value + 1)}
            >
              {t("Повторить")}
            </button>
          </div>
        ) : tickets.length === 0 ? (
          <div className="empty-state">
            <Inbox
              size={32}
              className="mx-auto mb-3 text-text-light"
            />

            <p>{t("Обращения не найдены")}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-190">
              <thead>
                <tr>
                  {[
                    t("Пользователь"),
                    t("Обращение"),
                    t("Категория"),
                    t("Статус"),
                    t("Дата"),
                    '',
                  ].map((label, index) => (
                    <th
                      key={index}
                      className="table-heading text-left"
                    >
                      {t(label)}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {tickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    className="border-t border-border hover:bg-bg/50"
                  >
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <TicketAvatar ticket={ticket} />

                        <span className="text-sm font-medium">
                          {ticket.user_name || t("Без имени")}
                        </span>
                      </div>
                    </td>

                    <td className="table-cell">
                      <p className="max-w-64 truncate font-medium text-text-dark">
                        {ticket.subject}
                      </p>

                      <p className="mt-1 max-w-64 truncate text-xs text-text-gray">
                        {ticket.message}
                      </p>
                    </td>

                    <td className="table-cell text-sm">
                      {t(SUPPORT_CATEGORY_LABELS[ticket.category])}
                    </td>

                    <td className="table-cell">
                      <StatusBadge status={ticket.status} />
                    </td>

                    <td className="table-cell whitespace-nowrap text-xs text-text-gray">
                      {formatDate(ticket.created_at, locale)}
                    </td>

                    <td className="table-cell">
                      <button
                        className="btn inline-flex items-center gap-2"
                        onClick={() => setSelected(ticket)}
                      >
                        {t("Открыть")}
                        <ArrowUpRight size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-4">
          <span className="text-sm text-text-gray">
            {total > 0
              ? `${page * PAGE_SIZE + 1}–${Math.min(
                  (page + 1) * PAGE_SIZE,
                  total
                )} ${t("из")} ${total}`
              : t("Всего: 0")}
          </span>

          <div className="flex items-center gap-2">
            <button
              className="btn"
              disabled={loading || page === 0}
              onClick={() => setPage((value) => value - 1)}
              aria-label={t("Предыдущая страница")}
            >
              <ChevronLeft size={18} />
            </button>

            <span className="px-2 text-sm text-text-gray">
              {page + 1} / {Math.max(
                1,
                Math.ceil(total / PAGE_SIZE)
              )}
            </span>

            <button
              className="btn"
              disabled={
                loading ||
                (page + 1) * PAGE_SIZE >= total
              }
              onClick={() => setPage((value) => value + 1)}
              aria-label={t("Следующая страница")}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {selected && (
        <TicketDrawer
          key={selected.id}
          ticket={selected}
          onClose={() => setSelected(null)}
          onSaved={() => {
            setSelected(null);
            setNotice('Обращение успешно обновлено.');
            setRefreshKey((value) => value + 1);
          }}
        />
      )}
    </div>
  );
}

export default function Support() {
  const { language } = useSettings();
  const t = (value: string) => translate(value, language);
  const [activeTab, setActiveTab] =
    useState<SupportTab>('tickets');

  const [newComplaints, setNewComplaints] =
    useState<number | null>(null);

  const [newTickets, setNewTickets] =
    useState<number | null>(null);

  useEffect(() => {
    let active = true;
    let running = false;
    let pending = false;
    let timer: number | undefined;

    async function loadCounters() {
      if (!active) return;

      if (running) {
        pending = true;
        return;
      }

      running = true;

      try {
        const [complaintsResult, ticketsResult] =
          await Promise.allSettled([
            supabase
              .from('report_complaints')
              .select('id', {
                count: 'exact',
                head: true,
              })
              .eq('status', 'new'),

            getSupportTickets('', '', '', 0),
          ]);

        if (!active) return;

        if (
          complaintsResult.status === 'fulfilled' &&
          !complaintsResult.value.error
        ) {
          setNewComplaints(
            complaintsResult.value.count ?? 0
          );
        }

        if (ticketsResult.status === 'fulfilled') {
          setNewTickets(
            ticketsResult.value.stats.new
          );
        }
      } finally {
        running = false;

        if (active && pending) {
          pending = false;
          void loadCounters();
        }
      }
    }

    function scheduleRefresh() {
      if (!active) return;

      if (timer !== undefined) {
        window.clearTimeout(timer);
      }

      timer = window.setTimeout(() => {
        void loadCounters();
      }, 400);
    }

    const channel = supabase
      .channel('admin-support-counters-live')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'report_complaints',
        },
        scheduleRefresh
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'support_tickets',
        },
        scheduleRefresh
      )
      .subscribe((state) => {
        if (state === 'SUBSCRIBED') {
          scheduleRefresh();
        }
      });

    void loadCounters();

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void loadCounters();
      }
    }, 60000);

    function handleVisibility() {
      if (document.visibilityState === 'visible') {
        scheduleRefresh();
      }
    }

    document.addEventListener(
      'visibilitychange',
      handleVisibility
    );

    return () => {
      active = false;

      if (timer !== undefined) {
        window.clearTimeout(timer);
      }

      window.clearInterval(interval);

      document.removeEventListener(
        'visibilitychange',
        handleVisibility
      );

      void supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="admin-page space-y-6">
      <header>
        <h1 className="page-title">
          {t("Поддержка")}
        </h1>

        <p className="page-description">
          {t("Обращения пользователей, ответы администрации и модерация жалоб")}
        </p>
      </header>

      <div
        role="group"
        aria-label={t("Разделы поддержки")}
        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
      >
        <button
          type="button"
          aria-pressed={activeTab === 'tickets'}
          onClick={() => setActiveTab('tickets')}
          className={`flex min-w-0 items-center gap-3 rounded-xl border p-4 text-left transition ${
            activeTab === 'tickets'
              ? 'border-primary bg-blue-50 ring-1 ring-primary/10'
              : 'border-border bg-white hover:border-primary/40'
          }`}
        >
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              activeTab === 'tickets'
                ? 'bg-primary text-white'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            <Headphones size={21} />
          </span>

          <span className="min-w-0 flex-1">
            <span
              className={`block text-sm font-semibold ${
                activeTab === 'tickets'
                  ? 'text-primary'
                  : 'text-text-dark'
              }`}
            >
              {t("Обращения в поддержку")}
            </span>

            <span className="mt-1 block text-xs text-text-gray">
              {t("Вопросы, ошибки и предложения")}
            </span>
          </span>

          {newTickets !== null && newTickets > 0 && (
            <span className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full bg-primary px-2 text-xs font-semibold text-white">
              {newTickets > 99 ? '99+' : newTickets}
            </span>
          )}
        </button>

        <button
          type="button"
          aria-pressed={activeTab === 'complaints'}
          onClick={() => setActiveTab('complaints')}
          className={`flex min-w-0 items-center gap-3 rounded-xl border p-4 text-left transition ${
            activeTab === 'complaints'
              ? 'border-primary bg-blue-50 ring-1 ring-primary/10'
              : 'border-border bg-white hover:border-primary/40'
          }`}
        >
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              activeTab === 'complaints'
                ? 'bg-primary text-white'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            <Flag size={21} />
          </span>

          <span className="min-w-0 flex-1">
            <span
              className={`block text-sm font-semibold ${
                activeTab === 'complaints'
                  ? 'text-primary'
                  : 'text-text-dark'
              }`}
            >
              {t("Жалобы")}
            </span>

            <span className="mt-1 block text-xs text-text-gray">
              {t("Модерация обращений пользователей")}
            </span>
          </span>

          {newComplaints !== null && newComplaints > 0 && (
            <span className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full bg-red-600 px-2 text-xs font-semibold text-white">
              {newComplaints > 99 ? '99+' : newComplaints}
            </span>
          )}
        </button>
      </div>

      {activeTab === 'tickets' ? (
        <SupportTickets />
      ) : (
        <Complaints />
      )}
    </div>
  );
}
