export type CategoryLanguage = 'ru' | 'kk' | 'en';

export const categories = [
  { id: 'trash', icon: 'trash-outline' },
  { id: 'roads', icon: 'trail-sign-outline' },
  { id: 'lights', icon: 'bulb-outline' },
  { id: 'stops', icon: 'bus-outline' },
  { id: 'playgrounds', icon: 'happy-outline' },
  { id: 'other', icon: 'ellipsis-horizontal' },
] as const;

export type CategoryId =
  (typeof categories)[number]['id'];

export const categoryTranslations: Record<
  CategoryLanguage,
  Record<CategoryId, string>
> = {
  ru: {
    trash: 'Мусор',
    roads: 'Дороги',
    lights: 'Освещение',
    stops: 'Остановки',
    playgrounds: 'Площадки',
    other: 'Другое',
  },
  kk: {
    trash: 'Қоқыс',
    roads: 'Жолдар',
    lights: 'Жарықтандыру',
    stops: 'Аялдамалар',
    playgrounds: 'Алаңдар',
    other: 'Басқа',
  },
  en: {
    trash: 'Waste',
    roads: 'Roads',
    lights: 'Lighting',
    stops: 'Bus stops',
    playgrounds: 'Playgrounds',
    other: 'Other',
  },
};

export function getCategoryLabel(
  category: string,
  language: CategoryLanguage
): string {
  const found = categories.find(
    (item) => item.id === category
  );

  return found
    ? categoryTranslations[language][found.id]
    : category;
}

export function localizeCategoryTitle(
  title: string,
  language: CategoryLanguage
): string {
  const normalized = title.trim().toLowerCase();

  const languages: CategoryLanguage[] = [
    'ru',
    'kk',
    'en',
  ];

  for (const category of categories) {
    if (
      normalized === category.id ||
      languages.some(
        (lang) =>
          categoryTranslations[lang][category.id]
            .toLowerCase() === normalized
      )
    ) {
      return getCategoryLabel(category.id, language);
    }
  }

  return title;
}