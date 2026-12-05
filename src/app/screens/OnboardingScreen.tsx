import {
  borderRadius,
  fontSize,
  spacing,
  useSettings,
  type ThemeColors,
} from '@/theme';
import { useRouter } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const translations = {
  ru: {
    skip: 'Пропустить',
    next: 'Далее',
    start: 'Начать',
    slides: [
      {
        title: 'Заметили проблему в городе?',
        description:
          'Сообщайте о ямах, сломанных скамейках, мусоре и неработающем освещении прямо с телефона.',
      },
      {
        title: 'Сообщите за 15 секунд',
        description:
          'Сделайте фото, выберите категорию и отправьте. Местоположение добавится автоматически.',
      },
      {
        title: 'Следите до полного решения',
        description:
          'Получайте уведомления о статусе обращения. Зарабатывайте баллы и помогайте делать район чище.',
      },
    ],
  },
  kk: {
    skip: 'Өткізіп жіберу',
    next: 'Келесі',
    start: 'Бастау',
    slides: [
      {
        title: 'Қалада мәселе байқадыңыз ба?',
        description:
          'Жолдағы шұңқырлар, сынған орындықтар, қоқыс және істемейтін жарықтандыру туралы тікелей телефоннан хабарлаңыз.',
      },
      {
        title: '15 секундта хабарлаңыз',
        description:
          'Фото түсіріңіз, санатты таңдаңыз және жіберіңіз. Орналасқан жер автоматты түрде қосылады.',
      },
      {
        title: 'Мәселе шешілгенше бақылаңыз',
        description:
          'Өтініштің мәртебесі туралы хабарламалар алыңыз. Ұпай жинап, ауданыңызды таза етуге көмектесіңіз.',
      },
    ],
  },
  en: {
    skip: 'Skip',
    next: 'Next',
    start: 'Get started',
    slides: [
      {
        title: 'Noticed an issue in the city?',
        description:
          'Report potholes, broken benches, litter and faulty street lighting directly from your phone.',
      },
      {
        title: 'Report in 15 seconds',
        description:
          'Take a photo, select a category and submit your report. Your location will be added automatically.',
      },
      {
        title: 'Track until resolved',
        description:
          'Receive updates on your report status. Earn points and help make your neighborhood cleaner.',
      },
    ],
  },
};

const slideImages = [
  {
    id: '1',
    image: require('../../../assets/images/img1.png'),
  },
  {
    id: '2',
    image: require('../../../assets/images/img2.png'),
  },
  {
    id: '3',
    image: require('../../../assets/images/img3.png'),
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { colors, language } = useSettings();

  const t = translations[language];

  const styles = useMemo(
    () => createStyles(colors),
    [colors]
  );

  const slides = useMemo(
    () =>
      slideImages.map((slide, index) => ({
        ...slide,
        title: translations[language].slides[index].title,
        description:
          translations[language].slides[index].description,
      })),
    [language]
  );

  const [currentIndex, setCurrentIndex] =
    useState(0);

  const flatListRef =
    useRef<FlatList<(typeof slides)[number]>>(null);

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });

      setCurrentIndex(currentIndex + 1);
    } else {
      router.replace('/screens/LoginScreen' as any);
    }
  };

  const handleSkip = () => {
    router.replace('/screens/LoginScreen' as any);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.skipButton,
          { top: insets.top + 12 },
        ]}
        onPress={handleSkip}
        accessibilityRole="button"
        accessibilityLabel={t.skip}
      >
        <Text style={styles.skipText}>
          {t.skip}
        </Text>
      </TouchableOpacity>

      <FlatList
        ref={flatListRef}
        data={slides}
        extraData={language}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(
            e.nativeEvent.contentOffset.x / width
          );

          setCurrentIndex(
            Math.max(
              0,
              Math.min(index, slides.length - 1)
            )
          );
        }}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <Image
              source={item.image}
              style={styles.image}
              resizeMode="cover"
            />

            <View style={styles.textWrap}>
              <Text style={styles.title}>
                {item.title}
              </Text>

              <Text style={styles.description}>
                {item.description}
              </Text>
            </View>
          </View>
        )}
      />

      <View
        style={[
          styles.bottom,
          {
            paddingBottom: insets.bottom + 16,
          },
        ]}
      >
        <View style={styles.dotsContainer}>
          {slides.map((slide, index) => (
            <View
              key={slide.id}
              style={[
                styles.dot,
                index === currentIndex &&
                  styles.activeDot,
              ]}
            />
          ))}
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={handleNext}
          activeOpacity={0.85}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>
            {currentIndex === slides.length - 1
              ? t.start
              : t.next}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.white,
    },

    skipButton: {
      position: 'absolute',
      right: spacing.lg,
      zIndex: 10,
      padding: 8,
    },

    skipText: {
      fontSize: fontSize.md,
      color: colors.textGray,
    },

    slide: {
      width,
      alignItems: 'center',
      paddingTop: 100,
    },

    image: {
      width,
      height: 300,
      marginBottom: 32,
    },

    textWrap: {
      paddingHorizontal: 32,
      alignItems: 'center',
    },

    title: {
      fontSize: 26,
      fontWeight: 'bold',
      color: colors.textDark,
      textAlign: 'center',
      marginBottom: 14,
      lineHeight: 32,
    },

    description: {
      fontSize: fontSize.md,
      color: colors.textGray,
      textAlign: 'center',
      lineHeight: 24,
    },

    bottom: {
      paddingHorizontal: spacing.lg,
    },

    dotsContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20,
    },

    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.border,
      marginHorizontal: 4,
    },

    activeDot: {
      backgroundColor: colors.primary,
      width: 24,
    },

    button: {
      backgroundColor: colors.primary,
      paddingVertical: 16,
      borderRadius: borderRadius.md,
      alignItems: 'center',
    },

    buttonText: {
      color: colors.onPrimary,
      fontSize: fontSize.md,
      fontWeight: 'bold',
    },
  });