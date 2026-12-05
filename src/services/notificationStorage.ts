import { localizeCategoryTitle } from '@/constants/categories';
import { supabase } from '@/services/supabase';
import { sendSystemNotification } from './pushNotifications';
import type { SavedReport } from './reportStorage';

const PAGE_SIZE = 100;
const DESCRIPTION_LIMIT = 80;

const NOTIFICATION_COLUMNS =
  'id,user_id,report_id,report_title,event,read,created_at,deletion_reason,deletion_details,report_description';

export type NotificationLanguage = 'ru' | 'kk' | 'en';

export type NotificationType =
  | 'success'
  | 'info'
  | 'warning'
  | 'error';

export type NotificationEvent =
  | 'created'
  | 'deleted'
  | 'admin_deleted'
  | 'resolved'
  | 'progress'
  | 'rejected'
  | 'status_changed'
  | 'supported'
  | 'commented'
  | 'support_reply'
  | 'complaint_in_review'
  | 'complaint_accepted'
  | 'complaint_rejected';

export type SavedNotification = {
  id: string;
  title: string;
  type: NotificationType;
  createdAt: string;
  read: boolean;
  reportId?: string;
  event?: NotificationEvent;
  reportTitle?: string;
  reportDescription?: string;
  deletionReason?: string;
  deletionDetails?: string;
};

type NotificationRow = {
  id: string;
  user_id: string;
  report_id: string | null;
  report_title: string;
  report_description?: string | null;
  event: NotificationEvent;
  read: boolean;
  created_at: string;
  deletion_reason?: string | null;
  deletion_details?: string | null;
};

const VALID_EVENTS: NotificationEvent[] = [
  'created',
  'deleted',
  'admin_deleted',
  'resolved',
  'progress',
  'rejected',
  'status_changed',
  'supported',
  'commented',
  'support_reply',
  'complaint_in_review',
  'complaint_accepted',
  'complaint_rejected',
];

export function isComplaintNotification(event?: NotificationEvent): boolean {
  return event === 'complaint_in_review' || event === 'complaint_accepted' || event === 'complaint_rejected';
}

const notificationTranslations = {
  ru: {
    defaultTitle: 'Городская проблема',

    created: (title: string) =>
      `Ваше обращение «${title}» успешно создано.`,

    deleted: (title: string) =>
      `Ваше обращение «${title}» успешно удалено.`,

    admin_deleted: (title: string) =>
      `Ваше обращение «${title}» удалено администрацией.`,

    resolved: (title: string) =>
      `Проблема по обращению «${title}» решена!`,

    progress: (title: string) =>
      `Ваше обращение «${title}» принято в работу.`,

    rejected: (title: string) =>
      `Ваше обращение «${title}» отклонено.`,

    status_changed: (title: string) =>
      `Статус обращения «${title}» изменён.`,

    supported: (title: string) =>
      `Жители поддержали ваше обращение «${title}».`,

    commented: (title: string) =>
      `К вашему обращению «${title}» оставили новый комментарий.`,

    support_reply: (title: string) =>
      `Служба поддержки ответила на ваше обращение «${title}».`,

    complaint_in_review: (title: string) =>
      `Ваша жалоба на обращение «${title}» взята на рассмотрение.`,

    complaint_accepted: (title: string) =>
      `Ваша жалоба на обращение «${title}» принята.`,

    complaint_rejected: (title: string) =>
      `Ваша жалоба на обращение «${title}» отклонена.`,
  },

  kk: {
    defaultTitle: 'Қалалық мәселе',

    created: (title: string) =>
      `«${title}» өтінішіңіз сәтті жасалды.`,

    deleted: (title: string) =>
      `«${title}» өтінішіңіз сәтті жойылды.`,

    admin_deleted: (title: string) =>
      `«${title}» өтінішіңізді әкімшілік жойды.`,

    resolved: (title: string) =>
      `«${title}» өтінішіңіз бойынша мәселе шешілді!`,

    progress: (title: string) =>
      `«${title}» өтінішіңіз жұмысқа қабылданды.`,

    rejected: (title: string) =>
      `«${title}» өтінішіңіз қабылданбады.`,

    status_changed: (title: string) =>
      `«${title}» өтінішіңіздің мәртебесі өзгертілді.`,

    supported: (title: string) =>
      `Тұрғындар «${title}» өтінішіңізді қолдады.`,

    commented: (title: string) =>
      `«${title}» өтінішіңізге жаңа пікір қалдырылды.`,

    support_reply: (title: string) =>
      `Қолдау қызметі «${title}» өтінішіңізге жауап берді.`,

    complaint_in_review: (title: string) =>
      `«${title}» өтінішіне қатысты шағымыңыз қарауға алынды.`,

    complaint_accepted: (title: string) =>
      `«${title}» өтінішіне қатысты шағымыңыз қабылданды.`,

    complaint_rejected: (title: string) =>
      `«${title}» өтінішіне қатысты шағымыңыз қабылданбады.`,
  },

  en: {
    defaultTitle: 'City issue',

    created: (title: string) =>
      `Your report “${title}” has been successfully created.`,

    deleted: (title: string) =>
      `Your report “${title}” has been successfully deleted.`,

    admin_deleted: (title: string) =>
      `Your report “${title}” was deleted by the administration.`,

    resolved: (title: string) =>
      `The issue reported in “${title}” has been resolved!`,

    progress: (title: string) =>
      `Your report “${title}” is now in progress.`,

    rejected: (title: string) =>
      `Your report “${title}” has been rejected.`,

    status_changed: (title: string) =>
      `The status of your report “${title}” has changed.`,

    supported: (title: string) =>
      `Residents have supported your report “${title}”.`,

    commented: (title: string) =>
      `A new comment has been added to your report “${title}”.`,

    support_reply: (title: string) =>
      `The support team has replied to your request “${title}”.`,

    complaint_in_review: (title: string) =>
      `Your complaint about “${title}” is under review.`,

    complaint_accepted: (title: string) =>
      `Your complaint about “${title}” has been accepted.`,

    complaint_rejected: (title: string) =>
      `Your complaint about “${title}” has been rejected.`,
  },
};

const deletionReasons: Record<
  NotificationLanguage,
  Record<string, string>
> = {
  ru: {
    spam: 'Спам',
    false_information: 'Ложная информация',
    offensive: 'Оскорбительное содержание',
    inappropriate_photo: 'Недопустимая фотография',
    duplicate: 'Дубликат обращения',
    privacy: 'Нарушение конфиденциальности',
    other: 'Другая причина',
  },

  kk: {
    spam: 'Спам',
    false_information: 'Жалған ақпарат',
    offensive: 'Қорлайтын мазмұн',
    inappropriate_photo: 'Жарамсыз фотосурет',
    duplicate: 'Қайталанған өтініш',
    privacy: 'Құпиялылықты бұзу',
    other: 'Басқа себеп',
  },

  en: {
    spam: 'Spam',
    false_information: 'False information',
    offensive: 'Offensive content',
    inappropriate_photo: 'Inappropriate photo',
    duplicate: 'Duplicate report',
    privacy: 'Privacy violation',
    other: 'Other reason',
  },
};

function normalizeDescription(
  value?: string | null
): string {
  if (typeof value !== 'string') {
    return '';
  }

  return value
    .replace(/\s+/g, ' ')
    .trim();
}

function shortenDescription(
  value?: string | null
): string {
  const description =
    normalizeDescription(value);

  if (!description) {
    return '';
  }

  const characters =
    Array.from(description);

  if (
    characters.length <=
    DESCRIPTION_LIMIT
  ) {
    return description;
  }

  const shortened = characters
    .slice(0, DESCRIPTION_LIMIT)
    .join('')
    .trimEnd();

  const lastSpace =
    shortened.lastIndexOf(' ');

  const result =
    lastSpace >= DESCRIPTION_LIMIT * 0.75
      ? shortened.slice(0, lastSpace)
      : shortened;

  return `${result}…`;
}

function createNotificationTitle(
  event: NotificationEvent,
  reportTitle: string,
  language: NotificationLanguage,
  reason?: string,
  details?: string,
  reportDescription?: string
): string {
  const t =
    notificationTranslations[language];

  if (event === 'support_reply') {
    const fallback = {
      ru: 'Поддержка',
      kk: 'Қолдау қызметі',
      en: 'Support',
    }[language];

    return t.support_reply(
      reportTitle.trim() || fallback
    );
  }

  const categoryTitle =
    reportTitle.trim()
      ? localizeCategoryTitle(
          reportTitle,
          language
        )
      : t.defaultTitle;

  const description =
    shortenDescription(
      reportDescription
    );

  const title =
    description &&
    description.toLowerCase() !==
      categoryTitle.toLowerCase()
      ? `${categoryTitle} — ${description}`
      : categoryTitle;

  const message =
    t[event](title);

  if (event !== 'admin_deleted') {
    return message;
  }

  const label = {
    ru: 'Причина',
    kk: 'Себебі',
    en: 'Reason',
  }[language];

  const reasonText =
    deletionReasons[language][reason ?? ''] ??
    deletionReasons[language].other;

  return `${message} ${label}: ${reasonText}.${
    details?.trim()
      ? ` ${details.trim()}`
      : ''
  }`;
}

export function getLocalizedNotificationTitle(
  notification: SavedNotification,
  language: NotificationLanguage
): string {
  if (!notification.event) {
    return notification.title;
  }

  return createNotificationTitle(
    notification.event,
    notification.reportTitle ?? '',
    language,
    notification.deletionReason,
    notification.deletionDetails,
    notification.reportDescription
  );
}

function getNotificationType(
  event: NotificationEvent
): NotificationType {
  switch (event) {
    case 'created':
    case 'resolved':
    case 'complaint_accepted':
      return 'success';

    case 'progress':
      return 'warning';

    case 'admin_deleted':
    case 'rejected':
    case 'complaint_rejected':
      return 'error';

    case 'complaint_in_review':
    case 'support_reply':
    case 'deleted':
    case 'supported':
    case 'commented':
    case 'status_changed':
    default:
      return 'info';
  }
}

function mapNotification(
  row: NotificationRow
): SavedNotification {
  const reportDescription =
    normalizeDescription(
      row.report_description
    ) || undefined;

  return {
    id: row.id,

    title: createNotificationTitle(
      row.event,
      row.report_title ?? '',
      'ru',
      row.deletion_reason ?? undefined,
      row.deletion_details ?? undefined,
      reportDescription
    ),

    type: getNotificationType(
      row.event
    ),

    createdAt: row.created_at,

    read: row.read,

    reportId:
      row.report_id ?? undefined,

    event: row.event,

    reportTitle:
      row.report_title ?? '',

    reportDescription,

    deletionReason:
      row.deletion_reason ?? undefined,

    deletionDetails:
      row.deletion_details ?? undefined,
  };
}

async function getCurrentUserId():
  Promise<string> {
  const { data, error } =
    await supabase.auth.getUser();

  if (error) {
    throw error;
  }

  if (!data.user) {
    throw new Error(
      'NOT_AUTHENTICATED'
    );
  }

  return data.user.id;
}

async function ensureCurrentUser(
  expectedUserId: string
): Promise<void> {
  const currentUserId =
    await getCurrentUserId();

  if (
    currentUserId !== expectedUserId
  ) {
    throw new Error(
      'ACCOUNT_CHANGED'
    );
  }
}

function validateNotificationId(
  id: string
): void {
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidPattern.test(id)) {
    throw new Error(
      'INVALID_NOTIFICATION_ID'
    );
  }
}

async function fetchNotifications(
  userId: string
): Promise<SavedNotification[]> {
  const rows: NotificationRow[] = [];

  let offset = 0;

  while (true) {
    const { data, error } =
      await supabase
        .from('notifications')
        .select(NOTIFICATION_COLUMNS)
        .eq('user_id', userId)
        .order('created_at', {
          ascending: false,
        })
        .order('id', {
          ascending: false,
        })
        .range(
          offset,
          offset + PAGE_SIZE - 1
        );

    if (error) {
      throw error;
    }

    const page =
      (data ?? []) as NotificationRow[];

    rows.push(...page);

    if (page.length < PAGE_SIZE) {
      break;
    }

    offset += PAGE_SIZE;
  }

  await ensureCurrentUser(userId);

  const uniqueNotifications =
    new Map<string, SavedNotification>();

  for (const row of rows) {
    if (
      !VALID_EVENTS.includes(row.event)
    ) {
      continue;
    }

    uniqueNotifications.set(
      row.id,
      mapNotification(row)
    );
  }

  return Array.from(
    uniqueNotifications.values()
  ).sort((a, b) => {
    const difference =
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime();

    if (difference !== 0) {
      return difference;
    }

    return b.id.localeCompare(a.id);
  });
}

let queue: Promise<unknown> =
  Promise.resolve();

function runExclusive<T>(
  operation: () => Promise<T>
): Promise<T> {
  const result =
    queue.then(operation);

  queue = result.then(
    () => undefined,
    () => undefined
  );

  return result;
}

export async function getSavedNotifications():
  Promise<SavedNotification[]> {
  const userId =
    await getCurrentUserId();

  return runExclusive(async () => {
    await ensureCurrentUser(userId);

    return fetchNotifications(userId);
  });
}

export async function syncNotifications():
  Promise<SavedNotification[]> {
  return getSavedNotifications();
}

export async function addReportDeletedNotification(
  _report: SavedReport
): Promise<SavedNotification[]> {
  return getSavedNotifications();
}

export async function markNotificationAsRead(
  id: string
): Promise<SavedNotification[]> {
  validateNotificationId(id);

  const userId =
    await getCurrentUserId();

  return runExclusive(async () => {
    await ensureCurrentUser(userId);

    const { error } =
      await supabase
        .from('notifications')
        .update({
          read: true,
        })
        .eq('id', id)
        .eq('user_id', userId);

    if (error) {
      throw error;
    }

    return fetchNotifications(userId);
  });
}

export async function markAllNotificationsAsRead():
  Promise<SavedNotification[]> {
  const userId =
    await getCurrentUserId();

  return runExclusive(async () => {
    await ensureCurrentUser(userId);

    const { error } =
      await supabase
        .from('notifications')
        .update({
          read: true,
        })
        .eq('user_id', userId)
        .eq('read', false);

    if (error) {
      throw error;
    }

    return fetchNotifications(userId);
  });
}

export async function deleteNotification(
  id: string
): Promise<SavedNotification[]> {
  validateNotificationId(id);

  const userId =
    await getCurrentUserId();

  return runExclusive(async () => {
    await ensureCurrentUser(userId);

    const { error } =
      await supabase
        .from('notifications')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

    if (error) {
      throw error;
    }

    return fetchNotifications(userId);
  });
}

export async function clearNotifications():
  Promise<SavedNotification[]> {
  const userId =
    await getCurrentUserId();

  return runExclusive(async () => {
    await ensureCurrentUser(userId);

    const { error } =
      await supabase
        .from('notifications')
        .delete()
        .eq('user_id', userId);

    if (error) {
      throw error;
    }

    return fetchNotifications(userId);
  });
}

export async function getUnreadNotificationsCount():
  Promise<number> {
  const userId =
    await getCurrentUserId();

  const { count, error } =
    await supabase
      .from('notifications')
      .select('id', {
        count: 'exact',
        head: true,
      })
      .eq('user_id', userId)
      .eq('read', false);

  if (error) {
    throw error;
  }

  await ensureCurrentUser(userId);

  return count ?? 0;
}

export async function showRealtimeNotification(
  payload: unknown,
  expectedUserId: string,
  language: NotificationLanguage,
  enabled: boolean = true,
  isActive: () => boolean = () => true
): Promise<void> {
  try {
    if (
      !enabled ||
      !isActive() ||
      !payload ||
      typeof payload !== 'object'
    ) {
      return;
    }

    const row =
      payload as NotificationRow;

    if (
      row.user_id !== expectedUserId ||
      typeof row.id !== 'string' ||
      typeof row.report_title !== 'string' ||
      typeof row.created_at !== 'string' ||
      row.read !== false
    ) {
      return;
    }

    if (
      row.report_id !== null &&
      typeof row.report_id !== 'string'
    ) {
      return;
    }

    if (
      !VALID_EVENTS.includes(row.event)
    ) {
      return;
    }

    validateNotificationId(row.id);

    await ensureCurrentUser(
      expectedUserId
    );

    if (!isActive()) {
      return;
    }

    const notification =
      mapNotification(row);

    const title =
      getLocalizedNotificationTitle(
        notification,
        language
      );

    await sendSystemNotification(
      title,
      notification.reportId,
      notification.id
    );
  } catch (error) {
    console.warn(
      'Ошибка отображения системного уведомления:',
      error
    );
  }
}