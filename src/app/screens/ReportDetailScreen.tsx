import Card from '@/components/Card';
import ReportAuthor from '@/components/ReportAuthor';
import ReportComplaintModal from '@/components/ReportComplaintModal';
import { localizeCategoryTitle } from '@/constants/categories';
import { useQalaAlert } from '@/context/AlertContext';
import { useAuth } from '@/context/AuthContext';
import {
  addReportComment,
  buildCommentThreads,
  deleteReportComment,
  getReportComments,
  MAX_COMMENT_LENGTH,
  toggleCommentReaction,
  type ReportComment,
  type ReportCommentThread,
} from '@/services/reportCommentStorage';
import {
  deleteSavedReport,
  getSavedReportById,
  type SavedReport,
} from '@/services/reportStorage';
import {
  getReportSupportState,
  setReportSupport,
  type ReportSupportState,
} from '@/services/reportSupportStorage';
import { supabase } from '@/services/supabase';
import {
  borderRadius,
  fontSize,
  spacing,
  useSettings,
  type ThemeColors,
} from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from 'expo-router';
import type { ComponentRef } from 'react';
import {
  useCallback,
  useMemo,
  useRef,
  useState
} from 'react';
import {
  ActivityIndicator,
  AppState,
  Image,
  Keyboard,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const REFRESH_INTERVAL = 60000;
const REALTIME_DEBOUNCE = 500;

const translations = {
  ru: {
    loading: 'Загрузка обращения...',
    reply: 'Ответить',
    showReplies: 'Показать ответы',
    hideReplies: 'Свернуть ответы',
    replyingTo: 'Ответ для',
    reactionError: 'Не удалось обновить реакцию.',
    like: 'Лайк',
    dislike: 'Дизлайк',
    cancelReply: 'Отменить ответ',
    notFound: 'Обращение не найдено',
    notFoundText: 'Возможно, оно было удалено или недоступно.',
    goBack: 'Вернуться назад',
    description: 'Описание',
    noDescription: 'Описание отсутствует.',
    history: 'История решения',
    adminResponse: 'Ответ администрации',
    before: 'До',
    after: 'После',
    noPhoto: 'Фотография не добавлена',
    photoUnavailable: 'Фотография недоступна',
    noResultPhoto: 'Фотография результата пока не добавлена',
    waitingPhoto: 'Здесь будет опубликована фотография решённой проблемы',
    registered: 'Обращение зарегистрировано',
    inProgress: 'Обращение находится в работе',
    markedResolved: 'Обращение отмечено как решённое',
    pending: 'Ожидает обработки',
    rejected: 'Обращение отклонено',
    unknown: 'Статус неизвестен',
    statusNew: 'На рассмотрении',
    statusProgress: 'В работе',
    statusResolved: 'Решено',
    statusRejected: 'Отклонено',
    statusUnknown: 'Неизвестно',
    statusUpdated: 'Текущий статус',
    lastUpdated: 'Последнее обновление',
    share: 'Поделиться',
    ownReport: 'Ваше обращение',
    loadError: 'Не удалось загрузить обращение',
    loadErrorText: 'Проверьте подключение к интернету и попробуйте снова.',
    retry: 'Повторить',
    error: 'Ошибка',
    shareError: 'Не удалось поделиться обращением.',
    delete: 'Удалить обращение',
    deleteTitle: 'Удалить обращение?',
    deleteMessage: 'Обращение, его комментарии и голоса поддержки будут удалены. Это действие нельзя отменить.',
    deleteError: 'Не удалось удалить обращение.',
    deleting: 'Удаление...',
    cancel: 'Отмена',
    confirmDelete: 'Удалить',
    support: 'Поддержать',
    supported: 'Поддержано',
    supporters: 'Поддержали',
    supportClosed: 'Обсуждение завершено. Новые взаимодействия недоступны.',
    authorInteractionClosed: 'Взаимодействие недоступно, поскольку аккаунт автора удалён.',
    supportError: 'Не удалось обновить поддержку.',
    supportLoadError: 'Не удалось загрузить голоса',
    comments: 'Комментарии жителей',
    commentsLoading: 'Загрузка комментариев...',
    commentsLoadError: 'Не удалось загрузить комментарии',
    noComments: 'Комментариев пока нет',
    firstComment: 'Поделитесь информацией об этой городской проблеме.',
    commentPlaceholder: 'Напишите комментарий...',
    send: 'Отправить',
    sending: 'Отправка...',
    commentError: 'Не удалось отправить комментарий. Проверьте список перед повторной отправкой.',
    deleteCommentTitle: 'Удалить комментарий?',
    deleteCommentMessage: 'Ваш комментарий будет удалён без возможности восстановления. Ответы сохранятся.',
    deleteCommentError: 'Не удалось удалить комментарий.',
    resident: 'Житель',
    deletedByUser: 'Аккаунт был удалён пользователем',
    deletedByAdmin: 'Аккаунт был удалён администрацией',
    you: 'Вы',
    commentHint: 'Не публикуйте личные данные, соблюдайте уважительный тон.',
    deleteComment: 'Удалить комментарий',
  },
  kk: {
    loading: 'Өтініш жүктелуде...',
    reply: 'Жауап беру',
    showReplies: 'Жауаптарды көрсету',
    hideReplies: 'Жауаптарды жасыру',
    replyingTo: 'Жауап алушы',
    reactionError: 'Реакцияны жаңарту мүмкін болмады.',
    like: 'Ұнайды',
    dislike: 'Ұнамайды',
    cancelReply: 'Жауаптан бас тарту',
    notFound: 'Өтініш табылмады',
    notFoundText: 'Өтініш жойылған немесе қолжетімсіз болуы мүмкін.',
    goBack: 'Артқа қайту',
    description: 'Сипаттама',
    noDescription: 'Сипаттама жоқ.',
    history: 'Шешілу тарихы',
    adminResponse: 'Әкімшіліктің жауабы',
    before: 'Дейін',
    after: 'Кейін',
    noPhoto: 'Фотосурет қосылмаған',
    photoUnavailable: 'Фотосурет қолжетімсіз',
    noResultPhoto: 'Нәтиженің фотосуреті әлі қосылмаған',
    waitingPhoto: 'Мұнда шешілген мәселенің фотосуреті жарияланады',
    registered: 'Өтініш тіркелді',
    inProgress: 'Өтініш орындалу барысында',
    markedResolved: 'Өтініш шешілді деп белгіленді',
    pending: 'Өңделуін күтуде',
    rejected: 'Өтініш қабылданбады',
    unknown: 'Мәртебесі белгісіз',
    statusNew: 'Қаралуда',
    statusProgress: 'Жұмыс барысында',
    statusResolved: 'Шешілді',
    statusRejected: 'Қабылданбады',
    statusUnknown: 'Белгісіз',
    statusUpdated: 'Ағымдағы мәртебе',
    lastUpdated: 'Соңғы жаңарту',
    share: 'Бөлісу',
    ownReport: 'Сіздің өтінішіңіз',
    loadError: 'Өтінішті жүктеу мүмкін болмады',
    loadErrorText: 'Интернет байланысын тексеріп, қайталап көріңіз.',
    retry: 'Қайталау',
    error: 'Қате',
    shareError: 'Өтінішпен бөлісу мүмкін болмады.',
    delete: 'Өтінішті жою',
    deleteTitle: 'Өтінішті жою керек пе?',
    deleteMessage: 'Өтініш, пікірлер және қолдау дауыстары жойылады. Бұл әрекетті қайтару мүмкін емес.',
    deleteError: 'Өтінішті жою мүмкін болмады.',
    deleting: 'Жойылуда...',
    cancel: 'Бас тарту',
    confirmDelete: 'Жою',
    support: 'Қолдау',
    supported: 'Қолдау көрсетілді',
    supporters: 'Қолдағандар',
    supportClosed: 'Талқылау аяқталды. Жаңа әрекеттер қолжетімсіз.',
    authorInteractionClosed: 'Автордың аккаунты жойылғандықтан, өзара әрекеттесу қолжетімсіз.',
    supportError: 'Қолдауды жаңарту мүмкін болмады.',
    supportLoadError: 'Дауыстарды жүктеу мүмкін болмады',
    comments: 'Тұрғындардың пікірлері',
    commentsLoading: 'Пікірлер жүктелуде...',
    commentsLoadError: 'Пікірлерді жүктеу мүмкін болмады',
    noComments: 'Әзірге пікірлер жоқ',
    firstComment: 'Осы қалалық мәселе туралы ақпаратпен бөлісіңіз.',
    commentPlaceholder: 'Пікір жазыңыз...',
    send: 'Жіберу',
    sending: 'Жіберілуде...',
    commentError: 'Пікірді жіберу мүмкін болмады. Қайталап жібермес бұрын тізімді тексеріңіз.',
    deleteCommentTitle: 'Пікірді жою керек пе?',
    deleteCommentMessage: 'Пікіріңіз біржола жойылады. Жауаптар сақталады.',
    deleteCommentError: 'Пікірді жою мүмкін болмады.',
    resident: 'Тұрғын',
    deletedByUser: 'Аккаунтты пайдаланушы жойды',
    deletedByAdmin: 'Аккаунтты әкімшілік жойды',
    you: 'Сіз',
    commentHint: 'Жеке деректерді жарияламаңыз, сыпайы болыңыз.',
    deleteComment: 'Пікірді жою',
  },
  en: {
    loading: 'Loading report...',
    reply: 'Reply',
    showReplies: 'Show replies',
    hideReplies: 'Hide replies',
    replyingTo: 'Replying to',
    reactionError: 'Unable to update reaction.',
    like: 'Like',
    dislike: 'Dislike',
    cancelReply: 'Cancel reply',
    notFound: 'Report not found',
    notFoundText: 'It may have been deleted or is unavailable.',
    goBack: 'Go back',
    description: 'Description',
    noDescription: 'No description available.',
    history: 'Resolution history',
    adminResponse: 'Administration response',
    before: 'Before',
    after: 'After',
    noPhoto: 'No photo added',
    photoUnavailable: 'Photo unavailable',
    noResultPhoto: 'A photo of the result has not been added yet',
    waitingPhoto: 'A photo of the resolved issue will appear here',
    registered: 'Report registered',
    inProgress: 'Report is in progress',
    markedResolved: 'Report marked as resolved',
    pending: 'Awaiting processing',
    rejected: 'Report rejected',
    unknown: 'Unknown status',
    statusNew: 'Under review',
    statusProgress: 'In progress',
    statusResolved: 'Resolved',
    statusRejected: 'Rejected',
    statusUnknown: 'Unknown',
    statusUpdated: 'Current status',
    lastUpdated: 'Last updated',
    share: 'Share',
    ownReport: 'Your report',
    loadError: 'Unable to load report',
    loadErrorText: 'Check your internet connection and try again.',
    retry: 'Retry',
    error: 'Error',
    shareError: 'Unable to share the report.',
    delete: 'Delete report',
    deleteTitle: 'Delete report?',
    deleteMessage: 'The report, its comments and support votes will be deleted. This action cannot be undone.',
    deleteError: 'Unable to delete the report.',
    deleting: 'Deleting...',
    cancel: 'Cancel',
    confirmDelete: 'Delete',
    support: 'Support',
    supported: 'Supported',
    supporters: 'Supporters',
    supportClosed: 'Discussion closed. New interactions are unavailable.',
    authorInteractionClosed: 'Interactions are unavailable because the author’s account has been deleted.',
    supportError: 'Unable to update support.',
    supportLoadError: 'Unable to load votes',
    comments: 'Residents’ comments',
    commentsLoading: 'Loading comments...',
    commentsLoadError: 'Unable to load comments',
    noComments: 'No comments yet',
    firstComment: 'Share information about this urban issue.',
    commentPlaceholder: 'Write a comment...',
    send: 'Send',
    sending: 'Sending...',
    commentError: 'Unable to send the comment. Check the list before sending again.',
    deleteCommentTitle: 'Delete comment?',
    deleteCommentMessage: 'Your comment will be permanently deleted. Replies will be retained.',
    deleteCommentError: 'Unable to delete the comment.',
    resident: 'Resident',
    deletedByUser: 'Account was deleted by the user',
    deletedByAdmin: 'Account was deleted by the administration',
    you: 'You',
    commentHint: 'Do not share personal information. Keep the discussion respectful.',
    deleteComment: 'Delete comment',
  },
};

type Language = keyof typeof translations;

const locales: Record<Language, string> = {
  ru: 'ru-RU',
  kk: 'kk-KZ',
  en: 'en-GB',
};

function formatReportDate(
  value: string,
  language: Language
): string {
  const match =
    /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(value);

  if (!match) {
    return value;
  }

  const date = new Date(
    Number(match[3]),
    Number(match[2]) - 1,
    Number(match[1])
  );

  const formatted = date.toLocaleDateString(
    locales[language],
    {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }
  );

  if (language === 'ru') {
    return (
      formatted.replace(/\s*г\.?$/, '').trim() +
      ' года'
    );
  }

  return formatted;
}

function formatUpdatedDate(
  value: string,
  language: Language
): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return date.toLocaleDateString(
    locales[language],
    {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Almaty',
    }
  );
}

function formatCommentDate(
  value: string,
  language: Language
): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return date.toLocaleString(
    locales[language],
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Almaty',
    }
  );
}

function getStatusAppearance(
  status: string,
  language: Language,
  isDark: boolean
) {
  const t = translations[language];

  switch (status) {
    case 'new':
    case 'pending':
      return {
        label: t.statusNew,
        historyLabel: t.pending,
        icon: 'time-outline' as const,
        backgroundColor: isDark
          ? '#3B301A'
          : '#FFF7E7',
        color: isDark
          ? '#FBBF24'
          : '#B7791F',
      };

    case 'progress':
      return {
        label: t.statusProgress,
        historyLabel: t.inProgress,
        icon: 'construct-outline' as const,
        backgroundColor: isDark
          ? '#192F48'
          : '#EAF3FF',
        color: isDark
          ? '#93C5FD'
          : '#1D4ED8',
      };

    case 'resolved':
      return {
        label: t.statusResolved,
        historyLabel: t.markedResolved,
        icon: 'checkmark-done' as const,
        backgroundColor: isDark
          ? '#193A2B'
          : '#EAF8EF',
        color: isDark
          ? '#86EFAC'
          : '#15803D',
      };

    case 'rejected':
      return {
        label: t.statusRejected,
        historyLabel: t.rejected,
        icon: 'close-circle-outline' as const,
        backgroundColor: isDark
          ? '#3B2025'
          : '#FFF1F2',
        color: isDark
          ? '#FCA5A5'
          : '#B91C1C',
      };

    default:
      return {
        label: t.statusUnknown,
        historyLabel: t.unknown,
        icon: 'help-circle-outline' as const,
        backgroundColor: isDark
          ? '#303030'
          : '#F1F5F9',
        color: isDark
          ? '#CBD5E1'
          : '#64748B',
      };
  }
}

export default function ReportDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const params =
    useLocalSearchParams<{ id?: string }>();

  const id =
    typeof params.id === 'string'
      ? params.id
      : '';

  const { user } = useAuth();
  const { alert } = useQalaAlert();

  const { colors, language, isDark } =
    useSettings();

  const t = translations[language];

  const styles = useMemo(
    () => createStyles(colors, isDark),
    [colors, isDark]
  );

  const userId = user?.id;

  const [report, setReport] =
    useState<SavedReport | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [loadError, setLoadError] =
    useState(false);

  const [deleting, setDeleting] =
    useState(false);

  const [failedPhotoUri, setFailedPhotoUri] =
    useState<string | null>(null);

  const [failedResolutionUri, setFailedResolutionUri] =
    useState<string | null>(null);

  const [supportState, setSupportState] =
    useState<ReportSupportState | null>(null);

  const [supportLoading, setSupportLoading] =
    useState(true);

  const [supportError, setSupportError] =
    useState(false);

  const [supportBusy, setSupportBusy] =
    useState(false);

  const [comments, setComments] =
    useState<ReportComment[]>([]);

  const [commentsLoading, setCommentsLoading] =
    useState(true);

  const [commentsError, setCommentsError] =
    useState(false);

  const [commentDraft, setCommentDraft] =
    useState('');

  const [sendingComment, setSendingComment] =
    useState(false);

  const [deletingCommentId, setDeletingCommentId] =
    useState<string | null>(null);

  const [replyTo, setReplyTo] = useState<ReportComment | null>(null);
  const [reactionBusy, setReactionBusy] = useState(false);
  const reactionBusyRef = useRef(false);
  const [failedAvatars, setFailedAvatars] = useState<Record<string, string>>({});
  const composerRef = useRef<ComponentRef<typeof TextInput>>(null)
  const [collapsedThreads, setCollapsedThreads] = useState<Set<string>>(() => new Set());
  const commentThreads = useMemo(() => {
    return buildCommentThreads(comments).map(root => {
      const replies: ReportCommentThread[] = [];
      const stack = [...root.replies].reverse();
      while (stack.length) {
        const comment = stack.pop()!;
        replies.push(comment);
        for (let i = comment.replies.length - 1; i >= 0; i--) {
          stack.push(comment.replies[i]);
        }
      }
      return { root, replies };
    });
  }, [comments]);

  const getCommentAuthorName = useCallback((comment: ReportComment) => {
    if (!comment.userId) {
      if (comment.authorDeletionType === 'self') return t.deletedByUser;
      if (comment.authorDeletionType === 'admin') return t.deletedByAdmin;
    }
    return comment.authorName.trim() || t.resident;
  }, [t.deletedByUser, t.deletedByAdmin, t.resident]);

  const commentNames = useMemo(() => new Map(comments.map(comment => [comment.id, getCommentAuthorName(comment)])), [comments, getCommentAuthorName]);

  const toggleThread = (commentId: string) => {
    setCollapsedThreads(previous => {
      const next = new Set(previous);
      if (next.has(commentId)) next.delete(commentId);
      else next.add(commentId);
      return next;
    });
  };

  const focusedRef = useRef(false);
  const focusVersionRef = useRef(0);
  const deletingRef = useRef(false);
  const deletedRef = useRef(false);
  const supportBusyRef = useRef(false);
  const sendingCommentRef = useRef(false);
  const deletingCommentRef = useRef<string | null>(null);
  const supportVersionRef = useRef(0);
  const commentsVersionRef = useRef(0);
  const identityRef = useRef({ id, userId });

  identityRef.current = { id, userId };

  const refreshAllRef = useRef<
    (() => void) | null
  >(null);

  const refreshSupportRef = useRef<
    (() => void) | null
  >(null);

  const refreshCommentsRef = useRef<
    (() => void) | null
  >(null);

  const isOwner = Boolean(
    userId &&
    report?.userId &&
    report.userId === userId
  );

  const isResolved =
    report?.status === 'resolved';

  const isReportAuthorMissing = Boolean(report && !report.userId);

  const isSupportOpen =
    Boolean(report?.userId) &&
    (report?.status === 'new' || report?.status === 'progress');

  const interactionClosedText = isReportAuthorMissing
    ? t.authorInteractionClosed
    : t.supportClosed;

  const isMutationBusy =
    deleting ||
    supportBusy ||
    sendingComment ||
    reactionBusy ||
    deletingCommentId !== null;

  const commentLength =
    Array.from(commentDraft).length;

  const canSendComment =
    isSupportOpen &&
    !loadError &&
    Boolean(userId) &&
    Boolean(commentDraft.trim()) &&
    commentLength <= MAX_COMMENT_LENGTH &&
    !isMutationBusy;

  const canToggleSupport =
    !isOwner &&
    supportState !== null &&
    !supportLoading &&
    !supportError &&
    !isMutationBusy &&
    isSupportOpen &&
    !loadError &&
    Boolean(userId);

  const isCurrentIdentity = (
    reportId: string,
    accountId: string | undefined
  ) =>
    identityRef.current.id === reportId &&
    identityRef.current.userId === accountId;

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const focusVersion =
        ++focusVersionRef.current;

      focusedRef.current = true;
      deletedRef.current = false;

      let reportRunning = false;
      let reportPending = false;
      let supportRunning = false;
      let supportPending = false;
      let commentsRunning = false;
      let commentsPending = false;

      let reportTimer:
        | ReturnType<typeof setTimeout>
        | undefined;

      let supportTimer:
        | ReturnType<typeof setTimeout>
        | undefined;

      let commentsTimer:
        | ReturnType<typeof setTimeout>
        | undefined;

      setReport(null);
      setLoading(true);
      setLoadError(false);
      setRefreshing(false);
      setFailedPhotoUri(null);
      setFailedResolutionUri(null);

      setSupportState(null);
      setSupportLoading(true);
      setSupportError(false);

      setComments([]);
      setCommentsLoading(true);
      setCommentsError(false);
      setCommentDraft('');
      setReplyTo(null);
      setFailedAvatars({});
      setCollapsedThreads(new Set());

      const isActive = () =>
        active &&
        !deletedRef.current &&
        !deletingRef.current &&
        identityRef.current.id === id &&
        identityRef.current.userId === userId;

      const loadSupport = async () => {
        if (
          !isActive() ||
          !id ||
          !userId
        ) {
          return;
        }

        if (
          supportRunning ||
          supportBusyRef.current
        ) {
          supportPending = true;
          return;
        }

        supportRunning = true;
        supportPending = false;

        const version =
          supportVersionRef.current;

        try {
          const result =
            await getReportSupportState(id);

          if (
            isActive() &&
            !supportBusyRef.current &&
            version === supportVersionRef.current
          ) {
            setSupportState(result);
            setSupportError(false);
          }
        } catch (error) {
          if (
            isActive() &&
            version === supportVersionRef.current
          ) {
            console.error(
              'Ошибка загрузки поддержки:',
              error
            );

            setSupportError(true);
          }
        } finally {
          supportRunning = false;

          if (isActive()) {
            setSupportLoading(false);

            if (
              supportPending &&
              !supportBusyRef.current
            ) {
              supportPending = false;
              void loadSupport();
            }
          }
        }
      };

      const loadComments = async () => {
        if (
          !isActive() ||
          !id ||
          !userId
        ) {
          return;
        }

        if (
          commentsRunning ||
          reactionBusyRef.current ||
          sendingCommentRef.current ||
          deletingCommentRef.current
        ) {
          commentsPending = true;
          return;
        }

        commentsRunning = true;
        commentsPending = false;

        const version =
          commentsVersionRef.current;

        try {
          const result =
            await getReportComments(id);

          if (
            isActive() &&
            !reactionBusyRef.current &&
            !sendingCommentRef.current &&
            !deletingCommentRef.current &&
            version === commentsVersionRef.current
          ) {
            setComments(result);
            setCollapsedThreads(previous => {
              const ids = new Set(result.map(item => item.id));
              return new Set([...previous].filter(item => ids.has(item)));
            });
            setReplyTo(previous => previous ? result.find(item => item.id === previous.id) ?? null : null);
            setCommentsError(false);
          }
        } catch (error) {
          if (
            isActive() &&
            version === commentsVersionRef.current
          ) {
            console.error(
              'Ошибка загрузки комментариев:',
              error
            );

            setCommentsError(true);
          }
        } finally {
          commentsRunning = false;

          if (isActive()) {
            setCommentsLoading(false);

            if (
              commentsPending &&
              !reactionBusyRef.current &&
            !sendingCommentRef.current &&
              !deletingCommentRef.current
            ) {
              commentsPending = false;
              void loadComments();
            }
          }
        }
      };

      const loadReport = async () => {
        if (!isActive()) {
          return;
        }

        if (reportRunning) {
          reportPending = true;
          return;
        }

        reportRunning = true;
        reportPending = false;

        try {
          if (!id || !userId) {
            setReport(null);
            return;
          }

          const result =
            await getSavedReportById(id);

          if (!isActive()) {
            return;
          }

          if (!result || !result.userId || (result.status !== 'new' && result.status !== 'progress')) {
            setReplyTo(null);
            setCommentDraft('');
            Keyboard.dismiss();
          }
          setReport(result ?? null);
          setLoadError(false);

          if (!result) {
            setSupportState(null);
            setComments([]);
          }
        } catch (error) {
          if (isActive()) {
            console.error(
              'Ошибка загрузки обращения:',
              error
            );

            setLoadError(true);
          }
        } finally {
          reportRunning = false;

          if (isActive()) {
            setLoading(false);

            if (reportPending) {
              reportPending = false;
              void loadReport();
            }
          }
        }
      };

      const refreshAll = async () => {
        if (!isActive()) {
          return;
        }

        await Promise.all([
          loadReport(),
          loadSupport(),
          loadComments(),
        ]);

        if (isActive()) {
          setRefreshing(false);
        }
      };

      const scheduleReport = () => {
        if (!isActive()) return;

        if (reportTimer !== undefined) {
          clearTimeout(reportTimer);
        }

        reportTimer = setTimeout(() => {
          reportTimer = undefined;
          void loadReport();
        }, REALTIME_DEBOUNCE);
      };

      const scheduleSupport = () => {
        if (!isActive()) return;

        if (supportTimer !== undefined) {
          clearTimeout(supportTimer);
        }

        supportTimer = setTimeout(() => {
          supportTimer = undefined;
          void loadSupport();
        }, REALTIME_DEBOUNCE);
      };

      const scheduleComments = () => {
        if (!isActive()) return;

        if (commentsTimer !== undefined) {
          clearTimeout(commentsTimer);
        }

        commentsTimer = setTimeout(() => {
          commentsTimer = undefined;
          void loadComments();
        }, REALTIME_DEBOUNCE);
      };

      refreshAllRef.current = () => {
        void refreshAll();
      };

      refreshSupportRef.current = () => {
        void loadSupport();
      };

      refreshCommentsRef.current = () => {
        void loadComments();
      };

      const channel = supabase
        .channel(
          `qalafix-detail-${Date.now()}-${focusVersion}`
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'reports',
          },
          (payload) => {
            const newRow =
              payload.new as { id?: string };

            const oldRow =
              payload.old as { id?: string };

            if (
              newRow.id === id ||
              oldRow.id === id
            ) {
              scheduleReport();
            }
          }
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'report_supports',
          },
          (payload) => {
            const newRow =
              payload.new as {
                report_id?: string;
              };

            const oldRow =
              payload.old as {
                report_id?: string;
              };

            if (
              newRow.report_id === id ||
              oldRow.report_id === id ||
              (
                payload.eventType === 'DELETE' &&
                !oldRow.report_id
              )
            ) {
              scheduleSupport();
            }
          }
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'report_comments',
          },
          (payload) => {
            const newRow =
              payload.new as {
                report_id?: string;
              };

            const oldRow =
              payload.old as {
                report_id?: string;
              };

            if (
              newRow.report_id === id ||
              oldRow.report_id === id ||
              (
                payload.eventType === 'DELETE' &&
                !oldRow.report_id
              )
            ) {
              scheduleComments();
            }
          }
        )
        .subscribe((status) => {
          if (!active) return;

          if (status === 'SUBSCRIBED') {
            scheduleReport();
            scheduleSupport();
            scheduleComments();
          }

          if (
            status === 'CHANNEL_ERROR' ||
            status === 'TIMED_OUT'
          ) {
            console.warn(
              'Ошибка подключения Realtime:',
              status
            );
          }
        });

      void refreshAll();

      const refreshInterval = setInterval(() => {
        if (AppState.currentState === 'active') {
          void refreshAll();
        }
      }, REFRESH_INTERVAL);

      const appStateSubscription =
        AppState.addEventListener(
          'change',
          (state) => {
            if (state === 'active') {
              void refreshAll();
            }
          }
        );

      return () => {
        active = false;

        focusedRef.current = false;

        refreshAllRef.current = null;
        refreshSupportRef.current = null;
        refreshCommentsRef.current = null;

        if (reportTimer !== undefined) {
          clearTimeout(reportTimer);
        }

        if (supportTimer !== undefined) {
          clearTimeout(supportTimer);
        }

        if (commentsTimer !== undefined) {
          clearTimeout(commentsTimer);
        }

        clearInterval(refreshInterval);

        appStateSubscription.remove();

        void supabase.removeChannel(channel);
      };
    }, [id, userId])
  );

  const hasActiveMutation = () =>
    deletingRef.current ||
    supportBusyRef.current ||
    sendingCommentRef.current ||
    reactionBusyRef.current ||
    deletingCommentRef.current !== null;

  const handleBack = () => {
    if (hasActiveMutation()) return;

    Keyboard.dismiss();

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  const handleRefresh = () => {
    if (
      hasActiveMutation() ||
      !refreshAllRef.current
    ) {
      return;
    }

    setRefreshing(true);
    setFailedPhotoUri(null);
    setFailedResolutionUri(null);

    refreshAllRef.current();
  };

  const retryLoadReport = () => {
    if (
      hasActiveMutation() ||
      !refreshAllRef.current
    ) {
      return;
    }

    setLoadError(false);
    setFailedPhotoUri(null);
    setFailedResolutionUri(null);

    if (report) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    refreshAllRef.current();
  };

  const retrySupport = () => {
    if (hasActiveMutation()) return;

    setSupportLoading(true);

    refreshSupportRef.current?.();
  };

  const retryComments = () => {
    if (hasActiveMutation()) return;

    setCommentsLoading(true);

    refreshCommentsRef.current?.();
  };

  const handleSupport = async () => {
    if (
      !report ||
      !supportState ||
      !canToggleSupport ||
      hasActiveMutation()
    ) {
      return;
    }

    const reportId = report.id;
    const accountId = userId;
    const nextSupported =
      !supportState.isSupported;

    supportBusyRef.current = true;
    supportVersionRef.current += 1;

    setSupportBusy(true);

    try {
      const result =
        await setReportSupport(
          reportId,
          nextSupported
        );

      if (
        focusedRef.current &&
        isCurrentIdentity(reportId, accountId)
      ) {
        setSupportState(result);
        setSupportError(false);
      }
    } catch (error) {
      console.error(
        'Ошибка поддержки обращения:',
        error
      );

      if (
        focusedRef.current &&
        isCurrentIdentity(reportId, accountId)
      ) {
        alert(
          t.error,
          t.supportError,
          undefined,
          { type: 'error' }
        );
      }
    } finally {
      supportBusyRef.current = false;
      setSupportBusy(false);

      if (focusedRef.current) {
        refreshAllRef.current?.();
      }
    }
  };

  const handleSendComment = async () => {
    if (
      !report ||
      !userId ||
      !canSendComment ||
      hasActiveMutation()
    ) {
      return;
    }

    const content = commentDraft.trim();

    if (
      !content ||
      Array.from(content).length >
        MAX_COMMENT_LENGTH
    ) {
      return;
    }

    const reportId = report.id;
    const accountId = userId;

    sendingCommentRef.current = true;
    commentsVersionRef.current += 1;

    setSendingComment(true);

    Keyboard.dismiss();

    try {
      await addReportComment(
        reportId,
        content,
        replyTo?.id ?? null
      );

      if (
        focusedRef.current &&
        isCurrentIdentity(reportId, accountId)
      ) {
        setCommentDraft('');
        setReplyTo(null);
      }
    } catch (error) {
      console.error(
        'Ошибка отправки комментария:',
        error
      );

      if (
        focusedRef.current &&
        isCurrentIdentity(reportId, accountId)
      ) {
        alert(
          t.error,
          t.commentError,
          undefined,
          { type: 'error' }
        );
      }
    } finally {
      sendingCommentRef.current = false;
      setSendingComment(false);

      if (focusedRef.current) {
        refreshAllRef.current?.();
      }
    }
  };

  const handleReaction = async (comment: ReportComment, reaction: -1 | 1) => {
    if (!report || !userId || !isSupportOpen || loadError || hasActiveMutation() || !focusedRef.current) return;
    const reportId = report.id;
    const accountId = userId;
    reactionBusyRef.current = true;
    commentsVersionRef.current += 1;
    setReactionBusy(true);
    try {
      const next = await toggleCommentReaction(comment.id, comment.myReaction, reaction);
      if (focusedRef.current && isCurrentIdentity(reportId, accountId)) {
        setComments(previous => previous.map(item => item.id !== comment.id ? item : {
          ...item,
          myReaction: next,
          likes: Math.max(0, item.likes - Number(item.myReaction === 1) + Number(next === 1)),
          dislikes: Math.max(0, item.dislikes - Number(item.myReaction === -1) + Number(next === -1)),
        }));
      }
    } catch (error) {
      if (focusedRef.current && isCurrentIdentity(reportId, accountId)) {
        alert(t.error, t.reactionError, undefined, { type: 'error' });
      }
    } finally {
      reactionBusyRef.current = false;
      setReactionBusy(false);
      if (focusedRef.current) refreshAllRef.current?.();
    }
  };

  const confirmDeleteComment = (
    comment: ReportComment
  ) => {
    if (
      !report ||
      !userId ||
      !comment.isOwn ||
      comment.userId !== userId ||
      hasActiveMutation()
    ) {
      return;
    }

    const reportId = report.id;
    const accountId = userId;

    alert(
      t.deleteCommentTitle,
      t.deleteCommentMessage,
      [
        {
          text: t.cancel,
          style: 'cancel',
        },
        {
          text: t.confirmDelete,
          style: 'destructive',
          onPress: async () => {
            if (
              !focusedRef.current ||
              !isCurrentIdentity(
                reportId,
                accountId
              ) ||
              hasActiveMutation()
            ) {
              return;
            }

            deletingCommentRef.current =
              comment.id;

            commentsVersionRef.current += 1;

            setDeletingCommentId(comment.id);

            try {
              await deleteReportComment(
                comment.id
              );

              if (
                focusedRef.current &&
                isCurrentIdentity(
                  reportId,
                  accountId
                )
              ) {
                setComments(previous => {
                  return previous
                    .filter(item => item.id !== comment.id)
                    .map(item => item.parentId === comment.id ? { ...item, parentId: null } : item);
                });
                setReplyTo(null);
              }
            } catch (error) {
              console.error(
                'Ошибка удаления комментария:',
                error
              );

              if (
                focusedRef.current &&
                isCurrentIdentity(
                  reportId,
                  accountId
                )
              ) {
                alert(
                  t.error,
                  t.deleteCommentError,
                  undefined,
                  { type: 'error' }
                );
              }
            } finally {
              deletingCommentRef.current =
                null;

              setDeletingCommentId(null);

              if (focusedRef.current) {
                refreshCommentsRef.current?.();
              }
            }
          },
        },
      ],
      {
        type: 'delete',
        cancelable: true,
      }
    );
  };

  const handleShare = async () => {
    if (
      !report ||
      hasActiveMutation()
    ) {
      return;
    }

    const reportTitle =
      localizeCategoryTitle(
        report.title,
        language
      );

    try {
      await Share.share({
        message:
          `QalaFix\n` +
          `${reportTitle}\n` +
          `${report.address}\n` +
          `${report.description}`,
      });
    } catch (error) {
      console.error(
        'Ошибка при отправке:',
        error
      );

      if (focusedRef.current) {
        alert(
          t.error,
          t.shareError,
          undefined,
          { type: 'error' }
        );
      }
    }
  };

  const confirmDelete = () => {
    if (
      !report ||
      !isOwner ||
      hasActiveMutation() ||
      deletedRef.current
    ) {
      return;
    }

    const reportId = report.id;
    const accountId = userId;
    const ownerId = report.userId;

    alert(
      t.deleteTitle,
      t.deleteMessage,
      [
        {
          text: t.cancel,
          style: 'cancel',
        },
        {
          text: t.confirmDelete,
          style: 'destructive',
          onPress: async () => {
            if (
              !focusedRef.current ||
              !isCurrentIdentity(
                reportId,
                accountId
              ) ||
              hasActiveMutation() ||
              deletedRef.current ||
              !ownerId
            ) {
              return;
            }

            deletingRef.current = true;
            setDeleting(true);

            try {
              const { data, error } =
                await supabase.auth.getUser();

              if (error) {
                throw error;
              }

              if (
                !data.user ||
                data.user.id !== ownerId
              ) {
                throw new Error(
                  'REPORT_DELETE_FORBIDDEN'
                );
              }

              await deleteSavedReport(reportId);

              if (
                isCurrentIdentity(
                  reportId,
                  accountId
                )
              ) {
                deletedRef.current = true;

                if (focusedRef.current) {
                  setReport(null);
                  setComments([]);
                  setSupportState(null);

                  if (router.canGoBack()) {
                    router.back();
                  } else {
                    router.replace('/(tabs)');
                  }
                }
              }
            } catch (error) {
              console.error(
                'Ошибка удаления обращения:',
                error
              );

              if (
                focusedRef.current &&
                isCurrentIdentity(
                  reportId,
                  accountId
                )
              ) {
                alert(
                  t.error,
                  t.deleteError,
                  undefined,
                  { type: 'error' }
                );
              }
            } finally {
              deletingRef.current = false;
              setDeleting(false);

              if (
                focusedRef.current &&
                !deletedRef.current
              ) {
                refreshAllRef.current?.();
              }
            }
          },
        },
      ],
      {
        type: 'delete',
        cancelable: true,
      }
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator
          size="large"
          color={colors.primary}
        />

        <Text style={styles.loadingText}>
          {t.loading}
        </Text>
      </View>
    );
  }

  if (!report && loadError) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons
          name="cloud-offline-outline"
          size={56}
          color={colors.error}
        />

        <Text style={styles.notFoundTitle}>
          {t.loadError}
        </Text>

        <Text style={styles.notFoundText}>
          {t.loadErrorText}
        </Text>

        <TouchableOpacity
          style={styles.returnButton}
          onPress={retryLoadReport}
          activeOpacity={0.85}
        >
          <Text style={styles.returnButtonText}>
            {t.retry}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleBack}
        >
          <Text style={styles.secondaryButtonText}>
            {t.goBack}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!report) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons
          name="document-text-outline"
          size={56}
          color={colors.textLight}
        />

        <Text style={styles.notFoundTitle}>
          {t.notFound}
        </Text>

        <Text style={styles.notFoundText}>
          {t.notFoundText}
        </Text>

        <TouchableOpacity
          style={styles.returnButton}
          onPress={handleBack}
        >
          <Text style={styles.returnButtonText}>
            {t.goBack}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const reportTitle =
    localizeCategoryTitle(
      report.title,
      language
    );

  const description =
    report.description.trim() ||
    t.noDescription;

  const statusAppearance =
    getStatusAppearance(
      report.status,
      language,
      isDark
    );

  const photoUri = report.photoUri;

  const hasPhoto = Boolean(
    photoUri &&
    failedPhotoUri !== photoUri
  );

  const photoPlaceholderText =
    report.photoPath || report.photoUri
      ? t.photoUnavailable
      : t.noPhoto;

  const updatedDate = report.updatedAt
    ? formatUpdatedDate(
        report.updatedAt,
        language
      )
    : '';

  const hasUpdatedDate = Boolean(
    updatedDate &&
    report.updatedAt &&
    new Date(report.updatedAt).getTime() >
      new Date(report.createdAt).getTime()
  );

  const supportCount =
    supportState?.count;

  const isSupported =
    supportState?.isSupported ?? false;

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{
          paddingBottom: insets.bottom + 40,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            enabled={!isMutationBusy}
            colors={[colors.primary]}
            tintColor={colors.primary}
            progressBackgroundColor={colors.white}
          />
        }
      >
        <View style={styles.imageWrap}>
          {hasPhoto && photoUri ? (
            <Image
              source={{ uri: photoUri }}
              style={styles.image}
              resizeMode="cover"
              onError={() =>
                setFailedPhotoUri(photoUri)
              }
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons
                name="image-outline"
                size={52}
                color={colors.textLight}
              />

              <Text style={styles.imagePlaceholderText}>
                {photoPlaceholderText}
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.backBtn,
              { top: insets.top + 12 },
            ]}
            onPress={handleBack}
            disabled={isMutationBusy}
            accessibilityRole="button"
            accessibilityLabel={t.goBack}
          >
            <Ionicons
              name="arrow-back"
              size={22}
              color={colors.textDark}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.body}>
          {loadError && (
            <TouchableOpacity
              style={styles.errorBanner}
              onPress={retryLoadReport}
              disabled={isMutationBusy}
              activeOpacity={0.85}
            >
              <Ionicons
                name="alert-circle-outline"
                size={20}
                color={colors.error}
              />

              <Text style={styles.errorBannerText}>
                {t.loadError}
              </Text>

              <Ionicons
                name="refresh-outline"
                size={18}
                color={colors.error}
              />
            </TouchableOpacity>
          )}

          <View style={styles.titleRow}>
            <Text style={styles.title}>
              {reportTitle}
            </Text>

            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor:
                    statusAppearance.backgroundColor,
                },
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor:
                      statusAppearance.color,
                  },
                ]}
              />

              <Text
                style={[
                  styles.statusText,
                  {
                    color: statusAppearance.color,
                  },
                ]}
              >
                {statusAppearance.label}
              </Text>
            </View>
          </View>

          {isOwner && (
            <View style={styles.ownerBadge}>
              <Ionicons
                name="person-circle-outline"
                size={16}
                color={colors.primary}
              />

              <Text style={styles.ownerText}>
                {t.ownReport}
              </Text>
            </View>
          )}

          <View style={styles.metaRow}>
            <Ionicons
              name="location-outline"
              size={16}
              color={colors.textGray}
            />

            <Text style={styles.metaText}>
              {report.address}
            </Text>
          </View>

          <View style={styles.metaRow}>
            <Ionicons
              name="calendar-outline"
              size={16}
              color={colors.textGray}
            />

            <Text style={styles.metaText}>
              {formatReportDate(
                report.date,
                language
              )}
            </Text>
          </View>

          <ReportAuthor userId={report.userId} viewerId={userId} authorDeletionType={report.authorDeletionType} />

          <Text style={styles.sectionTitle}>
            {t.description}
          </Text>

          <Text style={styles.description}>
            {description}
          </Text>

          <Text style={styles.sectionTitle}>
            {t.history}
          </Text>

          <View style={styles.photoRow}>
            <View style={styles.photoCol}>
              {hasPhoto && photoUri ? (
                <Image
                  source={{ uri: photoUri }}
                  style={styles.photoHalf}
                  resizeMode="cover"
                  onError={() =>
                    setFailedPhotoUri(photoUri)
                  }
                />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Ionicons
                    name="image-outline"
                    size={28}
                    color={colors.textLight}
                  />

                  <Text
                    style={styles.photoPlaceholderText}
                  >
                    {photoPlaceholderText}
                  </Text>
                </View>
              )}

              <Text style={styles.photoLabel}>
                {t.before}
              </Text>
            </View>

            <View style={styles.photoCol}>
              {report.resolutionPhotoUri && failedResolutionUri !== report.resolutionPhotoUri ? (
                <Image
                  source={{ uri: report.resolutionPhotoUri }}
                  style={styles.photoHalf}
                  resizeMode="cover"
                  onError={() => setFailedResolutionUri(report.resolutionPhotoUri ?? null)}
                />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Ionicons
                    name="image-outline"
                    size={28}
                    color={
                      isDark
                        ? colors.textGray
                        : colors.textLight
                    }
                  />

                  <Text
                    style={styles.photoPlaceholderText}
                  >
                    {report.resolutionPhotoPath
                      ? t.photoUnavailable
                      : isResolved
                        ? t.noResultPhoto
                        : t.waitingPhoto}
                  </Text>
                </View>
              )}

              <Text style={styles.photoLabel}>
                {t.after}
              </Text>
            </View>
          </View>

          <Card style={{ paddingVertical: 12 }}>
            <View style={styles.historyRow}>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={colors.success}
              />

              <View style={{ flex: 1 }}>
                <Text style={styles.historyTitle}>
                  {t.registered}
                </Text>

                <Text style={styles.historyDate}>
                  {formatReportDate(
                    report.date,
                    language
                  )}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.historyRow,
                { marginBottom: 0 },
              ]}
            >
              <Ionicons
                name={statusAppearance.icon}
                size={20}
                color={statusAppearance.color}
              />

              <View style={{ flex: 1 }}>
                <Text style={styles.historyTitle}>
                  {statusAppearance.historyLabel}
                </Text>

                <Text style={styles.historyDate}>
                  {t.statusUpdated}
                </Text>

                {hasUpdatedDate && (
                  <Text style={styles.historyDate}>
                    {t.lastUpdated}: {updatedDate}
                  </Text>
                )}
              </View>
            </View>
          </Card>

          {Boolean(report.adminResponse?.trim()) && (
            <>
              <Text style={styles.sectionTitle}>{t.adminResponse}</Text>
              <Card>
                <Text style={styles.description}>{report.adminResponse}</Text>
              </Card>
            </>
          )}

          <View style={styles.actionsRow}>
            {isOwner || !isSupportOpen ? (
              <View style={styles.actionBtn}>
                {supportLoading ? (
                  <ActivityIndicator
                    size="small"
                    color={colors.primary}
                  />
                ) : (
                  <Ionicons
                    name="thumbs-up-outline"
                    size={18}
                    color={colors.primary}
                  />
                )}

                <Text style={styles.actionText}>
                  {t.supporters}: {supportCount ?? '—'}
                </Text>
              </View>
            ) : (
              <TouchableOpacity
                style={[
                  styles.actionBtn,
                  isSupported &&
                    styles.supportedBtn,
                  !canToggleSupport &&
                    styles.disabledButton,
                ]}
                onPress={handleSupport}
                disabled={!canToggleSupport}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityState={{
                  disabled: !canToggleSupport,
                  selected: isSupported,
                }}
              >
                {supportLoading || supportBusy ? (
                  <ActivityIndicator
                    size="small"
                    color={
                      isSupported
                        ? colors.onPrimary
                        : colors.primary
                    }
                  />
                ) : (
                  <Ionicons
                    name={
                      isSupported
                        ? 'thumbs-up'
                        : 'thumbs-up-outline'
                    }
                    size={18}
                    color={
                      isSupported
                        ? colors.onPrimary
                        : colors.primary
                    }
                  />
                )}

                <Text
                  style={[
                    styles.actionText,
                    isSupported &&
                      styles.supportedText,
                  ]}
                >
                  {isSupported
                    ? t.supported
                    : t.support}
                  {' · '}
                  {supportCount ?? '—'}
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.actionBtn}
              onPress={handleShare}
              disabled={isMutationBusy}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel={t.share}
            >
              <Ionicons
                name="share-social-outline"
                size={18}
                color={colors.primary}
              />

              <Text style={styles.actionText}>
                {t.share}
              </Text>
            </TouchableOpacity>
          </View>

          {!isOwner && userId && (
            <ReportComplaintModal
              key={`${userId}:${report.id}`}
              reportId={report.id}
              disabled={isMutationBusy || loadError}
            />
          )}

          {!isSupportOpen && (
            <View style={styles.supportClosedRow}>
              <Ionicons
                name="lock-closed-outline"
                size={13}
                color={colors.textGray}
              />

              <Text style={styles.supportClosedText}>
                {interactionClosedText}
              </Text>
            </View>
          )}

          {supportError && (
            <TouchableOpacity
              style={[
                styles.errorBanner,
                { marginTop: spacing.sm },
              ]}
              onPress={retrySupport}
              disabled={isMutationBusy}
            >
              <Ionicons
                name="alert-circle-outline"
                size={18}
                color={colors.error}
              />

              <Text style={styles.errorBannerText}>
                {t.supportLoadError}
              </Text>

              <Ionicons
                name="refresh-outline"
                size={18}
                color={colors.error}
              />
            </TouchableOpacity>
          )}

          <View style={styles.commentsSection}>
            <View style={styles.commentsHeading}>
              <Text style={styles.commentsTitle}>
                {t.comments}
              </Text>

              <View style={styles.commentCountBadge}>
                <Text style={styles.commentCountText}>
                  {commentsLoading ||
                  (commentsError && comments.length === 0)
                    ? '—'
                    : comments.length}
                </Text>
              </View>
            </View>

            {commentsLoading && (
              <View style={styles.commentsLoading}>
                <ActivityIndicator
                  size="small"
                  color={colors.primary}
                />

                <Text style={styles.commentsLoadingText}>
                  {t.commentsLoading}
                </Text>
              </View>
            )}

            {commentsError && (
              <TouchableOpacity
                style={styles.errorBanner}
                onPress={retryComments}
                disabled={isMutationBusy}
              >
                <Ionicons
                  name="alert-circle-outline"
                  size={18}
                  color={colors.error}
                />

                <Text style={styles.errorBannerText}>
                  {t.commentsLoadError}
                </Text>

                <Ionicons
                  name="refresh-outline"
                  size={18}
                  color={colors.error}
                />
              </TouchableOpacity>
            )}

            {!commentsLoading &&
              !commentsError &&
              comments.length === 0 && (
                <View style={styles.emptyComments}>
                  <View style={styles.emptyCommentIcon}>
                    <Ionicons
                      name="chatbubbles-outline"
                      size={30}
                      color={colors.primary}
                    />
                  </View>

                  <Text style={styles.emptyCommentsTitle}>
                    {t.noComments}
                  </Text>

                  <Text style={styles.emptyCommentsText}>
                    {isSupportOpen ? t.firstComment : interactionClosedText}
                  </Text>
                </View>
              )}

            {commentThreads.map(({ root, replies }) => {
              const collapsed = collapsedThreads.has(root.id);
              const renderComment = (comment: ReportCommentThread, isReply: boolean) => {
              const authorName = getCommentAuthorName(comment);
              const isDeletedAuthor = !comment.userId && Boolean(comment.authorDeletionType);

              const initial =
                Array.from(authorName)[0]
                  ?.toUpperCase() || '?';

              const isOwn =
                Boolean(userId) &&
                comment.isOwn &&
                comment.userId === userId;

              const isDeleting =
                deletingCommentId === comment.id;

              return (
                <View
                  key={comment.id}
                  style={[
                    styles.commentRow,
                    isReply && styles.threadReplyRow,
                    isDeleting &&
                      styles.disabledButton,
                  ]}
                >
                  <View style={styles.commentAvatar}>
                    {isDeletedAuthor ? (
                      <Ionicons name="person-outline" size={20} color={colors.primary} />
                    ) : comment.authorAvatarUri && failedAvatars[comment.id] !== comment.authorAvatarUri ? (
                      <Image source={{ uri: comment.authorAvatarUri }} style={{ width: 40, height: 40, borderRadius: 20 }} onError={() => setFailedAvatars(previous => ({ ...previous, [comment.id]: comment.authorAvatarUri! }))} />
                    ) : (
                      <Text style={styles.commentAvatarText}>{initial}</Text>
                    )}
                  </View>

                  <View style={styles.commentBody}>
                    <View style={styles.commentHeader}>
                      <View style={styles.commentAuthor}>
                        <Text
                          style={styles.commentName}
                          numberOfLines={isDeletedAuthor ? 3 : 1}
                        >
                          {authorName}
                        </Text>

                        {isOwn && (
                          <View style={styles.youBadge}>
                            <Text style={styles.youBadgeText}>
                              {t.you}
                            </Text>
                          </View>
                        )}
                      </View>

                      {isOwn && (
                        <TouchableOpacity
                          style={styles.commentDeleteBtn}
                          onPress={() =>
                            confirmDeleteComment(comment)
                          }
                          disabled={isMutationBusy}
                          accessibilityRole="button"
                          accessibilityLabel={t.deleteComment}
                        >
                          {isDeleting ? (
                            <ActivityIndicator
                              size="small"
                              color={colors.error}
                            />
                          ) : (
                            <Ionicons
                              name="trash-outline"
                              size={17}
                              color={colors.error}
                            />
                          )}
                        </TouchableOpacity>
                      )}
                    </View>

                    <Text style={styles.commentTime}>
                      {formatCommentDate(
                        comment.createdAt,
                        language
                      )}
                    </Text>

                    {comment.parentId && commentNames.has(comment.parentId) && (
                      <View style={styles.threadParentLabel}>
                        <Ionicons name="return-down-forward-outline" size={14} color={colors.primary} />
                        <Text numberOfLines={1} style={styles.threadParentText}>{commentNames.get(comment.parentId)}</Text>
                      </View>
                    )}
                    <Text style={styles.commentText}>
                      {comment.content}
                    </Text>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 14, marginTop: 10 }}>
                      {([1, -1] as const).map(reaction => (
                        <TouchableOpacity key={reaction} disabled={isMutationBusy || !isSupportOpen || loadError || !userId} onPress={() => void handleReaction(comment, reaction)} accessibilityRole="button" accessibilityLabel={reaction === 1 ? t.like : t.dislike} accessibilityState={{ selected: comment.myReaction === reaction, disabled: isMutationBusy || !isSupportOpen || loadError || !userId }} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 6 }}>
                          <Ionicons name={reaction === 1 ? (comment.myReaction === 1 ? 'thumbs-up' : 'thumbs-up-outline') : (comment.myReaction === -1 ? 'thumbs-down' : 'thumbs-down-outline')} size={17} color={comment.myReaction === reaction ? colors.primary : colors.textGray} />
                          <Text style={{ color: comment.myReaction === reaction ? colors.primary : colors.textGray }}>{reaction === 1 ? comment.likes : comment.dislikes}</Text>
                        </TouchableOpacity>
                      ))}
                      {isSupportOpen && <TouchableOpacity disabled={isMutationBusy || loadError || !userId} onPress={() => { if (!isSupportOpen || loadError || !userId || hasActiveMutation()) return; setReplyTo(comment); setCollapsedThreads(previous => { const next = new Set(previous); next.delete(root.id); return next; }); composerRef.current?.focus(); }} accessibilityRole="button">
                        <Text style={{ color: colors.primary, fontWeight: '600' }}>{t.reply}</Text>
                      </TouchableOpacity>}
                    </View>
                    {!isReply && replies.length > 0 && (
                      <TouchableOpacity
                        style={styles.threadToggle}
                        onPress={() => toggleThread(root.id)}
                        accessibilityRole="button"
                        accessibilityState={{ expanded: !collapsed }}
                      >
                        <Ionicons name={collapsed ? 'chevron-down' : 'chevron-up'} size={16} color={colors.primary} />
                        <Text style={styles.threadToggleText}>
                          {collapsed ? t.showReplies : t.hideReplies} ({replies.length})
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
              };

              return (
                <View key={root.id} style={styles.threadGroup}>
                  {renderComment(root, false)}
                  {!collapsed && replies.length > 0 && (
                    <View style={styles.threadReplies}>
                      {replies.map(comment => renderComment(comment, true))}
                    </View>
                  )}
                </View>
              );
            })}

            {isSupportOpen && <>
            <View style={styles.commentComposer}>
              {replyTo && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderLeftWidth: 3, borderLeftColor: colors.primary }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.primary, fontWeight: '600' }}>{t.replyingTo}: {getCommentAuthorName(replyTo)}</Text>
                    <Text numberOfLines={1} style={{ color: colors.textGray }}>{replyTo.content}</Text>
                  </View>
                  <TouchableOpacity disabled={isMutationBusy} onPress={() => setReplyTo(null)} accessibilityLabel={t.cancelReply} accessibilityRole="button">
                    <Ionicons name="close" size={22} color={colors.textGray} />
                  </TouchableOpacity>
                </View>
              )}
              <TextInput
                ref={composerRef}
                style={styles.commentInput}
                value={commentDraft}
                onChangeText={(value) => {
                  setCommentDraft(
                    Array.from(value)
                      .slice(0, MAX_COMMENT_LENGTH)
                      .join('')
                  );
                }}
                placeholder={t.commentPlaceholder}
                placeholderTextColor={colors.textLight}
                multiline
                editable={!isMutationBusy && !loadError && Boolean(userId)}
                textAlignVertical="top"
                accessibilityLabel={t.commentPlaceholder}
              />

              <View style={styles.composerFooter}>
                <Text style={styles.characterCount}>
                  {commentLength}/{MAX_COMMENT_LENGTH}
                </Text>

                <TouchableOpacity
                  style={[
                    styles.sendBtn,
                    !canSendComment &&
                      styles.sendBtnDisabled,
                  ]}
                  onPress={handleSendComment}
                  disabled={!canSendComment}
                  activeOpacity={0.85}
                  accessibilityRole="button"
                  accessibilityLabel={t.send}
                >
                  {sendingComment ? (
                    <ActivityIndicator
                      size="small"
                      color={colors.onPrimary}
                    />
                  ) : (
                    <Ionicons
                      name="send-outline"
                      size={16}
                      color={colors.onPrimary}
                    />
                  )}

                  <Text style={styles.sendBtnText}>
                    {sendingComment
                      ? t.sending
                      : t.send}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.commentHint}>
              {t.commentHint}
            </Text>
            </>}
          </View>

          {isOwner && (
            <TouchableOpacity
              style={[
                styles.deleteBtn,
                isMutationBusy &&
                  styles.disabledButton,
              ]}
              onPress={confirmDelete}
              disabled={isMutationBusy}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel={t.delete}
            >
              {deleting ? (
                <ActivityIndicator
                  size="small"
                  color={colors.error}
                />
              ) : (
                <Ionicons
                  name="trash-outline"
                  size={18}
                  color={colors.error}
                />
              )}

              <Text style={styles.deleteBtnText}>
                {deleting
                  ? t.deleting
                  : t.delete}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (
  colors: ThemeColors,
  isDark: boolean
) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark
        ? colors.background
        : colors.white,
    },

    centerContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: isDark
        ? colors.background
        : colors.white,
      padding: spacing.xl,
    },

    loadingText: {
      fontSize: fontSize.sm,
      color: colors.textGray,
      marginTop: spacing.md,
    },

    notFoundTitle: {
      fontSize: fontSize.lg,
      fontWeight: 'bold',
      color: colors.textDark,
      marginTop: spacing.md,
      textAlign: 'center',
    },

    notFoundText: {
      fontSize: fontSize.sm,
      color: colors.textGray,
      textAlign: 'center',
      marginTop: spacing.sm,
    },

    returnButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      borderRadius: borderRadius.md,
      marginTop: spacing.lg,
    },

    returnButtonText: {
      color: colors.onPrimary,
      fontWeight: '600',
    },

    secondaryButton: {
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      marginTop: spacing.sm,
    },

    secondaryButtonText: {
      color: colors.primary,
      fontSize: fontSize.sm,
      fontWeight: '600',
    },

    imageWrap: {
      position: 'relative',
    },

    image: {
      width: '100%',
      height: 320,
    },

    imagePlaceholder: {
      width: '100%',
      height: 320,
      backgroundColor: isDark
        ? colors.white
        : '#E9EEF2',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.xl,
    },

    imagePlaceholderText: {
      color: colors.textGray,
      fontSize: fontSize.sm,
      textAlign: 'center',
      marginTop: spacing.sm,
    },

    backBtn: {
      position: 'absolute',
      left: spacing.md,
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.white,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },

    body: {
      padding: spacing.md,
    },

    titleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 8,
      marginBottom: spacing.sm,
    },

    title: {
      flex: 1,
      fontSize: fontSize.lg,
      fontWeight: 'bold',
      color: colors.textDark,
      lineHeight: 24,
    },

    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 9,
      paddingVertical: 7,
      borderRadius: 9,
      maxWidth: '48%',
    },

    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },

    statusText: {
      fontSize: 10,
      fontWeight: '700',
      flexShrink: 1,
    },

    ownerBadge: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: colors.primary + '12',
      paddingHorizontal: 9,
      paddingVertical: 6,
      borderRadius: 8,
      marginBottom: spacing.sm,
    },

    ownerText: {
      fontSize: fontSize.xs,
      color: colors.primary,
      fontWeight: '600',
    },

    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 6,
    },

    metaText: {
      flexShrink: 1,
      fontSize: fontSize.sm,
      color: colors.textGray,
    },

    sectionTitle: {
      fontSize: fontSize.md,
      fontWeight: '600',
      color: colors.textDark,
      marginTop: spacing.lg,
      marginBottom: spacing.sm,
    },

    description: {
      fontSize: fontSize.sm,
      color: colors.textDark,
      lineHeight: 22,
    },

    photoRow: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: spacing.md,
    },

    photoCol: {
      flex: 1,
    },

    photoHalf: {
      width: '100%',
      height: 130,
      borderRadius: borderRadius.md,
      backgroundColor: isDark
        ? colors.white
        : colors.background,
    },

    photoPlaceholder: {
      width: '100%',
      height: 130,
      borderRadius: borderRadius.md,
      backgroundColor: isDark
        ? colors.white
        : colors.background,
      borderWidth: 1.5,
      borderColor: colors.border,
      borderStyle: 'dashed',
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.sm,
    },

    photoPlaceholderText: {
      fontSize: fontSize.xs,
      color: isDark
        ? colors.textGray
        : colors.textLight,
      textAlign: 'center',
      marginTop: 6,
      lineHeight: 16,
    },

    photoLabel: {
      fontSize: fontSize.xs,
      color: colors.textGray,
      marginTop: 6,
      textAlign: 'center',
    },

    historyRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      marginBottom: spacing.md,
    },

    historyTitle: {
      fontSize: fontSize.sm,
      color: colors.textDark,
      fontWeight: '500',
    },

    historyDate: {
      fontSize: fontSize.xs,
      color: isDark
        ? colors.textGray
        : colors.textLight,
      marginTop: 2,
    },

    actionsRow: {
      flexDirection: 'row',
      gap: 12,
      marginTop: spacing.lg,
    },

    actionBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: isDark
        ? colors.white
        : colors.background,
      paddingVertical: 14,
      paddingHorizontal: 8,
      borderRadius: borderRadius.md,
      minHeight: 48,
    },

    actionText: {
      fontSize: fontSize.sm,
      color: colors.primary,
      fontWeight: '600',
      flexShrink: 1,
      textAlign: 'center',
    },

    supportedBtn: {
      backgroundColor: colors.primary,
    },

    supportedText: {
      color: colors.onPrimary,
    },

    supportClosedRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 5,
      marginTop: spacing.sm,
    },

    supportClosedText: {
      fontSize: fontSize.xs,
      color: colors.textGray,
    },

    commentsSection: {
      marginTop: spacing.xl,
      paddingTop: spacing.lg,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },

    commentsHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: spacing.md,
    },

    commentsTitle: {
      fontSize: fontSize.md,
      fontWeight: '700',
      color: colors.textDark,
      flexShrink: 1,
    },

    commentCountBadge: {
      minWidth: 26,
      height: 24,
      paddingHorizontal: 7,
      borderRadius: 12,
      backgroundColor: colors.primary + '15',
      alignItems: 'center',
      justifyContent: 'center',
    },

    commentCountText: {
      color: colors.primary,
      fontSize: fontSize.xs,
      fontWeight: '700',
    },

    commentsLoading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: spacing.lg,
    },

    commentsLoadingText: {
      fontSize: fontSize.sm,
      color: colors.textGray,
    },

    emptyComments: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 24,
      paddingHorizontal: spacing.lg,
      backgroundColor: isDark
        ? colors.white
        : colors.background,
      borderRadius: borderRadius.md,
      marginBottom: spacing.md,
    },

    emptyCommentIcon: {
      width: 58,
      height: 58,
      borderRadius: 29,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary + '15',
      marginBottom: spacing.sm,
    },

    emptyCommentsTitle: {
      color: colors.textDark,
      fontSize: fontSize.sm,
      fontWeight: '600',
      textAlign: 'center',
    },

    emptyCommentsText: {
      color: colors.textGray,
      fontSize: fontSize.xs,
      lineHeight: 18,
      textAlign: 'center',
      marginTop: 6,
    },

    commentRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      paddingVertical: spacing.md,
    },

    threadGroup: {
      paddingBottom: 8,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },

    threadReplies: {
      marginLeft: 19,
      paddingLeft: 12,
      borderLeftWidth: 2,
      borderLeftColor: colors.primary + '40',
    },

    threadReplyRow: {
      paddingVertical: 10,
      borderBottomWidth: 0,
    },

    threadParentLabel: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 6,
    },

    threadParentText: {
      flexShrink: 1,
      color: colors.primary,
      fontSize: 12,
      fontWeight: '500',
    },

    threadToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: 5,
      paddingVertical: 9,
      marginTop: 5,
    },

    threadToggleText: {
      flexShrink: 1,
      color: colors.primary,
      fontSize: 12,
      fontWeight: '600',
    },

    commentAvatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.primary + '18',
      alignItems: 'center',
      justifyContent: 'center',
    },

    commentAvatarText: {
      color: colors.primary,
      fontSize: fontSize.md,
      fontWeight: '700',
    },

    commentBody: {
      flex: 1,
    },

    commentHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },

    commentAuthor: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },

    commentName: {
      fontSize: fontSize.sm,
      fontWeight: '600',
      color: colors.textDark,
      flexShrink: 1,
    },

    youBadge: {
      backgroundColor: colors.primary + '15',
      paddingHorizontal: 6,
      paddingVertical: 3,
      borderRadius: 5,
    },

    youBadgeText: {
      color: colors.primary,
      fontSize: 10,
      fontWeight: '600',
    },

    commentTime: {
      fontSize: fontSize.xs,
      color: colors.textGray,
      marginTop: 3,
    },

    commentText: {
      fontSize: fontSize.sm,
      color: colors.textDark,
      lineHeight: 21,
      marginTop: 7,
    },

    commentDeleteBtn: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.error + '10',
    },

    commentComposer: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: borderRadius.md,
      backgroundColor: isDark
        ? colors.white
        : colors.background,
      marginTop: spacing.md,
      padding: 12,
    },

    commentInput: {
      minHeight: 90,
      maxHeight: 180,
      fontSize: fontSize.sm,
      color: colors.textDark,
      lineHeight: 21,
      padding: 0,
    },

    composerFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },

    characterCount: {
      fontSize: fontSize.xs,
      color: colors.textGray,
    },

    sendBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
      backgroundColor: colors.primary,
      paddingHorizontal: 15,
      paddingVertical: 10,
      borderRadius: borderRadius.md,
      minHeight: 40,
    },

    sendBtnDisabled: {
      opacity: 0.45,
    },

    sendBtnText: {
      fontSize: fontSize.sm,
      color: colors.onPrimary,
      fontWeight: '600',
    },

    commentHint: {
      fontSize: fontSize.xs,
      color: colors.textGray,
      lineHeight: 17,
      marginTop: spacing.sm,
    },

    deleteBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: isDark
        ? '#3B2025'
        : '#FFF1F2',
      paddingVertical: 14,
      borderRadius: borderRadius.md,
      marginTop: spacing.lg,
    },

    deleteBtnText: {
      fontSize: fontSize.sm,
      color: colors.error,
      fontWeight: '600',
    },

    disabledButton: {
      opacity: 0.6,
    },

    errorBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: isDark
        ? '#3B2025'
        : '#FFF1F2',
      borderRadius: borderRadius.md,
      padding: 12,
      marginBottom: spacing.md,
    },

    errorBannerText: {
      flex: 1,
      fontSize: fontSize.xs,
      color: colors.error,
      fontWeight: '600',
    },
  });