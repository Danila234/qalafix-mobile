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
    title: 'О QalaFix',
    back: 'Назад',
    version: 'Версия 1.0.0',
    slogan: 'Меняем город вместе',
    description:
      'Современная платформа для улучшения городской среды Алматы.',
    mission: 'Наша миссия',
    missionText:
      'Сделать Алматы комфортнее, чище и безопаснее благодаря активному участию жителей. Каждый человек может внести свой вклад в развитие города.',
    features: 'Возможности QalaFix',
    map: 'Интерактивная карта',
    mapText:
      'Все опубликованные городские проблемы на одной карте.',
    reports: 'Создание обращений',
    reportsText:
      'Сообщайте о проблемах, добавляйте фотографии, описание и местоположение.',
    community: 'Сообщество жителей',
    communityText:
      'Поддерживайте обращения, оставляйте комментарии и участвуйте в обсуждениях.',
    statistics: 'Статистика и достижения',
    statisticsText:
      'Следите за результатами и своим вкладом в развитие города.',
    notifications: 'Уведомления',
    notificationsText:
      'Получайте информацию об изменениях ваших обращений.',
    information: 'Информация о приложении',
    versionLabel: 'Версия',
    city: 'Город',
    cityValue: 'Алматы, Казахстан',
    languages: 'Языки',
    languagesValue: 'RU · KK · EN',
    platform: 'Платформа',
    independence:
      'QalaFix — самостоятельный проект. Приложение не является официальным сервисом акимата.',
    footer:
      'Создано для будущего нашего города',
    copyright: '© 2026 QalaFix',
  },
  kk: {
    title: 'QalaFix туралы',
    back: 'Артқа',
    version: '1.0.0 нұсқасы',
    slogan: 'Қаланы бірге өзгертеміз',
    description:
      'Алматының қалалық ортасын жақсартуға арналған заманауи платформа.',
    mission: 'Біздің миссиямыз',
    missionText:
      'Тұрғындардың белсенді қатысуы арқылы Алматыны жайлы, таза және қауіпсіз ету. Әр адам қаланың дамуына өз үлесін қоса алады.',
    features: 'QalaFix мүмкіндіктері',
    map: 'Интерактивті карта',
    mapText:
      'Жарияланған қалалық мәселелердің барлығы бір картада.',
    reports: 'Өтініштер жасау',
    reportsText:
      'Мәселелер туралы хабарлап, фотосуреттерді, сипаттаманы және орналасқан жерді қосыңыз.',
    community: 'Тұрғындар қауымдастығы',
    communityText:
      'Өтініштерді қолдаңыз, пікір қалдырыңыз және талқылауларға қатысыңыз.',
    statistics: 'Статистика және жетістіктер',
    statisticsText:
      'Нәтижелерді және қаланың дамуына қосқан үлесіңізді бақылаңыз.',
    notifications: 'Хабарландырулар',
    notificationsText:
      'Өтініштеріңіздегі өзгерістер туралы ақпарат алыңыз.',
    information: 'Қолданба туралы ақпарат',
    versionLabel: 'Нұсқа',
    city: 'Қала',
    cityValue: 'Алматы, Қазақстан',
    languages: 'Тілдер',
    languagesValue: 'RU · KK · EN',
    platform: 'Платформа',
    independence:
      'QalaFix — тәуелсіз жоба. Қолданба әкімдіктің ресми сервисі болып табылмайды.',
    footer:
      'Қаламыздың болашағы үшін жасалған',
    copyright: '© 2026 QalaFix',
  },
  en: {
    title: 'About QalaFix',
    back: 'Back',
    version: 'Version 1.0.0',
    slogan: 'Changing the city together',
    description:
      'A modern platform for improving the urban environment of Almaty.',
    mission: 'Our mission',
    missionText:
      'To make Almaty more comfortable, cleaner and safer through active community participation. Everyone can contribute to the development of the city.',
    features: 'QalaFix features',
    map: 'Interactive map',
    mapText:
      'All published urban issues on a single map.',
    reports: 'Create reports',
    reportsText:
      'Report issues with photographs, descriptions and locations.',
    community: 'Community',
    communityText:
      'Support reports, leave comments and participate in discussions.',
    statistics: 'Statistics and achievements',
    statisticsText:
      'Track results and your contribution to the city.',
    notifications: 'Notifications',
    notificationsText:
      'Receive information about changes to your reports.',
    information: 'Application information',
    versionLabel: 'Version',
    city: 'City',
    cityValue: 'Almaty, Kazakhstan',
    languages: 'Languages',
    languagesValue: 'RU · KK · EN',
    platform: 'Platform',
    independence:
      'QalaFix is an independent project. The application is not an official municipal government service.',
    footer:
      'Created for the future of our city',
    copyright: '© 2026 QalaFix',
  },
};

export default function AboutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, language } = useSettings();

  const t = translations[language];

  const features = [
    {
      icon: 'map-outline' as const,
      title: t.map,
      description: t.mapText,
    },
    {
      icon: 'camera-outline' as const,
      title: t.reports,
      description: t.reportsText,
    },
    {
      icon: 'people-outline' as const,
      title: t.community,
      description: t.communityText,
    },
    {
      icon: 'stats-chart-outline' as const,
      title: t.statistics,
      description: t.statisticsText,
    },
    {
      icon: 'notifications-outline' as const,
      title: t.notifications,
      description: t.notificationsText,
    },
  ];

  const information = [
    {
      label: t.versionLabel,
      value: '1.0.0',
    },
    {
      label: t.city,
      value: t.cityValue,
    },
    {
      label: t.languages,
      value: t.languagesValue,
    },
    {
      label: t.platform,
      value: 'QalaFix Mobile',
    },
  ];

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
          paddingTop: 20,
          paddingBottom: 30,
          paddingHorizontal: 12,
        },

        logoWrapper: {
          width: 116,
          height: 116,
          borderRadius: 34,
          backgroundColor: colors.primary + '12',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 16,
        },

        logoIcon: {
          width: 88,
          height: 88,
          borderRadius: 24,
          backgroundColor: colors.primary,
          alignItems: 'center',
          justifyContent: 'center',
        },

        logoText: {
          fontSize: 36,
          fontWeight: '800',
          color: colors.primary,
          letterSpacing: -1,
        },

        versionBadge: {
          backgroundColor: colors.primary + '12',
          paddingHorizontal: 12,
          paddingVertical: 6,
          borderRadius: 20,
          marginTop: 8,
        },

        versionText: {
          fontSize: 12,
          fontWeight: '600',
          color: colors.primary,
        },

        slogan: {
          fontSize: 22,
          lineHeight: 28,
          fontWeight: '700',
          color: colors.textDark,
          textAlign: 'center',
          marginTop: 24,
        },

        description: {
          fontSize: 14,
          lineHeight: 22,
          color: colors.textGray,
          textAlign: 'center',
          marginTop: 10,
          maxWidth: 320,
        },

        card: {
          padding: 16,
          marginBottom: 14,
        },

        cardHeader: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          marginBottom: 14,
        },

        cardHeaderIcon: {
          width: 42,
          height: 42,
          borderRadius: 13,
          backgroundColor: colors.primary + '12',
          alignItems: 'center',
          justifyContent: 'center',
        },

        cardTitle: {
          flex: 1,
          fontSize: 17,
          lineHeight: 23,
          fontWeight: '700',
          color: colors.textDark,
        },

        bodyText: {
          fontSize: 14,
          lineHeight: 23,
          color: colors.textGray,
        },

        featureRow: {
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: 12,
          paddingVertical: 14,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        },

        featureIcon: {
          width: 44,
          height: 44,
          borderRadius: 13,
          backgroundColor: colors.primary + '12',
          alignItems: 'center',
          justifyContent: 'center',
        },

        featureContent: {
          flex: 1,
          paddingTop: 1,
        },

        featureTitle: {
          fontSize: 15,
          lineHeight: 20,
          fontWeight: '600',
          color: colors.textDark,
        },

        featureDescription: {
          fontSize: 13,
          lineHeight: 20,
          color: colors.textGray,
          marginTop: 4,
        },

        lastRow: {
          borderBottomWidth: 0,
          paddingBottom: 0,
        },

        infoRow: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          paddingVertical: 14,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        },

        infoLabel: {
          flex: 1,
          fontSize: 14,
          color: colors.textGray,
        },

        infoValue: {
          flexShrink: 1,
          fontSize: 14,
          fontWeight: '600',
          color: colors.textDark,
          textAlign: 'right',
        },

        independenceBox: {
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: 10,
          padding: 14,
          borderRadius: 14,
          backgroundColor: colors.primary + '0C',
          borderWidth: 1,
          borderColor: colors.primary + '20',
          marginTop: 2,
        },

        independenceText: {
          flex: 1,
          fontSize: 12,
          lineHeight: 19,
          color: colors.textGray,
        },

        footer: {
          alignItems: 'center',
          paddingTop: 30,
          paddingBottom: 12,
          gap: 10,
        },

        footerHeart: {
          width: 48,
          height: 48,
          borderRadius: 24,
          backgroundColor: colors.primary + '12',
          alignItems: 'center',
          justifyContent: 'center',
        },

        footerText: {
          fontSize: 14,
          lineHeight: 21,
          fontWeight: '500',
          color: colors.textGray,
          textAlign: 'center',
        },

        copyright: {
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
          <View style={styles.logoWrapper}>
            <View style={styles.logoIcon}>
              <Ionicons
                name="location"
                size={49}
                color={colors.onPrimary}
              />
            </View>
          </View>

          <Text style={styles.logoText}>
            QalaFix
          </Text>

          <View style={styles.versionBadge}>
            <Text style={styles.versionText}>
              {t.version}
            </Text>
          </View>

          <Text style={styles.slogan}>
            {t.slogan}
          </Text>

          <Text style={styles.description}>
            {t.description}
          </Text>
        </View>

        <Card style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderIcon}>
              <Ionicons
                name="flag-outline"
                size={22}
                color={colors.primary}
              />
            </View>

            <Text style={styles.cardTitle}>
              {t.mission}
            </Text>
          </View>

          <Text style={styles.bodyText}>
            {t.missionText}
          </Text>
        </Card>

        <Card style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderIcon}>
              <Ionicons
                name="grid-outline"
                size={22}
                color={colors.primary}
              />
            </View>

            <Text style={styles.cardTitle}>
              {t.features}
            </Text>
          </View>

          {features.map((feature, index) => (
            <View
              key={feature.icon}
              style={[
                styles.featureRow,
                index === features.length - 1 &&
                  styles.lastRow,
              ]}
            >
              <View style={styles.featureIcon}>
                <Ionicons
                  name={feature.icon}
                  size={22}
                  color={colors.primary}
                />
              </View>

              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>
                  {feature.title}
                </Text>

                <Text
                  style={styles.featureDescription}
                >
                  {feature.description}
                </Text>
              </View>
            </View>
          ))}
        </Card>

        <Card style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderIcon}>
              <Ionicons
                name="information-circle-outline"
                size={24}
                color={colors.primary}
              />
            </View>

            <Text style={styles.cardTitle}>
              {t.information}
            </Text>
          </View>

          {information.map((item, index) => (
            <View
              key={item.label}
              style={[
                styles.infoRow,
                index === information.length - 1 &&
                  styles.lastRow,
              ]}
            >
              <Text style={styles.infoLabel}>
                {item.label}
              </Text>

              <Text style={styles.infoValue}>
                {item.value}
              </Text>
            </View>
          ))}
        </Card>

        <View style={styles.independenceBox}>
          <Ionicons
            name="information-circle-outline"
            size={20}
            color={colors.primary}
          />

          <Text style={styles.independenceText}>
            {t.independence}
          </Text>
        </View>

        <View style={styles.footer}>
          <View style={styles.footerHeart}>
            <Ionicons
              name="heart-outline"
              size={25}
              color={colors.primary}
            />
          </View>

          <Text style={styles.footerText}>
            {t.footer}
          </Text>

          <Text style={styles.copyright}>
            {t.copyright}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}