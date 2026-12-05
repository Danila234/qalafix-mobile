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
  "Удалённый аккаунт": [
    "Жойылған аккаунт",
    "Deleted account"
  ],
  "Аккаунт удалён": [
    "Аккаунт жойылған",
    "Account deleted"
  ],
  "Закрыть жалобу": [
    "Шағымды жабу",
    "Close complaint"
  ],
  "Модерация": [
    "Модерация",
    "Moderation"
  ],
  "Жалоба на обращение": [
    "Өтінішке шағым",
    "Report complaint"
  ],
  "Отправитель жалобы": [
    "Шағым жіберуші",
    "Complaint sender"
  ],
  "Информация о жалобе": [
    "Шағым туралы ақпарат",
    "Complaint information"
  ],
  "Причина": [
    "Себебі",
    "Reason"
  ],
  "Дополнительное описание": [
    "Қосымша сипаттама",
    "Additional description"
  ],
  "Описание не указано": [
    "Сипаттама көрсетілмеген",
    "No description provided"
  ],
  "Дата поступления": [
    "Келіп түскен күні",
    "Received date"
  ],
  "Дата рассмотрения": [
    "Қаралған күні",
    "Review date"
  ],
  "Исходное обращение": [
    "Бастапқы өтініш",
    "Original report"
  ],
  "Фотография обращения": [
    "Өтініш фотосуреті",
    "Report photo"
  ],
  "Фотография недоступна": [
    "Фотосурет қолжетімсіз",
    "Photo unavailable"
  ],
  "Без фотографии": [
    "Фотосуретсіз",
    "No photo"
  ],
  "Аккаунт автора удалён администрацией": [
    "Автор аккаунтын әкімшілік жойған",
    "Author account deleted by administration"
  ],
  "Аккаунт автора удалён": [
    "Автор аккаунты жойылған",
    "Author account deleted"
  ],
  "Исходное обращение недоступно.": [
    "Бастапқы өтініш қолжетімсіз.",
    "Original report is unavailable."
  ],
  "Решение по жалобе не изменяет статус обращения и не удаляет его. Управление обращениями выполняется отдельно.": [
    "Шағым бойынша шешім өтініш мәртебесін өзгертпейді және оны жоймайды. Өтініштер бөлек басқарылады.",
    "A complaint decision does not change the report status or delete it. Reports are managed separately."
  ],
  "Рассмотрение завершено": [
    "Қарау аяқталды",
    "Review completed"
  ],
  "Принять жалобу?": [
    "Шағымды қабылдау керек пе?",
    "Accept complaint?"
  ],
  "Отклонить жалобу?": [
    "Шағымды қабылдамау керек пе?",
    "Reject complaint?"
  ],
  "После подтверждения рассмотрение будет завершено.": [
    "Растағаннан кейін қарау аяқталады.",
    "Review will be completed after confirmation."
  ],
  "Подтвердить": [
    "Растау",
    "Confirm"
  ],
  "Взять на рассмотрение": [
    "Қарауға алу",
    "Start review"
  ],
  "Отклонить": [
    "Қабылдамау",
    "Reject"
  ],
  "Принять": [
    "Қабылдау",
    "Accept"
  ],
  "Решение по жалобе сохранено": [
    "Шағым бойынша шешім сақталды",
    "Complaint decision saved"
  ],
  "Жалобы на обращения": [
    "Өтініштерге шағымдар",
    "Report complaints"
  ],
  "Онлайн": [
    "Онлайн",
    "Online"
  ],
  "Список жалоб": [
    "Шағымдар тізімі",
    "Complaint list"
  ],
  "Загрузка данных": [
    "Деректер жүктелуде",
    "Loading data"
  ],
  "Данные недоступны": [
    "Деректер қолжетімсіз",
    "Data unavailable"
  ],
  "Найдено:": [
    "Табылды:",
    "Found:"
  ],
  "Сбросить фильтры": [
    "Сүзгілерді қалпына келтіру",
    "Reset filters"
  ],
  "Поиск жалоб": [
    "Шағымдарды іздеу",
    "Search complaints"
  ],
  "Название или адрес обращения": [
    "Өтініш атауы немесе мекенжайы",
    "Report title or address"
  ],
  "Статус жалобы": [
    "Шағым мәртебесі",
    "Complaint status"
  ],
  "Причина жалобы": [
    "Шағым себебі",
    "Complaint reason"
  ],
  "Все причины": [
    "Барлық себептер",
    "All reasons"
  ],
  "Не удалось загрузить жалобы": [
    "Шағымдарды жүктеу мүмкін болмады",
    "Unable to load complaints"
  ],
  "Загрузка жалоб...": [
    "Шағымдар жүктелуде...",
    "Loading complaints..."
  ],
  "Ничего не найдено": [
    "Ештеңе табылмады",
    "Nothing found"
  ],
  "Жалоб пока нет": [
    "Әзірге шағымдар жоқ",
    "No complaints yet"
  ],
  "Попробуйте изменить параметры поиска.": [
    "Іздеу параметрлерін өзгертіп көріңіз.",
    "Try changing your search filters."
  ],
  "Новые жалобы пользователей будут появляться здесь.": [
    "Пайдаланушылардың жаңа шағымдары осында пайда болады.",
    "New user complaints will appear here."
  ],
  "Действия": [
    "Әрекеттер",
    "Actions"
  ],
  "Обращение недоступно": [
    "Өтініш қолжетімсіз",
    "Report unavailable"
  ],
  "Открыть жалобу": [
    "Шағымды ашу",
    "Open complaint"
  ],
  "Закрыть уведомление": [
    "Хабарландыруды жабу",
    "Dismiss notification"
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
  Flag,
  Check,
  Clock,
  Inbox,
  AlertCircle,
  ImageOff,
  LoaderCircle,
  MapPin,
} from 'lucide-react';

import UserAvatar from '../components/UserAvatar';

import { supabase } from '../services/supabase';

import {
  getComplaints,
  getComplaintStats,
  getPhotoUrl,
  reviewComplaint,
  getErrorMessage,
  COMPLAINT_STATUS_LABELS,
  COMPLAINT_REASON_LABELS,
  CATEGORY_LABELS,
  STATUS_LABELS,
} from '../services/adminStorage';

import type {
  AdminComplaint,
  ComplaintStatus,
  ComplaintStats,
} from '../services/adminStorage';

const PAGE_SIZE = 15;

const STAT_ITEMS = [
  {
    key: 'new',
    label: 'Новые',
    icon: Inbox,
  },
  {
    key: 'in_review',
    label: 'На рассмотрении',
    icon: Clock,
  },
  {
    key: 'accepted',
    label: 'Принятые',
    icon: Check,
  },
  {
    key: 'rejected',
    label: 'Отклонённые',
    icon: X,
  },
] as const;

const STATUS_STYLES: Record<ComplaintStatus, string> = {
  new: 'bg-blue-50 text-blue-700',
  in_review: 'bg-amber-50 text-amber-700',
  accepted: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-slate-100 text-slate-600',
};

const STATUS_DOTS: Record<ComplaintStatus, string> = {
  new: 'bg-blue-500',
  in_review: 'bg-amber-500',
  accepted: 'bg-emerald-500',
  rejected: 'bg-slate-400',
};

type ReviewStatus = Exclude<ComplaintStatus, 'new'>;

function ComplaintUser({
  complaint,
  large = false,
}: {
  complaint: AdminComplaint;
  large?: boolean;
}) {
  const { language } = useSettings();
  const t = (value: string) => translate(value, language);
  const name = complaint.user_id
    ? complaint.user_name?.trim() || t("Без имени")
    : t("Удалённый аккаунт");

  return (
    <div className="flex min-w-0 items-center gap-3">
      <UserAvatar
        large={large}
        user={{
          id: complaint.user_id ?? complaint.id,
          name,
          email: null,
          phone: null,
          district: null,
          created_at: complaint.created_at,
          avatar_path: complaint.user_id
            ? complaint.avatar_path
            : null,
          protected: false,
        }}
      />

      <div className="min-w-0">
        <p
          title={name}
          className={
            large
              ? 'break-words text-sm font-semibold text-text-dark'
              : 'max-w-48 truncate text-sm font-medium text-text-dark'
          }
        >
          {name}
        </p>

        {large && (
          <p className="mt-1 break-all text-xs text-text-gray">
            {complaint.user_id ?? t("Аккаунт удалён")}
          </p>
        )}
      </div>
    </div>
  );
}

function ComplaintBadge({
  status,
}: {
  status: ComplaintStatus;
}) {
  const { language } = useSettings();
  const t = (value: string) => translate(value, language);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${STATUS_STYLES[status]}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${STATUS_DOTS[status]}`}
      />

      {t(COMPLAINT_STATUS_LABELS[status])}
    </span>
  );
}

function ComplaintDrawer({
  complaint,
  onClose,
  onUpdated,
}: {
  complaint: AdminComplaint;
  onClose: () => void;
  onUpdated: () => void;
}) {
  const { language } = useSettings();
  const t = (value: string) => translate(value, language);
  const { formatDate } = useTranslation();
  const [photoUrl, setPhotoUrl] =
    useState<string | null>(null);

  const [photoLoading, setPhotoLoading] =
    useState(Boolean(complaint.report?.photo_path));

  const [photoError, setPhotoError] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState('');

  const [confirmation, setConfirmation] =
    useState<ReviewStatus | null>(null);

  const savingRef = useRef(false);

  const report = complaint.report;

  const isClosed =
    complaint.status === 'accepted' ||
    complaint.status === 'rejected';

  useEffect(() => {
    let active = true;

    setPhotoUrl(null);
    setPhotoError(false);
    setPhotoLoading(Boolean(report?.photo_path));

    getPhotoUrl(report?.photo_path ?? null)
      .then((url) => {
        if (active) {
          setPhotoUrl(url);
        }
      })
      .catch(() => {
        if (active) {
          setPhotoError(true);
        }
      })
      .finally(() => {
        if (active) {
          setPhotoLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [report?.photo_path]);

  useEffect(() => {
    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.key === 'Escape' &&
        !savingRef.current
      ) {
        onClose();
      }
    }

    window.addEventListener(
      'keydown',
      handleKeyDown
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      window.removeEventListener(
        'keydown',
        handleKeyDown
      );
    };
  }, [onClose]);

  async function handleReview(status: ReviewStatus) {
    if (savingRef.current || isClosed) {
      return;
    }

    savingRef.current = true;
    setSaving(true);
    setError('');

    try {
      await reviewComplaint(
        complaint,
        status
      );

      onUpdated();
    } catch (err) {
      setError(getErrorMessage(err));
      setConfirmation(null);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label={t("Закрыть жалобу")}
        disabled={saving}
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/30 backdrop-blur-[2px]"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="complaint-heading"
        className="relative flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <Flag
                size={15}
                className="text-slate-400"
              />

              <span className="text-xs font-medium text-slate-500">
                {t("Модерация")}
              </span>
            </div>

            <h2
              id="complaint-heading"
              className="text-xl font-semibold tracking-tight text-slate-900"
            >
              {t("Жалоба на обращение")}
            </h2>

            <p className="mt-1 break-all text-xs text-slate-400">
              {complaint.id}
            </p>
          </div>

          <button
            type="button"
            aria-label={t("Закрыть")}
            disabled={saving}
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </header>

        <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
          <section>
            <h3 className="mb-4 text-sm font-semibold text-slate-900">
              {t("Отправитель жалобы")}
            </h3>

            <div className="rounded-xl border border-slate-200 p-4">
              <ComplaintUser
                complaint={complaint}
                large
              />
            </div>
          </section>

          <section>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-slate-900">
                {t("Информация о жалобе")}
              </h3>

              <ComplaintBadge
                status={complaint.status}
              />
            </div>

            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              <div className="px-4 py-3.5">
                <p className="text-xs text-slate-500">
                  {t("Причина")}
                </p>

                <p className="mt-1.5 text-sm font-medium text-slate-900">
                  {t(COMPLAINT_REASON_LABELS[
                    complaint.reason
                  ])}
                </p>
              </div>

              <div className="px-4 py-3.5">
                <p className="text-xs text-slate-500">
                  {t("Дополнительное описание")}
                </p>

                <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">
                  {complaint.details?.trim() ||
                    t("Описание не указано")}
                </p>
              </div>

              <div className="px-4 py-3.5">
                <p className="text-xs text-slate-500">
                  {t("Дата поступления")}
                </p>

                <p className="mt-1.5 text-sm text-slate-800">
                  {formatDate(
                    complaint.created_at
                  )}
                </p>
              </div>

              {complaint.reviewed_at && (
                <div className="px-4 py-3.5">
                  <p className="text-xs text-slate-500">
                    {t("Дата рассмотрения")}
                  </p>

                  <p className="mt-1.5 text-sm text-slate-800">
                    {formatDate(
                      complaint.reviewed_at
                    )}
                  </p>
                </div>
              )}
            </div>
          </section>

          <section>
            <h3 className="mb-4 text-sm font-semibold text-slate-900">
              {t("Исходное обращение")}
            </h3>

            {report ? (
              <div className="overflow-hidden rounded-xl border border-slate-200">
                {photoLoading ? (
                  <div className="flex h-56 items-center justify-center bg-slate-50">
                    <LoaderCircle
                      size={22}
                      className="animate-spin text-slate-400"
                    />
                  </div>
                ) : photoUrl && !photoError ? (
                  <a
                    href={photoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block bg-slate-50"
                  >
                    <img
                      src={photoUrl}
                      alt={t("Фотография обращения")}
                      onError={() =>
                        setPhotoError(true)
                      }
                      className="max-h-80 w-full object-contain"
                    />
                  </a>
                ) : (
                  <div className="flex h-36 flex-col items-center justify-center gap-2 bg-slate-50 text-slate-400">
                    <ImageOff size={24} />

                    <span className="text-xs">
                      {photoError
                        ? t("Фотография недоступна")
                        : t("Без фотографии")}
                    </span>
                  </div>
                )}

                <div className="space-y-4 p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">
                      {t(CATEGORY_LABELS[
                        report.category
                      ] || report.category)}
                    </span>

                    <span className="text-xs text-slate-500">
                      {t(STATUS_LABELS[
                        report.status
                      ])}
                    </span>
                  </div>

                  <h4 className="text-lg font-semibold text-slate-900">
                    {report.title}
                  </h4>

                  <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
                    {report.description}
                  </p>

                  <div className="flex items-start gap-2 text-sm text-slate-500">
                    <MapPin
                      size={16}
                      className="mt-0.5 shrink-0"
                    />

                    {report.address}
                  </div>

                  {!report.user_id && (
                    <p className="rounded-lg bg-slate-50 px-3 py-2.5 text-xs text-slate-500">
                      {report.author_deletion_type ===
                      'admin'
                        ? t("Аккаунт автора удалён администрацией")
                        : t("Аккаунт автора удалён")}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 p-5 text-sm text-slate-500">
                {t("Исходное обращение недоступно.")}
              </div>
            )}
          </section>

          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <AlertCircle
              size={17}
              className="mt-0.5 shrink-0 text-slate-500"
            />

            <p className="text-xs leading-relaxed text-slate-600">
              {t("Решение по жалобе не изменяет статус обращения и не удаляет его. Управление обращениями выполняется отдельно.")}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {t(error)}
            </div>
          )}
        </div>

        <footer className="border-t border-slate-200 bg-white px-6 py-5">
          {isClosed ? (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Check size={17} />
              {t("Рассмотрение завершено")}
            </div>
          ) : confirmation ? (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {confirmation === 'accepted'
                    ? t("Принять жалобу?")
                    : t("Отклонить жалобу?")}
                </p>

                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  {t("После подтверждения рассмотрение будет завершено.")}
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    setConfirmation(null)
                  }
                  className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  {t("Отмена")}
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    handleReview(confirmation)
                  }
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
                >
                  {saving && (
                    <LoaderCircle
                      size={16}
                      className="animate-spin"
                    />
                  )}

                  {t("Подтвердить")}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {complaint.status === 'new' && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    handleReview('in_review')
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  {saving ? (
                    <LoaderCircle
                      size={16}
                      className="animate-spin"
                    />
                  ) : (
                    <Clock size={16} />
                  )}

                  {t("Взять на рассмотрение")}
                </button>
              )}

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    setConfirmation('rejected')
                  }
                  className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  <X size={16} />
                  {t("Отклонить")}
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    setConfirmation('accepted')
                  }
                  className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary-dark disabled:opacity-50"
                >
                  <Check size={16} />
                  {t("Принять")}
                </button>
              </div>
            </div>
          )}
        </footer>
      </aside>
    </div>
  );
}

export default function Complaints() {
  const { language } = useSettings();
  const t = (value: string) => translate(value, language);
  const { formatDate, formatNumber } = useTranslation();
  const [complaints, setComplaints] =
    useState<AdminComplaint[]>([]);

  const [stats, setStats] =
    useState<ComplaintStats | null>(null);

  const [total, setTotal] = useState(0);

  const [page, setPage] = useState(0);

  const [search, setSearch] = useState('');

  const [debouncedSearch, setDebouncedSearch] =
    useState('');

  const [status, setStatus] = useState('all');

  const [reason, setReason] = useState('all');

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState('');

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [selected, setSelected] =
    useState<AdminComplaint | null>(null);

  const [notice, setNotice] =
    useState('');

  const [liveConnected, setLiveConnected] =
    useState(false);

  const lastQueryRef = useRef('');

  const totalPages = Math.max(
    1,
    Math.ceil(total / PAGE_SIZE)
  );

  const searchPending =
    search !== debouncedSearch;

  useEffect(() => {
    if (search === debouncedSearch) {
      return;
    }

    const timer = window.setTimeout(() => {
      setPage(0);
      setDebouncedSearch(search);
    }, 300);

    return () => {
      window.clearTimeout(timer);
    };
  }, [search, debouncedSearch]);

  useEffect(() => {
    let active = true;

    const queryKey = JSON.stringify([
      page,
      debouncedSearch,
      status,
      reason,
    ]);

    const isNewQuery =
      lastQueryRef.current !== queryKey;

    lastQueryRef.current = queryKey;

    async function load() {
      if (isNewQuery) {
        setLoading(true);
        setError('');
      } else {
        setRefreshing(true);
      }

      try {
        const result = await getComplaints(
          page,
          PAGE_SIZE,
          debouncedSearch,
          status,
          reason
        );

        if (!active) {
          return;
        }

        const lastPage = Math.max(
          0,
          Math.ceil(
            result.total / PAGE_SIZE
          ) - 1
        );

        if (page > lastPage) {
          setPage(lastPage);
          return;
        }

        setComplaints(result.complaints);
        setTotal(result.total);
        setError('');

        setSelected((current) => {
          if (!current) {
            return null;
          }

          const updated = result.complaints.find(
            (item) => item.id === current.id
          );

          return updated ?? current;
        });
      } catch (err) {
        if (!active) {
          return;
        }

        if (isNewQuery) {
          setError(getErrorMessage(err));
          setComplaints([]);
          setTotal(0);
        }
      } finally {
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [
    page,
    debouncedSearch,
    status,
    reason,
    refreshKey,
  ]);

  useEffect(() => {
    let active = true;

    getComplaintStats()
      .then((result) => {
        if (active) {
          setStats(result);
        }
      })
      .catch(() => {
        if (active) {
          setStats((current) => current);
        }
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  useEffect(() => {
    let active = true;
    let timer: number | undefined;

    function scheduleRefresh() {
      if (!active) {
        return;
      }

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
      .channel('admin-complaints-list-live')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'report_complaints',
        },
        scheduleRefresh
      )
      .subscribe((state) => {
        if (!active) {
          return;
        }

        setLiveConnected(
          state === 'SUBSCRIBED'
        );

        if (state === 'SUBSCRIBED') {
          scheduleRefresh();
        }
      });

    const interval = window.setInterval(() => {
      if (
        document.visibilityState === 'visible'
      ) {
        scheduleRefresh();
      }
    }, 60000);

    function handleVisibility() {
      if (
        document.visibilityState === 'visible'
      ) {
        scheduleRefresh();
      }
    }

    document.addEventListener(
      'visibilitychange',
      handleVisibility
    );

    window.addEventListener(
      'online',
      scheduleRefresh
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

      window.removeEventListener(
        'online',
        scheduleRefresh
      );

      void supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (!notice) {
      return;
    }

    const timer = window.setTimeout(() => {
      setNotice('');
    }, 4000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [notice]);

  function changeStatus(value: string) {
    setPage(0);
    setStatus(value);
  }

  function resetFilters() {
    setPage(0);
    setSearch('');
    setDebouncedSearch('');
    setStatus('all');
    setReason('all');
  }

  function refresh() {
    lastQueryRef.current = '';
    setRefreshKey((value) => value + 1);
  }

  function handleUpdated() {
    setSelected(null);
    setNotice('Решение по жалобе сохранено');
    refresh();
  }

  const hasFilters =
    search.trim() !== '' ||
    status !== 'all' ||
    reason !== 'all';

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-semibold text-text-dark">
              {t("Жалобы на обращения")}
            </h2>

            {liveConnected && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {t("Онлайн")}
              </span>
            )}
          </div>

          <p className="mt-1 text-sm text-text-gray">
            {t("Модерация обращений пользователей")}
          </p>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={loading || refreshing}
          className="btn inline-flex items-center gap-2"
        >
          <RefreshCw
            size={16}
            className={
              loading || refreshing
                ? 'animate-spin'
                : ''
            }
          />

          {t("Обновить")}
        </button>
      </header>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {STAT_ITEMS.map((item) => {
          const Icon = item.icon;

          const active = status === item.key;

          return (
            <button
              type="button"
              key={item.key}
              aria-pressed={active}
              onClick={() =>
                changeStatus(
                  active ? 'all' : item.key
                )
              }
              className={`panel p-5 text-left transition hover:border-primary ${
                active
                  ? 'ring-1 ring-primary'
                  : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-text-gray">
                  {t(item.label)}
                </span>

                <span
                  className={`rounded-lg p-2 ${STATUS_STYLES[item.key]}`}
                >
                  <Icon size={18} />
                </span>
              </div>

              <p className="mt-3 text-3xl font-semibold text-text-dark tabular-nums">
                {stats
                  ? formatNumber(
                      stats[item.key]
                    )
                  : '—'}
              </p>
            </button>
          );
        })}
      </div>

      <section className="panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
          <div>
            <h3 className="text-base font-semibold text-text-dark">
              {t("Список жалоб")}
            </h3>

            <p className="mt-1 text-xs text-text-gray">
              {loading || searchPending
                ? t("Загрузка данных")
                : error
                  ? t("Данные недоступны")
                  : `${t("Найдено:")} ${formatNumber(total)}`}
            </p>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-primary hover:underline"
            >
              {t("Сбросить фильтры")}
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 border-b border-border p-4">
          <div className="relative min-w-48 flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-gray"
            />

            <input
              type="search"
              aria-label={t("Поиск жалоб")}
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder={t("Название или адрес обращения")}
              className="field w-full pl-10"
            />
          </div>

          <select
            aria-label={t("Статус жалобы")}
            value={status}
            onChange={(event) =>
              changeStatus(event.target.value)
            }
            className="field max-w-full"
          >
            <option value="all">
              {t("Все статусы")}
            </option>

            {Object.entries(
              COMPLAINT_STATUS_LABELS
            ).map(([key, label]) => (
              <option key={key} value={key}>
                {t(label)}
              </option>
            ))}
          </select>

          <select
            aria-label={t("Причина жалобы")}
            value={reason}
            onChange={(event) => {
              setPage(0);
              setReason(event.target.value);
            }}
            className="field max-w-full"
          >
            <option value="all">
              {t("Все причины")}
            </option>

            {Object.entries(
              COMPLAINT_REASON_LABELS
            ).map(([key, label]) => (
              <option key={key} value={key}>
                {t(label)}
              </option>
            ))}
          </select>
        </div>

        {error ? (
          <div className="flex min-h-72 flex-col items-center justify-center gap-3 px-6 text-center">
            <AlertCircle
              size={28}
              strokeWidth={1.5}
              className="text-slate-400"
            />

            <h3 className="text-sm font-semibold text-slate-900">
              {t("Не удалось загрузить жалобы")}
            </h3>

            <p className="text-sm text-slate-500">
              {t(error)}
            </p>

            <button
              type="button"
              onClick={refresh}
              className="btn"
            >
              {t("Повторить")}
            </button>
          </div>
        ) : loading || searchPending ? (
          <div className="flex min-h-72 items-center justify-center gap-3 text-sm text-slate-500">
            <LoaderCircle
              size={20}
              className="animate-spin"
            />

            {t("Загрузка жалоб...")}
          </div>
        ) : complaints.length === 0 ? (
          <div className="flex min-h-80 flex-col items-center justify-center px-6 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
              <Flag
                size={25}
                strokeWidth={1.5}
                className="text-slate-400"
              />
            </div>

            <h3 className="text-base font-semibold text-slate-900">
              {hasFilters
                ? t("Ничего не найдено")
                : t("Жалоб пока нет")}
            </h3>

            <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-500">
              {hasFilters
                ? t("Попробуйте изменить параметры поиска.")
                : t("Новые жалобы пользователей будут появляться здесь.")}
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 text-sm font-medium text-primary hover:underline"
              >
                {t("Сбросить фильтры")}
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-240 text-left">
              <thead className="border-b border-border bg-bg">
                <tr>
                  <th className="table-heading text-left">
                    {t("Пользователь")}
                  </th>

                  <th className="table-heading text-left">
                    {t("Обращение")}
                  </th>

                  <th className="table-heading text-left">
                    {t("Причина")}
                  </th>

                  <th className="table-heading text-left">
                    {t("Дата")}
                  </th>

                  <th className="table-heading text-left">
                    {t("Статус")}
                  </th>

                  <th className="table-heading w-16">
                    <span className="sr-only">
                      {t("Действия")}
                    </span>
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {complaints.map((complaint) => (
                  <tr
                    key={complaint.id}
                    className="transition hover:bg-bg/50"
                  >
                    <td className="table-cell">
                      <ComplaintUser
                        complaint={complaint}
                      />
                    </td>

                    <td className="table-cell">
                      <button
                        type="button"
                        onClick={() =>
                          setSelected(complaint)
                        }
                        className="max-w-64 text-left"
                      >
                        <p className="truncate text-sm font-medium text-text-dark hover:text-primary">
                          {complaint.report?.title ||
                            t("Обращение недоступно")}
                        </p>

                        <p className="mt-1 truncate text-xs text-text-gray">
                          {complaint.report?.address ||
                            complaint.report_id}
                        </p>
                      </button>
                    </td>

                    <td className="table-cell">
                      <p className="text-sm text-text-dark">
                        {t(COMPLAINT_REASON_LABELS[
                          complaint.reason
                        ])}
                      </p>

                      {complaint.details && (
                        <p className="mt-1 max-w-48 truncate text-xs text-text-gray">
                          {complaint.details}
                        </p>
                      )}
                    </td>

                    <td className="table-cell whitespace-nowrap text-xs text-text-gray">
                      {formatDate(
                        complaint.created_at
                      )}
                    </td>

                    <td className="table-cell">
                      <ComplaintBadge
                        status={complaint.status}
                      />
                    </td>

                    <td className="table-cell">
                      <button
                        type="button"
                        aria-label={t("Открыть жалобу")}
                        onClick={() =>
                          setSelected(complaint)
                        }
                        className="btn inline-flex items-center gap-2"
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

        {!error && total > 0 && (
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-4">
            <p className="text-sm text-text-gray">
              {formatNumber(
                page * PAGE_SIZE + 1
              )}
              –
              {formatNumber(
                Math.min(
                  (page + 1) * PAGE_SIZE,
                  total
                )
              )}{' '}
              {t("из")} {formatNumber(total)}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={t("Предыдущая страница")}
                disabled={
                  page === 0 ||
                  loading ||
                  searchPending
                }
                onClick={() =>
                  setPage((value) => value - 1)
                }
                className="btn"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="px-2 text-sm text-text-gray tabular-nums">
                {page + 1} / {totalPages}
              </span>

              <button
                type="button"
                aria-label={t("Следующая страница")}
                disabled={
                  page + 1 >= totalPages ||
                  loading ||
                  searchPending
                }
                onClick={() =>
                  setPage((value) => value + 1)
                }
                className="btn"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </footer>
        )}
      </section>

      {notice && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-40 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-800 shadow-lg"
        >
          <Check
            size={18}
            className="text-emerald-600"
          />

          {t(notice)}

          <button
            type="button"
            aria-label={t("Закрыть уведомление")}
            onClick={() => setNotice('')}
            className="ml-2 text-slate-400 hover:text-slate-700"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {selected && (
        <ComplaintDrawer
          key={selected.id}
          complaint={selected}
          onClose={() => setSelected(null)}
          onUpdated={handleUpdated}
        />
      )}
    </div>
  );
}
