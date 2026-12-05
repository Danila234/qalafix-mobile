import Card from '@/components/Card';
import { useQalaAlert } from '@/context/AlertContext';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/services/supabase';
import {
  createSupportTicket,
  deleteSupportTicket,
  getSupportTickets,
  SUPPORT_MESSAGE_MAX_LENGTH,
  SUPPORT_SUBJECT_MAX_LENGTH,
  type SupportTicket,
  type SupportTicketCategory,
  type SupportTicketStatus,
} from '@/services/supportTicketStorage';
import {
  useSettings,
  type ThemeColors,
} from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import {
  useFocusEffect,
  useRouter,
} from 'expo-router';
import {
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  AppState,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type SupportTab =
  | 'help'
  | 'create'
  | 'history';

const REFRESH_INTERVAL = 60000;
const REALTIME_DEBOUNCE = 500;

const translations = {
  ru: {
    title: 'Помощь и поддержка',
    back: 'Назад',
    help: 'Помощь',
    create: 'Написать',
    history: 'История',
    heroTitle: 'Чем мы можем помочь?',
    heroText: 'Найдите ответы на вопросы или обратитесь в поддержку QalaFix.',
    faq: 'Частые вопросы',
    contact: 'Связаться с нами',
    writeSupport: 'Написать в поддержку',
    writeSupportText: 'Вопросы, предложения и помощь',
    reportBug: 'Сообщить об ошибке',
    reportBugText: 'Помогите улучшить приложение',
    formTitle: 'Новое обращение',
    formText: 'Расскажите подробнее, с чем вам нужна помощь.',
    category: 'Категория обращения',
    categories: {
      bug: 'Ошибка приложения',
      account: 'Проблема с аккаунтом',
      suggestion: 'Предложение по улучшению',
      other: 'Другой вопрос',
    },
    subject: 'Тема обращения',
    subjectPlaceholder: 'Кратко опишите проблему',
    message: 'Сообщение',
    messagePlaceholder: 'Подробно расскажите о проблеме...',
    privacyWarning: 'Не указывайте пароли, коды подтверждения и другие конфиденциальные данные.',
    privacyText: 'Обращение сохраняется на сервере и предназначено для обработки службой поддержки.',
    send: 'Отправить обращение',
    sending: 'Отправка...',
    success: 'Обращение отправлено',
    successText: 'Ваше обращение сохранено. Ответ будет доступен в истории обращений после обработки службой поддержки.',
    error: 'Ошибка',
    validation: 'Проверьте данные',
    subjectError: 'Тема должна содержать от 3 до 100 символов.',
    messageError: 'Сообщение должно содержать от 10 до 2000 символов.',
    sendError: 'Не удалось подтвердить отправку. Проверьте историю обращений перед повторной попыткой.',
    loadError: 'Не удалось загрузить обращения.',
    retry: 'Повторить',
    historyTitle: 'Мои обращения',
    historyText: 'Отслеживайте статусы и ответы поддержки.',
    emptyTitle: 'Пока нет обращений',
    emptyText: 'Отправленные обращения будут отображаться здесь.',
    adminReply: 'Ответ поддержки',
    waitingReply: 'Ответ пока не поступил',
    deleteTicket: 'Удалить обращение',
    deleteTitle: 'Удалить обращение?',
    deleteMessage: 'Обращение и ответ поддержки будут удалены без возможности восстановления.',
    cancel: 'Отмена',
    confirmDelete: 'Удалить',
    deleteError: 'Не удалось удалить обращение.',
    statuses: {
      new: 'Новое',
      in_progress: 'В работе',
      resolved: 'Решено',
      closed: 'Закрыто',
    },
    footer: 'QalaFix · Мы ценим ваше мнение',
    questions: [
      {
        question: 'Как создать обращение?',
        answer: 'Откройте карту и нажмите кнопку создания обращения. Выберите категорию, добавьте описание, фотографию и укажите местоположение городской проблемы.',
      },
      {
        question: 'Как отслеживать статус обращения?',
        answer: 'Перейдите в раздел «Мои» и откройте нужное обращение. Там отображается его текущий статус.',
      },
      {
        question: 'Как восстановить пароль?',
        answer: 'На экране входа введите электронную почту и нажмите «Забыли пароль?». Введите полученный восьмизначный код и установите новый пароль.',
      },
      {
        question: 'Почему не приходят уведомления?',
        answer: 'Проверьте переключатель уведомлений в настройках QalaFix и разрешения телефона. В текущей версии системные уведомления зависят от подключения приложения к серверу.',
      },
      {
        question: 'Кто видит мои обращения?',
        answer: 'Опубликованные городские обращения доступны зарегистрированным пользователям. Обращения в техническую поддержку не отображаются на общей карте.',
      },
      {
        question: 'Как изменить данные профиля?',
        answer: 'Откройте профиль и нажмите кнопку редактирования. Измените необходимые данные и сохраните изменения.',
      },
      {
        question: 'Является ли QalaFix сервисом акимата?',
        answer: 'QalaFix — самостоятельный проект. Публикация обращения не означает его автоматическую передачу в официальные городские службы.',
      },
    ],
  },
  kk: {
    title: 'Көмек және қолдау',
    back: 'Артқа',
    help: 'Көмек',
    create: 'Жазу',
    history: 'Тарих',
    heroTitle: 'Қалай көмектесе аламыз?',
    heroText: 'Сұрақтарға жауап табыңыз немесе QalaFix қолдау қызметіне хабарласыңыз.',
    faq: 'Жиі қойылатын сұрақтар',
    contact: 'Бізбен байланысу',
    writeSupport: 'Қолдау қызметіне жазу',
    writeSupportText: 'Сұрақтар, ұсыныстар және көмек',
    reportBug: 'Қате туралы хабарлау',
    reportBugText: 'Қолданбаны жақсартуға көмектесіңіз',
    formTitle: 'Жаңа өтініш',
    formText: 'Қандай көмек қажет екенін толығырақ сипаттаңыз.',
    category: 'Өтініш санаты',
    categories: {
      bug: 'Қолданба қатесі',
      account: 'Аккаунт мәселесі',
      suggestion: 'Жақсарту ұсынысы',
      other: 'Басқа сұрақ',
    },
    subject: 'Өтініш тақырыбы',
    subjectPlaceholder: 'Мәселені қысқаша сипаттаңыз',
    message: 'Хабарлама',
    messagePlaceholder: 'Мәселе туралы толығырақ жазыңыз...',
    privacyWarning: 'Құпиясөздерді, растау кодтарын және басқа құпия деректерді көрсетпеңіз.',
    privacyText: 'Өтініш серверде сақталады және қолдау қызметінің өңдеуіне арналған.',
    send: 'Өтініш жіберу',
    sending: 'Жіберілуде...',
    success: 'Өтініш жіберілді',
    successText: 'Өтінішіңіз сақталды. Қолдау қызметі өңдегеннен кейін жауап өтініштер тарихында көрсетіледі.',
    error: 'Қате',
    validation: 'Деректерді тексеріңіз',
    subjectError: 'Тақырып 3-тен 100 таңбаға дейін болуы керек.',
    messageError: 'Хабарлама 10-нан 2000 таңбаға дейін болуы керек.',
    sendError: 'Жіберуді растау мүмкін болмады. Қайталап жібермес бұрын өтініштер тарихын тексеріңіз.',
    loadError: 'Өтініштерді жүктеу мүмкін болмады.',
    retry: 'Қайталау',
    historyTitle: 'Менің өтініштерім',
    historyText: 'Өтініштердің күйлері мен жауаптарын бақылаңыз.',
    emptyTitle: 'Әзірге өтініштер жоқ',
    emptyText: 'Жіберілген өтініштер осы жерде көрсетіледі.',
    adminReply: 'Қолдау қызметінің жауабы',
    waitingReply: 'Жауап әлі келген жоқ',
    deleteTicket: 'Өтінішті жою',
    deleteTitle: 'Өтінішті жою керек пе?',
    deleteMessage: 'Өтініш пен қолдау жауабы біржола жойылады.',
    cancel: 'Бас тарту',
    confirmDelete: 'Жою',
    deleteError: 'Өтінішті жою мүмкін болмады.',
    statuses: {
      new: 'Жаңа',
      in_progress: 'Өңделуде',
      resolved: 'Шешілді',
      closed: 'Жабылды',
    },
    footer: 'QalaFix · Сіздің пікіріңізді бағалаймыз',
    questions: [
      {
        question: 'Өтінішті қалай жасауға болады?',
        answer: 'Картаны ашып, өтініш жасау батырмасын басыңыз. Санатты таңдап, сипаттаманы, фотосуретті және мәселенің орналасқан жерін қосыңыз.',
      },
      {
        question: 'Өтініштің күйін қалай бақылауға болады?',
        answer: '«Менің» бөліміне өтіп, қажетті өтінішті ашыңыз. Онда өтініштің ағымдағы күйі көрсетіледі.',
      },
      {
        question: 'Құпиясөзді қалай қалпына келтіруге болады?',
        answer: 'Кіру экранында электрондық поштаңызды енгізіп, құпиясөзді қалпына келтіру батырмасын басыңыз. Сегіз таңбалы кодты енгізіп, жаңа құпиясөз орнатыңыз.',
      },
      {
        question: 'Неліктен хабарландырулар келмейді?',
        answer: 'QalaFix баптауларындағы хабарландыруларды және телефон рұқсаттарын тексеріңіз. Қазіргі нұсқада жүйелік хабарландырулар қолданбаның серверге қосылуына байланысты.',
      },
      {
        question: 'Өтініштерімді кім көре алады?',
        answer: 'Жарияланған қалалық өтініштерді тіркелген пайдаланушылар көре алады. Техникалық қолдау өтініштері жалпы картада көрсетілмейді.',
      },
      {
        question: 'Профиль деректерін қалай өзгертуге болады?',
        answer: 'Профильді ашып, өңдеу батырмасын басыңыз. Қажетті деректерді өзгертіп, сақтаңыз.',
      },
      {
        question: 'QalaFix әкімдіктің ресми сервисі ме?',
        answer: 'QalaFix — тәуелсіз жоба. Өтінішті жариялау оның ресми қалалық қызметтерге автоматты түрде жіберілгенін білдірмейді.',
      },
    ],
  },
  en: {
    title: 'Help and support',
    back: 'Back',
    help: 'Help',
    create: 'Contact',
    history: 'History',
    heroTitle: 'How can we help?',
    heroText: 'Find answers to your questions or contact QalaFix support.',
    faq: 'Frequently asked questions',
    contact: 'Contact us',
    writeSupport: 'Contact support',
    writeSupportText: 'Questions, suggestions and assistance',
    reportBug: 'Report a bug',
    reportBugText: 'Help us improve the application',
    formTitle: 'New support ticket',
    formText: 'Tell us what you need help with.',
    category: 'Ticket category',
    categories: {
      bug: 'Application bug',
      account: 'Account issue',
      suggestion: 'Improvement suggestion',
      other: 'Other question',
    },
    subject: 'Subject',
    subjectPlaceholder: 'Briefly describe the issue',
    message: 'Message',
    messagePlaceholder: 'Describe the issue in detail...',
    privacyWarning: 'Do not include passwords, verification codes or other confidential information.',
    privacyText: 'Your ticket is stored on the server for processing by the support team.',
    send: 'Submit ticket',
    sending: 'Sending...',
    success: 'Ticket submitted',
    successText: 'Your ticket has been saved. A response will appear in your ticket history once support processes it.',
    error: 'Error',
    validation: 'Check your details',
    subjectError: 'The subject must contain between 3 and 100 characters.',
    messageError: 'The message must contain between 10 and 2000 characters.',
    sendError: 'Submission could not be confirmed. Check your ticket history before trying again.',
    loadError: 'Unable to load support tickets.',
    retry: 'Retry',
    historyTitle: 'My support tickets',
    historyText: 'Track ticket statuses and support responses.',
    emptyTitle: 'No support tickets yet',
    emptyText: 'Your submitted tickets will appear here.',
    adminReply: 'Support response',
    waitingReply: 'No response yet',
    deleteTicket: 'Delete ticket',
    deleteTitle: 'Delete ticket?',
    deleteMessage: 'The ticket and support response will be permanently deleted.',
    cancel: 'Cancel',
    confirmDelete: 'Delete',
    deleteError: 'Unable to delete ticket.',
    statuses: {
      new: 'New',
      in_progress: 'In progress',
      resolved: 'Resolved',
      closed: 'Closed',
    },
    footer: 'QalaFix · We value your feedback',
    questions: [
      {
        question: 'How do I create a report?',
        answer: 'Open the map and tap the create report button. Select a category, add a description, photograph and location of the urban issue.',
      },
      {
        question: 'How do I track a report?',
        answer: 'Open My reports and select the relevant report to view its current status.',
      },
      {
        question: 'How do I reset my password?',
        answer: 'Enter your email on the sign-in screen and tap Forgot password. Enter the eight-digit recovery code and set a new password.',
      },
      {
        question: 'Why am I not receiving notifications?',
        answer: 'Check notification settings in QalaFix and your device permissions. In the current version, system notifications depend on the application being connected to the server.',
      },
      {
        question: 'Who can see my reports?',
        answer: 'Published urban reports are visible to registered users. Technical support tickets are not displayed on the shared map.',
      },
      {
        question: 'How do I edit my profile?',
        answer: 'Open your profile and tap the edit button. Update the necessary information and save your changes.',
      },
      {
        question: 'Is QalaFix an official government service?',
        answer: 'QalaFix is an independent project. Publishing a report does not automatically submit it to official municipal services.',
      },
    ],
  },
};

const categoryOptions = [
  {
    id: 'bug',
    icon: 'bug-outline',
  },
  {
    id: 'account',
    icon: 'person-outline',
  },
  {
    id: 'suggestion',
    icon: 'bulb-outline',
  },
  {
    id: 'other',
    icon: 'chatbubble-outline',
  },
] as const;

function getStatusColor(
  status: SupportTicketStatus,
  colors: ThemeColors
) {
  switch (status) {
    case 'new':
      return colors.warning;
    case 'in_progress':
      return colors.primary;
    case 'resolved':
      return colors.success;
    case 'closed':
      return colors.textGray;
    default:
      return colors.textGray;
  }
}

export default function SupportScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { user } = useAuth();
  const userId = user?.id;

  const { alert } = useQalaAlert();
  const { colors, language } = useSettings();

  const t = translations[language];

  const styles = useMemo(
    () => createStyles(colors),
    [colors]
  );

  const [activeTab, setActiveTab] =
    useState<SupportTab>('help');

  const [openedQuestion, setOpenedQuestion] =
    useState<number | null>(null);

  const [category, setCategory] =
    useState<SupportTicketCategory>('other');

  const [subject, setSubject] =
    useState('');

  const [message, setMessage] =
    useState('');

  const [sending, setSending] =
    useState(false);

  const [tickets, setTickets] =
    useState<SupportTicket[]>([]);

  const [loadedUserId, setLoadedUserId] =
    useState<string | undefined>();

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [loadError, setLoadError] =
    useState(false);

  const [expandedTickets, setExpandedTickets] =
    useState<Set<string>>(new Set());

  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const deletingRef = useRef(new Set<string>());
  const deletedRef = useRef(new Set<string>());
  const sendingRef = useRef(false);
  const focusedRef = useRef(false);
  const userIdRef = useRef(userId);
  const focusVersionRef = useRef(0);

  const refreshRef =
    useRef<(() => void) | null>(null);

  userIdRef.current = userId;

  const tabs = [
    {
      id: 'help',
      title: t.help,
      icon: 'help-circle-outline',
    },
    {
      id: 'create',
      title: t.create,
      icon: 'create-outline',
    },
    {
      id: 'history',
      title: t.history,
      icon: 'time-outline',
    },
  ] as const;

  useFocusEffect(
    useCallback(() => {
      focusedRef.current = true;

      const focusVersion =
        ++focusVersionRef.current;

      let active = true;
      let running = false;
      let pending = false;

      let debounceTimer:
        | ReturnType<typeof setTimeout>
        | undefined;

      setLoading(true);
      setLoadError(false);

      if (!userId) {
        setTickets([]);
        setLoadedUserId(undefined);
        setLoading(false);
        setRefreshing(false);

        return () => {
          active = false;
          focusedRef.current = false;
        };
      }

      const isActive = () =>
        active &&
        userIdRef.current === userId &&
        focusVersionRef.current ===
          focusVersion;

      const loadTickets = async () => {
        if (!isActive()) {
          return;
        }

        if (running) {
          pending = true;
          return;
        }

        running = true;
        pending = false;

        try {
          const result =
            await getSupportTickets();

          if (isActive()) {
            setTickets(result.filter(ticket => !deletedRef.current.has(ticket.id)));
            setLoadedUserId(userId);
            setLoadError(false);

            const ids = new Set(
              result.map(ticket => ticket.id)
            );

            setExpandedTickets(previous =>
              new Set(
                Array.from(previous).filter(
                  id => ids.has(id)
                )
              )
            );
          }
        } catch (error) {
          if (isActive()) {
            console.error(
              'Ошибка загрузки поддержки:',
              error
            );

            setLoadError(true);
          }
        } finally {
          running = false;

          if (isActive()) {
            setLoading(false);
            setRefreshing(false);

            if (pending) {
              pending = false;
              void loadTickets();
            }
          }
        }
      };

      const scheduleRefresh = () => {
        if (!isActive()) {
          return;
        }

        if (debounceTimer !== undefined) {
          clearTimeout(debounceTimer);
        }

        debounceTimer = setTimeout(() => {
          debounceTimer = undefined;
          void loadTickets();
        }, REALTIME_DEBOUNCE);
      };

      refreshRef.current = () => {
        void loadTickets();
      };

      void loadTickets();

      const channel = supabase
        .channel(
          `qalafix-support-${userId}-${Date.now()}`
        )
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'support_tickets',
            filter: `user_id=eq.${userId}`,
          },
          scheduleRefresh
        )
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'support_tickets',
            filter: `user_id=eq.${userId}`,
          },
          scheduleRefresh
        )
        .on(
          'postgres_changes',
          {
            event: 'DELETE',
            schema: 'public',
            table: 'support_tickets',
          },
          scheduleRefresh
        )
        .subscribe(status => {
          if (
            isActive() &&
            status === 'SUBSCRIBED'
          ) {
            scheduleRefresh();
          }
        });

      const interval = setInterval(() => {
        if (
          AppState.currentState === 'active'
        ) {
          void loadTickets();
        }
      }, REFRESH_INTERVAL);

      const subscription =
        AppState.addEventListener(
          'change',
          state => {
            if (state === 'active') {
              scheduleRefresh();
            }
          }
        );

      return () => {
        active = false;
        focusedRef.current = false;
        refreshRef.current = null;

        if (debounceTimer !== undefined) {
          clearTimeout(debounceTimer);
        }

        clearInterval(interval);
        subscription.remove();

        void supabase.removeChannel(channel);
      };
    }, [userId])
  );

  const visibleTickets =
    userId && loadedUserId === userId
      ? tickets
      : [];

  const handleBack = () => {
    Keyboard.dismiss();

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(
        '/screens/SettingsScreen'
      );
    }
  };

  const changeTab = (
    tab: SupportTab
  ) => {
    Keyboard.dismiss();
    setActiveTab(tab);

    if (tab === 'history') {
      refreshRef.current?.();
    }
  };

  const openForm = (
    selectedCategory: SupportTicketCategory
  ) => {
    if (sendingRef.current) {
      return;
    }

    setCategory(selectedCategory);
    changeTab('create');
  };

  const handleRefresh = () => {
    setRefreshing(true);
    refreshRef.current?.();
  };

  const handleSend = async () => {
    if (
      sendingRef.current ||
      !userId
    ) {
      return;
    }

    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (
      Array.from(cleanSubject).length < 3 ||
      Array.from(cleanSubject).length >
        SUPPORT_SUBJECT_MAX_LENGTH
    ) {
      alert(
        t.validation,
        t.subjectError,
        undefined,
        { type: 'warning' }
      );

      return;
    }

    if (
      Array.from(cleanMessage).length < 10 ||
      Array.from(cleanMessage).length >
        SUPPORT_MESSAGE_MAX_LENGTH
    ) {
      alert(
        t.validation,
        t.messageError,
        undefined,
        { type: 'warning' }
      );

      return;
    }

    Keyboard.dismiss();

    sendingRef.current = true;
    setSending(true);

    const expectedUserId = userId;
    const focusVersion =
      focusVersionRef.current;

    const isActive = () =>
      focusedRef.current &&
      userIdRef.current === expectedUserId &&
      focusVersionRef.current ===
        focusVersion;

    try {
      await createSupportTicket({
        category,
        subject: cleanSubject,
        message: cleanMessage,
      });

      if (
        userIdRef.current === expectedUserId
      ) {
        setSubject('');
        setMessage('');
        setCategory('other');
      }

      if (isActive()) {
        setActiveTab('history');
        refreshRef.current?.();

        alert(
          t.success,
          t.successText,
          undefined,
          { type: 'success' }
        );
      }
    } catch (error) {
      console.error(
        'Ошибка отправки в поддержку:',
        error
      );

      if (isActive()) {
        refreshRef.current?.();

        alert(
          t.error,
          t.sendError,
          undefined,
          { type: 'error' }
        );
      }
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };

  const confirmDeleteTicket = (ticket: SupportTicket) => {
    if (!userId || ticket.userId !== userId || deletingRef.current.has(ticket.id)) return;
    const expectedUserId = userId;
    alert(t.deleteTitle, t.deleteMessage, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.confirmDelete,
        style: 'destructive',
        onPress: async () => {
          if (userIdRef.current !== expectedUserId || deletingRef.current.has(ticket.id) || deletedRef.current.has(ticket.id)) return;
          deletingRef.current.add(ticket.id);
          setDeletingIds(new Set(deletingRef.current));
          try {
            await deleteSupportTicket(ticket.id, expectedUserId);
            deletedRef.current.add(ticket.id);
            if (userIdRef.current === expectedUserId) {
              setTickets(previous => previous.filter(item => item.id !== ticket.id));
              setExpandedTickets(previous => {
                const next = new Set(previous);
                next.delete(ticket.id);
                return next;
              });
            }
          } catch (error) {
            console.error('Ошибка удаления обращения:', error);
            if (focusedRef.current && userIdRef.current === expectedUserId) {
              alert(t.error, t.deleteError, undefined, { type: 'error' });
            }
          } finally {
            deletingRef.current.delete(ticket.id);
            setDeletingIds(new Set(deletingRef.current));
            refreshRef.current?.();
          }
        },
      },
    ], { type: 'delete', cancelable: true });
  };

  const toggleTicket = (
    ticketId: string
  ) => {
    setExpandedTickets(previous => {
      const next = new Set(previous);

      if (next.has(ticketId)) {
        next.delete(ticketId);
      } else {
        next.add(ticketId);
      }

      return next;
    });
  };

  const formatDate = (
    value: string
  ) => {
    const date = new Date(value);

    if (
      Number.isNaN(date.getTime())
    ) {
      return '—';
    }

    const locale =
      language === 'ru'
        ? 'ru-RU'
        : language === 'kk'
          ? 'kk-KZ'
          : 'en-GB';

    return date.toLocaleString(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderHelp = () => (
    <>
      <View style={styles.hero}>
        <View style={styles.heroIcon}>
          <Ionicons
            name="headset-outline"
            size={38}
            color={colors.primary}
          />
        </View>

        <Text style={styles.heroTitle}>
          {t.heroTitle}
        </Text>

        <Text style={styles.heroText}>
          {t.heroText}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>
        {t.faq}
      </Text>

      <Card style={styles.faqCard}>
        {t.questions.map((item, index) => {
          const expanded =
            openedQuestion === index;

          return (
            <View
              key={index}
              style={[
                styles.faqItem,
                index ===
                  t.questions.length - 1 &&
                  styles.lastRow,
              ]}
            >
              <TouchableOpacity
                style={styles.faqHeader}
                onPress={() =>
                  setOpenedQuestion(
                    expanded ? null : index
                  )
                }
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityState={{
                  expanded,
                }}
              >
                <View style={styles.questionIcon}>
                  <Ionicons
                    name="help-outline"
                    size={19}
                    color={colors.primary}
                  />
                </View>

                <Text
                  style={[
                    styles.questionText,
                    expanded && {
                      color: colors.primary,
                    },
                  ]}
                >
                  {item.question}
                </Text>

                <Ionicons
                  name={
                    expanded
                      ? 'chevron-up'
                      : 'chevron-down'
                  }
                  size={18}
                  color={colors.textGray}
                />
              </TouchableOpacity>

              {expanded && (
                <Text style={styles.answerText}>
                  {item.answer}
                </Text>
              )}
            </View>
          );
        })}
      </Card>

      <Text style={styles.sectionTitle}>
        {t.contact}
      </Text>

      <Card style={styles.contactCard}>
        <TouchableOpacity
          style={styles.contactRow}
          onPress={() => openForm('other')}
          activeOpacity={0.7}
        >
          <View style={styles.contactIcon}>
            <Ionicons
              name="chatbubbles-outline"
              size={24}
              color={colors.primary}
            />
          </View>

          <View style={styles.flex}>
            <Text style={styles.contactTitle}>
              {t.writeSupport}
            </Text>

            <Text style={styles.contactText}>
              {t.writeSupportText}
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={18}
            color={colors.textLight}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.contactRow,
            styles.lastRow,
          ]}
          onPress={() => openForm('bug')}
          activeOpacity={0.7}
        >
          <View style={styles.contactIcon}>
            <Ionicons
              name="bug-outline"
              size={24}
              color={colors.primary}
            />
          </View>

          <View style={styles.flex}>
            <Text style={styles.contactTitle}>
              {t.reportBug}
            </Text>

            <Text style={styles.contactText}>
              {t.reportBugText}
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={18}
            color={colors.textLight}
          />
        </TouchableOpacity>
      </Card>
    </>
  );

  const renderForm = () => (
    <>
      <View style={styles.hero}>
        <View style={styles.heroIcon}>
          <Ionicons
            name="chatbubble-ellipses-outline"
            size={38}
            color={colors.primary}
          />
        </View>

        <Text style={styles.heroTitle}>
          {t.formTitle}
        </Text>

        <Text style={styles.heroText}>
          {t.formText}
        </Text>
      </View>

      <Card style={styles.formCard}>
        <Text style={styles.label}>
          {t.category}
        </Text>

        <View style={styles.categoryList}>
          {categoryOptions.map(item => {
            const selected =
              category === item.id;

            return (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.categoryRow,
                  selected &&
                    styles.categorySelected,
                ]}
                onPress={() =>
                  setCategory(item.id)
                }
                disabled={sending}
                activeOpacity={0.7}
                accessibilityRole="radio"
                accessibilityState={{
                  checked: selected,
                  disabled: sending,
                }}
              >
                <Ionicons
                  name={item.icon}
                  size={21}
                  color={
                    selected
                      ? colors.primary
                      : colors.textGray
                  }
                />

                <Text
                  style={[
                    styles.categoryText,
                    selected && {
                      color: colors.primary,
                      fontWeight: '600',
                    },
                  ]}
                >
                  {t.categories[item.id]}
                </Text>

                <Ionicons
                  name={
                    selected
                      ? 'checkmark-circle'
                      : 'ellipse-outline'
                  }
                  size={21}
                  color={
                    selected
                      ? colors.primary
                      : colors.textLight
                  }
                />
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.label}>
          {t.subject}
        </Text>

        <TextInput
          style={styles.input}
          value={subject}
          onChangeText={setSubject}
          placeholder={t.subjectPlaceholder}
          placeholderTextColor={colors.textLight}
          maxLength={SUPPORT_SUBJECT_MAX_LENGTH}
          editable={!sending}
          accessibilityLabel={t.subject}
        />

        <Text style={styles.counter}>
          {subject.length} / {SUPPORT_SUBJECT_MAX_LENGTH}
        </Text>

        <Text style={styles.label}>
          {t.message}
        </Text>

        <TextInput
          style={[
            styles.input,
            styles.messageInput,
          ]}
          value={message}
          onChangeText={setMessage}
          placeholder={t.messagePlaceholder}
          placeholderTextColor={colors.textLight}
          maxLength={SUPPORT_MESSAGE_MAX_LENGTH}
          multiline
          textAlignVertical="top"
          editable={!sending}
          accessibilityLabel={t.message}
        />

        <Text style={styles.counter}>
          {message.length} / {SUPPORT_MESSAGE_MAX_LENGTH}
        </Text>

        <View style={styles.warningBox}>
          <Ionicons
            name="shield-checkmark-outline"
            size={22}
            color={colors.primary}
          />

          <Text style={styles.warningText}>
            {t.privacyWarning}
          </Text>
        </View>

        <Text style={styles.privacyText}>
          {t.privacyText}
        </Text>

        <TouchableOpacity
          style={[
            styles.sendButton,
            sending && styles.disabled,
          ]}
          onPress={handleSend}
          disabled={sending || !userId}
          activeOpacity={0.8}
          accessibilityRole="button"
        >
          {sending ? (
            <ActivityIndicator
              size="small"
              color={colors.onPrimary}
            />
          ) : (
            <Ionicons
              name="send-outline"
              size={20}
              color={colors.onPrimary}
            />
          )}

          <Text style={styles.sendText}>
            {sending ? t.sending : t.send}
          </Text>
        </TouchableOpacity>
      </Card>
    </>
  );

  const renderHistory = () => (
    <>
      <View style={styles.hero}>
        <View style={styles.heroIcon}>
          <Ionicons
            name="time-outline"
            size={38}
            color={colors.primary}
          />
        </View>

        <Text style={styles.heroTitle}>
          {t.historyTitle}
        </Text>

        <Text style={styles.heroText}>
          {t.historyText}
        </Text>
      </View>

      {loadError && (
        <View style={styles.errorBox}>
          <Ionicons
            name="cloud-offline-outline"
            size={23}
            color={colors.error}
          />

          <Text style={styles.errorText}>
            {t.loadError}
          </Text>

          <TouchableOpacity
            onPress={handleRefresh}
          >
            <Text style={styles.retryText}>
              {t.retry}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {loading &&
      visibleTickets.length === 0 ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator
            size="large"
            color={colors.primary}
          />
        </View>
      ) : visibleTickets.length === 0 &&
        !loadError ? (
        <Card style={styles.emptyCard}>
          <View style={styles.emptyIcon}>
            <Ionicons
              name="document-text-outline"
              size={40}
              color={colors.textLight}
            />
          </View>

          <Text style={styles.emptyTitle}>
            {t.emptyTitle}
          </Text>

          <Text style={styles.emptyText}>
            {t.emptyText}
          </Text>

          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => openForm('other')}
            activeOpacity={0.7}
          >
            <Ionicons
              name="add"
              size={21}
              color={colors.primary}
            />

            <Text style={styles.emptyButtonText}>
              {t.formTitle}
            </Text>
          </TouchableOpacity>
        </Card>
      ) : (
        visibleTickets.map(ticket => {
          const expanded =
            expandedTickets.has(ticket.id);

          const statusColor =
            getStatusColor(
              ticket.status,
              colors
            );

          const categoryIcon =
            categoryOptions.find(
              item =>
                item.id === ticket.category
            )?.icon ?? 'chatbubble-outline';

          return (
            <Card
              key={ticket.id}
              style={styles.ticketCard}
            >
              <TouchableOpacity
                onPress={() =>
                  toggleTicket(ticket.id)
                }
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityState={{
                  expanded,
                }}
              >
                <View style={styles.ticketTop}>
                  <View style={styles.ticketIcon}>
                    <Ionicons
                      name={categoryIcon}
                      size={23}
                      color={colors.primary}
                    />
                  </View>

                  <View style={styles.flex}>
                    <Text
                      style={styles.ticketCategory}
                    >
                      {t.categories[ticket.category]}
                    </Text>

                    <Text
                      style={styles.ticketDate}
                    >
                      {formatDate(ticket.createdAt)}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor:
                          statusColor + '18',
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.statusDot,
                        {
                          backgroundColor:
                            statusColor,
                        },
                      ]}
                    />

                    <Text
                      style={[
                        styles.statusText,
                        {
                          color: statusColor,
                        },
                      ]}
                    >
                      {t.statuses[ticket.status]}
                    </Text>
                  </View>
                </View>

                <Text style={styles.ticketSubject}>
                  {ticket.subject}
                </Text>

                <Text
                  style={styles.ticketMessage}
                  numberOfLines={
                    expanded ? undefined : 2
                  }
                >
                  {ticket.message}
                </Text>

                <View style={styles.ticketBottom}>
                  <Ionicons
                    name={
                      ticket.adminReply
                        ? 'chatbubble-ellipses-outline'
                        : 'time-outline'
                    }
                    size={16}
                    color={
                      ticket.adminReply
                        ? colors.primary
                        : colors.textGray
                    }
                  />

                  <Text
                    style={[
                      styles.replyIndicator,
                      ticket.adminReply && {
                        color: colors.primary,
                      },
                    ]}
                  >
                    {ticket.adminReply
                      ? t.adminReply
                      : t.waitingReply}
                  </Text>

                  <Ionicons
                    name={
                      expanded
                        ? 'chevron-up'
                        : 'chevron-down'
                    }
                    size={19}
                    color={colors.textGray}
                  />
                </View>
              </TouchableOpacity>

              {expanded &&
                !!ticket.adminReply && (
                  <View style={styles.replyBox}>
                    <View style={styles.replyHeader}>
                      <Ionicons
                        name="headset-outline"
                        size={20}
                        color={colors.primary}
                      />

                      <Text style={styles.replyTitle}>
                        {t.adminReply}
                      </Text>
                    </View>

                    <Text
                      style={styles.replyMessage}
                    >
                      {ticket.adminReply}
                    </Text>
                  </View>
                )}
              <TouchableOpacity
                style={[styles.deleteTicketButton, deletingIds.has(ticket.id) && styles.disabled]}
                onPress={() => confirmDeleteTicket(ticket)}
                disabled={deletingIds.has(ticket.id)}
                accessibilityRole="button"
                accessibilityLabel={t.deleteTicket}
              >
                {deletingIds.has(ticket.id) ? (
                  <ActivityIndicator size="small" color={colors.error} />
                ) : (
                  <Ionicons name="trash-outline" size={18} color={colors.error} />
                )}
                <Text style={styles.deleteTicketText}>{t.deleteTicket}</Text>
              </TouchableOpacity>
            </Card>
          );
        })
      )}
    </>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === 'ios'
          ? 'padding'
          : undefined
      }
    >
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 12,
          },
        ]}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel={t.back}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={colors.textDark}
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          {t.title}
        </Text>

        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.tabsWrapper}>
        <View style={styles.tabs}>
          {tabs.map(tab => {
            const selected =
              activeTab === tab.id;

            return (
              <TouchableOpacity
                key={tab.id}
                style={[
                  styles.tab,
                  selected && styles.activeTab,
                ]}
                onPress={() =>
                  changeTab(tab.id)
                }
                activeOpacity={0.75}
                accessibilityRole="tab"
                accessibilityState={{
                  selected,
                }}
              >
                <Ionicons
                  name={tab.icon}
                  size={19}
                  color={
                    selected
                      ? colors.onPrimary
                      : colors.textGray
                  }
                />

                <Text
                  style={[
                    styles.tabText,
                    selected &&
                      styles.activeTabText,
                  ]}
                >
                  {tab.title}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <ScrollView
        key={activeTab}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scroll,
          {
            paddingBottom:
              insets.bottom + 24,
          },
        ]}
        refreshControl={
          activeTab === 'history' ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          ) : undefined
        }
      >
        {activeTab === 'help' &&
          renderHelp()}

        {activeTab === 'create' &&
          renderForm()}

        {activeTab === 'history' &&
          renderHistory()}

        <View style={styles.footer}>
          <Ionicons
            name="heart-outline"
            size={20}
            color={colors.primary}
          />

          <Text style={styles.footerText}>
            {t.footer}
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (
  colors: ThemeColors
) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    flex: {
      flex: 1,
    },

    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingBottom: 16,
      backgroundColor: colors.background,
    },

    backButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.white,
      alignItems: 'center',
      justifyContent: 'center',
    },

    headerTitle: {
      flex: 1,
      fontSize: 18,
      fontWeight: '700',
      color: colors.textDark,
      textAlign: 'center',
      marginHorizontal: 8,
    },

    headerSpacer: {
      width: 40,
      height: 40,
    },

    tabsWrapper: {
      paddingHorizontal: 16,
      paddingBottom: 8,
    },

    tabs: {
      flexDirection: 'row',
      backgroundColor: colors.white,
      borderRadius: 15,
      padding: 5,
      gap: 5,
      borderWidth: 1,
      borderColor: colors.border,
    },

    tab: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 11,
      paddingVertical: 12,
      paddingHorizontal: 4,
      gap: 6,
    },

    activeTab: {
      backgroundColor: colors.primary,
    },

    tabText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textGray,
    },

    activeTabText: {
      color: colors.onPrimary,
    },

    scroll: {
      paddingHorizontal: 16,
    },

    hero: {
      alignItems: 'center',
      paddingTop: 24,
      paddingBottom: 28,
      paddingHorizontal: 10,
    },

    heroIcon: {
      width: 78,
      height: 78,
      borderRadius: 24,
      backgroundColor:
        colors.primary + '15',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 18,
    },

    heroTitle: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.textDark,
      textAlign: 'center',
    },

    heroText: {
      fontSize: 14,
      lineHeight: 22,
      color: colors.textGray,
      textAlign: 'center',
      marginTop: 10,
      maxWidth: 320,
    },

    sectionTitle: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.textDark,
      marginBottom: 12,
      marginTop: 6,
    },

    faqCard: {
      paddingVertical: 4,
      marginBottom: 22,
    },

    faqItem: {
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },

    lastRow: {
      borderBottomWidth: 0,
    },

    faqHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },

    questionIcon: {
      width: 32,
      height: 32,
      borderRadius: 10,
      backgroundColor:
        colors.primary + '12',
      alignItems: 'center',
      justifyContent: 'center',
    },

    questionText: {
      flex: 1,
      fontSize: 14,
      lineHeight: 21,
      fontWeight: '600',
      color: colors.textDark,
    },

    answerText: {
      fontSize: 14,
      lineHeight: 23,
      color: colors.textGray,
      paddingTop: 12,
      paddingLeft: 42,
      paddingRight: 4,
    },

    contactCard: {
      paddingVertical: 4,
    },

    contactRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },

    contactIcon: {
      width: 46,
      height: 46,
      borderRadius: 14,
      backgroundColor:
        colors.primary + '12',
      alignItems: 'center',
      justifyContent: 'center',
    },

    contactTitle: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.textDark,
    },

    contactText: {
      fontSize: 12,
      lineHeight: 18,
      color: colors.textGray,
      marginTop: 4,
    },

    formCard: {
      padding: 16,
    },

    label: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textDark,
      marginBottom: 10,
    },

    categoryList: {
      gap: 9,
      marginBottom: 22,
    },

    categoryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 13,
      minHeight: 52,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      backgroundColor: colors.background,
    },

    categorySelected: {
      borderColor: colors.primary,
      backgroundColor:
        colors.primary + '0D',
    },

    categoryText: {
      flex: 1,
      fontSize: 14,
      lineHeight: 20,
      color: colors.textDark,
    },

    input: {
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 13,
      minHeight: 50,
      fontSize: 14,
      color: colors.textDark,
    },

    messageInput: {
      minHeight: 160,
      lineHeight: 22,
    },

    counter: {
      fontSize: 11,
      color: colors.textGray,
      textAlign: 'right',
      marginTop: 7,
      marginBottom: 18,
    },

    warningBox: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      padding: 12,
      borderRadius: 12,
      backgroundColor:
        colors.primary + '0D',
      marginBottom: 12,
    },

    warningText: {
      flex: 1,
      fontSize: 12,
      lineHeight: 19,
      color: colors.textGray,
    },

    privacyText: {
      fontSize: 12,
      lineHeight: 19,
      color: colors.textGray,
      marginBottom: 16,
    },

    sendButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary,
      borderRadius: 13,
      minHeight: 52,
      padding: 14,
      gap: 10,
    },

    sendText: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.onPrimary,
      textAlign: 'center',
    },

    disabled: {
      opacity: 0.6,
    },

    loadingBox: {
      paddingVertical: 50,
      alignItems: 'center',
    },

    errorBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      padding: 14,
      backgroundColor:
        colors.error + '10',
      borderRadius: 12,
      marginBottom: 14,
    },

    errorText: {
      flex: 1,
      fontSize: 13,
      lineHeight: 20,
      color: colors.error,
    },

    retryText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.primary,
    },

    emptyCard: {
      alignItems: 'center',
      paddingVertical: 30,
      paddingHorizontal: 18,
    },

    emptyIcon: {
      width: 76,
      height: 76,
      borderRadius: 24,
      backgroundColor: colors.background,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 18,
    },

    emptyTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.textDark,
      textAlign: 'center',
    },

    emptyText: {
      fontSize: 14,
      lineHeight: 22,
      color: colors.textGray,
      textAlign: 'center',
      marginTop: 8,
    },

    emptyButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor:
        colors.primary + '12',
      borderRadius: 12,
      paddingHorizontal: 18,
      paddingVertical: 12,
      gap: 6,
      marginTop: 20,
    },

    emptyButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.primary,
    },

    deleteTicketButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      marginTop: 14,
      padding: 12,
      borderRadius: 12,
      backgroundColor: colors.error + '12',
    },
    deleteTicketText: {
      color: colors.error,
      fontSize: 13,
      fontWeight: '600',
    },
    ticketCard: {
      padding: 15,
      marginBottom: 12,
    },

    ticketTop: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 14,
    },

    ticketIcon: {
      width: 42,
      height: 42,
      borderRadius: 13,
      backgroundColor:
        colors.primary + '12',
      alignItems: 'center',
      justifyContent: 'center',
    },

    ticketCategory: {
      fontSize: 12,
      lineHeight: 17,
      fontWeight: '600',
      color: colors.primary,
    },

    ticketDate: {
      fontSize: 11,
      color: colors.textGray,
      marginTop: 4,
    },

    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 9,
      paddingVertical: 6,
      borderRadius: 20,
      maxWidth: '38%',
    },

    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },

    statusText: {
      flexShrink: 1,
      fontSize: 11,
      fontWeight: '700',
    },

    ticketSubject: {
      fontSize: 17,
      lineHeight: 24,
      fontWeight: '700',
      color: colors.textDark,
      marginBottom: 7,
    },

    ticketMessage: {
      fontSize: 14,
      lineHeight: 22,
      color: colors.textGray,
    },

    ticketBottom: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      marginTop: 14,
      paddingTop: 12,
    },

    replyIndicator: {
      flex: 1,
      fontSize: 12,
      color: colors.textGray,
    },

    replyBox: {
      padding: 14,
      borderRadius: 12,
      backgroundColor:
        colors.primary + '0D',
      borderLeftWidth: 3,
      borderLeftColor: colors.primary,
      marginTop: 14,
    },

    replyHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 9,
    },

    replyTitle: {
      flex: 1,
      fontSize: 14,
      fontWeight: '700',
      color: colors.primary,
    },

    replyMessage: {
      fontSize: 14,
      lineHeight: 22,
      color: colors.textDark,
    },

    footer: {
      alignItems: 'center',
      paddingTop: 28,
      paddingBottom: 12,
      gap: 8,
    },

    footerText: {
      fontSize: 12,
      color: colors.textGray,
      textAlign: 'center',
    },
  });