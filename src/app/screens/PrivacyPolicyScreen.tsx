import Card from '@/components/Card';
import { useSettings } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const translations = {
  ru: {
    title: 'Конфиденциальность',
    policy: 'Политика конфиденциальности',
    subtitle: 'Ваши данные и конфиденциальность в QalaFix',
    back: 'Назад',
    footer: 'QalaFix · Алматы · Казахстан',
    sections: [
      {
        title: 'Общие положения',
        text: 'QalaFix — приложение для информирования о городских проблемах Алматы. Настоящая политика описывает, какие данные обрабатываются при использовании приложения и для каких целей они используются.',
      },
      {
        title: 'Какие данные мы обрабатываем',
        text: 'При регистрации обрабатываются ваше имя и адрес электронной почты. Для авторизации используется пароль.\n\nВы можете дополнительно указать номер телефона, контактную электронную почту, район проживания и фотографию профиля.\n\nТакже обрабатываются созданные вами обращения, комментарии, реакции, голоса поддержки, настройки приложения и заявки в техническую поддержку, включая их содержание и ответы.',
      },
      {
        title: 'Использование данных',
        text: 'Данные используются для регистрации и авторизации, восстановления доступа к аккаунту, публикации обращений, отображения статистики, взаимодействия между пользователями формирования уведомлений и обработки заявок в техническую поддержку.',
      },
      {
        title: 'Геолокация и фотографии',
        text: 'QalaFix может запрашивать доступ к местоположению, камере и фотографиям устройства.\n\nМестоположение используется для указания адреса городской проблемы. Вы также можете выбрать место вручную на карте.\n\nФотографии используются для оформления обращений и профиля. Разрешениями можно управлять в системных настройках устройства.',
      },
      {
        title: 'Видимость информации',
        text: 'Зарегистрированные пользователи могут просматривать опубликованные обращения, их фотографии, адреса, комментарии, имена и аватарки авторов.\n\nКонтактные данные профиля не предназначены для отображения другим пользователям.\n\nНе публикуйте пароли, документы, домашние адреса и другие конфиденциальные сведения в комментариях и обращениях.',
      },
      {
        title: 'Хранение и защита данных',
        text: 'Данные аккаунтов и содержимое обращений хранятся с использованием серверной инфраструктуры Supabase.\n\nДля ограничения доступа применяются авторизация и правила доступа к данным. Однако ни одна информационная система не может гарантировать абсолютную безопасность.',
      },
      {
        title: 'Сторонние сервисы',
        text: 'QalaFix использует Supabase для авторизации, хранения данных и фотографий, а также Resend для отправки писем подтверждения регистрации и восстановления доступа.\n\nПри отображении карты могут использоваться сторонние картографические сервисы. Обработка данных этими сервисами регулируется их собственными условиями и политиками конфиденциальности.',
      },
      {
        title: 'Управление данными',
        text: 'Вы можете редактировать данные профиля, изменять фотографию, удалять собственные обращения и комментарии, а также управлять разрешениями и уведомлениями через настройки приложения и устройства.',
      },
      {
        title: 'Удаление аккаунта',
        text: 'Удаление аккаунта предусмотрено в разделе «Настройки → Удалить аккаунт» с подтверждением текущего пароля. После успешного удаления удаляются профиль, аватарка, данные авторизации, собственные реакции, голоса поддержки, уведомления и заявки в техническую поддержку.\n\nОпубликованные городские обращения, фотографии проблем, адреса, статусы, комментарии и ответы сохраняются без привязки к аккаунту автора. Вместо имени отображается информация об удалении аккаунта пользователем или администрацией. Сохраняется запись о факте удаления без идентификатора аккаунта.\n\nЛичные сведения, содержащиеся в текстах и фотографиях, автоматически не удаляются. Перед удалением аккаунта вы можете удалить собственные публикации или обратиться в поддержку по вопросу удаления персональных сведений.\n\nУдаление приложения с устройства не означает автоматического удаления аккаунта и данных с сервера.',
      },
      {
        title: 'Обратная связь',
        text: 'В разделе «Настройки → Поддержка» можно отправить заявку, просмотреть её статус и ответ. Через этот раздел можно направить вопросы о конфиденциальности, исправлении и удалении персональных данных. Не указывайте пароли и другие секретные сведения в заявках.',
      },
      {
        title: 'Изменения политики',
        text: 'Политика конфиденциальности может обновляться по мере развития QalaFix. Актуальная редакция будет доступна в настройках приложения.',
      },
    ],
  },
  kk: {
    title: 'Құпиялылық',
    policy: 'Құпиялылық саясаты',
    subtitle: 'QalaFix қолданбасындағы деректеріңіз бен құпиялылығыңыз',
    back: 'Артқа',
    footer: 'QalaFix · Алматы · Қазақстан',
    sections: [
      {
        title: 'Жалпы ережелер',
        text: 'QalaFix — Алматы қаласындағы мәселелер туралы хабарлауға арналған қолданба. Осы саясат қолданбаны пайдалану кезінде қандай деректер өңделетінін және олардың қандай мақсатта қолданылатынын сипаттайды.',
      },
      {
        title: 'Өңделетін деректер',
        text: 'Тіркелу кезінде атыңыз бен электрондық пошта мекенжайыңыз өңделеді. Аккаунтқа кіру үшін құпиясөз қолданылады.\n\nТелефон нөмірін, байланыс электрондық поштасын, тұратын ауданды және профиль суретін қосымша көрсете аласыз.\n\nСондай-ақ өтініштеріңіз, пікірлеріңіз, реакцияларыңыз, қолдау дауыстарыңыз, қолданба баптаулары, техникалық қолдау өтінімдері, олардың мазмұны мен жауаптары өңделеді.',
      },
      {
        title: 'Деректерді пайдалану',
        text: 'Деректер тіркелу, аккаунтқа кіру, қолжетімділікті қалпына келтіру, өтініштерді жариялау, статистиканы көрсету, пайдаланушылардың өзара әрекеттесуі хабарландырулар жасау және техникалық қолдау өтінімдерін өңдеу үшін пайдаланылады.',
      },
      {
        title: 'Геолокация және фотосуреттер',
        text: 'QalaFix құрылғының орналасқан жеріне, камерасына және фотосуреттеріне қолжетімділік сұрауы мүмкін.\n\nОрналасқан жер қалалық мәселенің мекенжайын көрсету үшін пайдаланылады. Орынды картадан қолмен де таңдауға болады.\n\nФотосуреттер өтініштер мен профильді рәсімдеу үшін қолданылады. Рұқсаттарды құрылғының жүйелік баптауларынан басқаруға болады.',
      },
      {
        title: 'Ақпараттың көрінуі',
        text: 'Тіркелген пайдаланушылар жарияланған өтініштерді, олардың фотосуреттерін, мекенжайларын, пікірлерін, авторлардың аттары мен аватарларын көре алады.\n\nПрофильдің байланыс деректері басқа пайдаланушыларға көрсетуге арналмаған.\n\nПікірлер мен өтініштерде құпиясөздерді, құжаттарды, үй мекенжайларын және басқа құпия ақпаратты жарияламаңыз.',
      },
      {
        title: 'Деректерді сақтау және қорғау',
        text: 'Аккаунт деректері мен өтініштердің мазмұны Supabase серверлік инфрақұрылымында сақталады.\n\nҚолжетімділікті шектеу үшін авторизация және деректерге қол жеткізу ережелері қолданылады. Дегенмен ешбір ақпараттық жүйе абсолютті қауіпсіздікке кепілдік бере алмайды.',
      },
      {
        title: 'Үшінші тарап сервистері',
        text: 'QalaFix авторизация, деректер мен фотосуреттерді сақтау үшін Supabase сервисін, ал тіркелуді растау және қолжетімділікті қалпына келтіру хаттарын жіберу үшін Resend сервисін пайдаланады.\n\nКартаны көрсету кезінде үшінші тараптың картографиялық сервистері қолданылуы мүмкін. Олардың деректерді өңдеуі өз шарттары мен құпиялылық саясаттарына сәйкес жүзеге асырылады.',
      },
      {
        title: 'Деректерді басқару',
        text: 'Профиль деректерін өңдеуге, фотосуретті өзгертуге, өз өтініштеріңіз бен пікірлеріңізді жоюға, сондай-ақ қолданба мен құрылғы баптаулары арқылы рұқсаттар мен хабарландыруларды басқаруға болады.',
      },
      {
        title: 'Аккаунтты жою',
        text: 'Аккаунтты «Баптаулар → Аккаунтты жою» бөлімінде ағымдағы құпиясөзді растау арқылы жою қарастырылған. Аккаунт сәтті жойылғаннан кейін профиль, аватар, авторизация деректері, өз реакцияларыңыз, қолдау дауыстарыңыз, хабарландырулар және техникалық қолдау өтінімдері жойылады.\n\nЖарияланған қалалық өтініштер, мәселелердің фотосуреттері, мекенжайлар, мәртебелер, пікірлер мен жауаптар автордың аккаунтына байланыстырылмай сақталады. Автор атының орнына аккаунтты пайдаланушы немесе әкімшілік жойғаны көрсетіледі. Аккаунт идентификаторынсыз жою фактісі туралы жазба сақталады.\n\nМәтіндер мен фотосуреттердегі жеке мәліметтер автоматты түрде жойылмайды. Аккаунтты жоймас бұрын өз жарияланымдарыңызды жоя аласыз немесе жеке мәліметтерді жою мәселесі бойынша қолдау қызметіне жүгіне аласыз.\n\nҚолданбаны құрылғыдан жою аккаунт пен сервердегі деректердің автоматты түрде жойылуын білдірмейді.',
      },
      {
        title: 'Кері байланыс',
        text: '«Баптаулар → Қолдау» бөлімінде өтінім жіберуге, оның мәртебесі мен жауабын көруге болады. Осы бөлім арқылы құпиялылық, дербес деректерді түзету және жою туралы сұрақтар жіберуге болады. Өтінімдерде құпиясөздер мен басқа құпия мәліметтерді көрсетпеңіз.',
      },
      {
        title: 'Саясаттағы өзгерістер',
        text: 'QalaFix дамуына байланысты құпиялылық саясаты жаңартылуы мүмкін. Өзекті нұсқасы қолданба баптауларында қолжетімді болады.',
      },
    ],
  },
  en: {
    title: 'Privacy',
    policy: 'Privacy policy',
    subtitle: 'Your data and privacy in QalaFix',
    back: 'Back',
    footer: 'QalaFix · Almaty · Kazakhstan',
    sections: [
      {
        title: 'General provisions',
        text: 'QalaFix is an application for reporting urban issues in Almaty. This policy describes what information is processed when using the application and how it is used.',
      },
      {
        title: 'Information we process',
        text: 'Your name and email address are processed during registration. A password is used for authentication.\n\nYou may optionally provide a phone number, contact email address, residential district and profile picture.\n\nYour reports, comments, reactions, support votes, application preferences and technical support tickets, including their contents and replies, are also processed.',
      },
      {
        title: 'How information is used',
        text: 'Information is used for registration, authentication, account recovery, publishing reports, displaying statistics, enabling user interactions generating notifications and handling technical support tickets.',
      },
      {
        title: 'Location and photographs',
        text: 'QalaFix may request access to your device location, camera and photographs.\n\nLocation information is used to identify the address of an urban issue. You may also select a location manually on the map.\n\nPhotographs are used for reports and profiles. Permissions can be managed through your device settings.',
      },
      {
        title: 'Visibility of information',
        text: 'Registered users can view published reports, photographs, addresses, comments, author names and profile pictures.\n\nProfile contact details are not intended to be displayed to other users.\n\nDo not publish passwords, documents, home addresses or other confidential information in reports or comments.',
      },
      {
        title: 'Data storage and security',
        text: 'Account information and report content are stored using Supabase infrastructure.\n\nAuthentication and data access rules are used to restrict access. However, no information system can guarantee absolute security.',
      },
      {
        title: 'Third-party services',
        text: 'QalaFix uses Supabase for authentication, data and photograph storage, and Resend for registration confirmation and account recovery emails.\n\nThird-party mapping services may be used to display maps. Their processing of information is governed by their own terms and privacy policies.',
      },
      {
        title: 'Managing your information',
        text: 'You can edit your profile, change your profile picture, delete your own reports and comments, and manage permissions and notifications through the application and device settings.',
      },
      {
        title: 'Account deletion',
        text: 'Account deletion is provided through Settings → Delete account and requires confirmation of your current password. Upon successful deletion, your profile, profile picture, authentication data, own reactions, support votes, notifications and technical support tickets are deleted.\n\nPublished urban reports, photographs of issues, addresses, statuses, comments and replies are retained without a link to the author’s account. The author name is replaced with an indication that the account was deleted by the user or the administration. A record of the deletion is retained without the account identifier.\n\nPersonal information contained in published text and photographs is not automatically removed. Before deleting your account, you can delete your own publications or contact support to request removal of personal information.\n\nUninstalling the application does not automatically delete your account or information stored on the server.',
      },
      {
        title: 'Contact and feedback',
        text: 'In Settings → Support, you can submit a ticket and view its status and reply. You can use this section to submit questions about privacy, correction and deletion of personal data. Do not include passwords or other secret information in support tickets.',
      },
      {
        title: 'Policy changes',
        text: 'This privacy policy may be updated as QalaFix develops. The current version will be available in the application settings.',
      },
    ],
  },
};

const sectionIcons = [
  'document-text-outline',
  'person-outline',
  'analytics-outline',
  'location-outline',
  'eye-outline',
  'lock-closed-outline',
  'server-outline',
  'options-outline',
  'trash-outline',
  'chatbubble-ellipses-outline',
  'refresh-outline',
] as const;

export default function PrivacyPolicyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, language } = useSettings();
  const t = translations[language];

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          backgroundColor: colors.background,
        },
        header: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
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
        scroll: {
          paddingHorizontal: 16,
        },
        hero: {
          alignItems: 'center',
          paddingVertical: 28,
          paddingHorizontal: 12,
        },
        heroIcon: {
          width: 76,
          height: 76,
          borderRadius: 24,
          backgroundColor: colors.primary + '15',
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
        heroSubtitle: {
          fontSize: 14,
          lineHeight: 21,
          color: colors.textGray,
          textAlign: 'center',
          marginTop: 10,
        },
        sectionCard: {
          marginBottom: 12,
          padding: 16,
        },
        sectionHeader: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          marginBottom: 14,
        },
        sectionIcon: {
          width: 40,
          height: 40,
          borderRadius: 12,
          backgroundColor: colors.primary + '12',
          alignItems: 'center',
          justifyContent: 'center',
        },
        sectionTitle: {
          flex: 1,
          fontSize: 16,
          lineHeight: 22,
          fontWeight: '700',
          color: colors.textDark,
        },
        sectionText: {
          fontSize: 14,
          lineHeight: 23,
          color: colors.textGray,
        },
        footer: {
          alignItems: 'center',
          paddingTop: 20,
          paddingBottom: 12,
          gap: 8,
        },
        footerText: {
          fontSize: 12,
          color: colors.textLight,
          textAlign: 'center',
        },
      }),
    [colors]
  );

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/screens/SettingsScreen');
    }
  };

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + 12 },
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

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 24 },
        ]}
      >
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Ionicons
              name="shield-checkmark-outline"
              size={38}
              color={colors.primary}
            />
          </View>

          <Text style={styles.heroTitle}>
            {t.policy}
          </Text>

          <Text style={styles.heroSubtitle}>
            {t.subtitle}
          </Text>
        </View>

        {t.sections.map((section, index) => (
          <Card
            key={index}
            style={styles.sectionCard}
          >
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <Ionicons
                  name={sectionIcons[index]}
                  size={21}
                  color={colors.primary}
                />
              </View>

              <Text style={styles.sectionTitle}>
                {index + 1}. {section.title}
              </Text>
            </View>

            <Text style={styles.sectionText}>
              {section.text}
            </Text>
          </Card>
        ))}

        <View style={styles.footer}>
          <Ionicons
            name="shield-checkmark-outline"
            size={20}
            color={colors.textLight}
          />

          <Text style={styles.footerText}>
            {t.footer}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}