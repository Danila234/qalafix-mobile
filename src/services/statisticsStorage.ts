import { supabase } from '@/services/supabase';

export type StatisticsCategory =
  | 'trash'
  | 'roads'
  | 'lights'
  | 'stops'
  | 'playgrounds'
  | 'other';

export type CityStatistics = {
  total: number;
  resolved: number;
  inProgress: number;
  newReports: number;
  rejected: number;
  resolvedPercent: number;
  averageResolutionHours: number | null;
};

export type PersonalStatistics = {
  total: number;
  resolved: number;
  inProgress: number;
  newReports: number;
  rejected: number;
  points: number;
  rank: number | null;
  resolvedPercent: number;
  categories: Record<StatisticsCategory, number>;
};

export type StatisticsAchievements = {
  firstReport: boolean;
  fiveReports: boolean;
  tenReports: boolean;
  firstResolved: boolean;
  fiveResolved: boolean;
  hundredPoints: boolean;
};

export type AppStatistics = {
  city: CityStatistics;
  personal: PersonalStatistics;
  achievements: StatisticsAchievements;
};

const CATEGORY_KEYS: StatisticsCategory[] = [
  'trash',
  'roads',
  'lights',
  'stops',
  'playgrounds',
  'other',
];

const ACHIEVEMENT_KEYS: (
  keyof StatisticsAchievements
)[] = [
  'firstReport',
  'fiveReports',
  'tenReports',
  'firstResolved',
  'fiveResolved',
  'hundredPoints',
];

function readObject(
  value: unknown
): Record<string, unknown> {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    throw new Error('INVALID_STATISTICS_RESPONSE');
  }

  return value as Record<string, unknown>;
}

function readNumber(
  value: unknown
): number {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value < 0
  ) {
    throw new Error('INVALID_STATISTICS_NUMBER');
  }

  return value;
}

function readCount(
  value: unknown
): number {
  const number = readNumber(value);

  if (!Number.isSafeInteger(number)) {
    throw new Error('INVALID_STATISTICS_COUNT');
  }

  return number;
}

function readPercent(
  value: unknown
): number {
  const number = readNumber(value);

  if (number > 100) {
    throw new Error('INVALID_STATISTICS_PERCENT');
  }

  return number;
}

function readNullableNumber(
  value: unknown
): number | null {
  if (value === null) {
    return null;
  }

  return readNumber(value);
}

function readRank(
  value: unknown
): number | null {
  if (value === null) {
    return null;
  }

  const rank = readCount(value);

  if (rank < 1) {
    throw new Error('INVALID_STATISTICS_RANK');
  }

  return rank;
}

function readBoolean(
  value: unknown
): boolean {
  if (typeof value !== 'boolean') {
    throw new Error('INVALID_STATISTICS_ACHIEVEMENT');
  }

  return value;
}

function parseStatistics(
  value: unknown
): AppStatistics {
  const root = readObject(value);

  const city = readObject(root.city);

  const personal = readObject(root.personal);

  const categories = readObject(
    personal.categories
  );

  const achievements = readObject(
    root.achievements
  );

  const parsedCategories =
    {} as Record<StatisticsCategory, number>;

  for (const key of CATEGORY_KEYS) {
    parsedCategories[key] = readCount(
      categories[key]
    );
  }

  const parsedAchievements =
    {} as StatisticsAchievements;

  for (const key of ACHIEVEMENT_KEYS) {
    parsedAchievements[key] = readBoolean(
      achievements[key]
    );
  }

  return {
    city: {
      total: readCount(city.total),

      resolved: readCount(city.resolved),

      inProgress: readCount(
        city.inProgress
      ),

      newReports: readCount(
        city.newReports
      ),

      rejected: readCount(
        city.rejected
      ),

      resolvedPercent: readPercent(
        city.resolvedPercent
      ),

      averageResolutionHours:
        readNullableNumber(
          city.averageResolutionHours
        ),
    },

    personal: {
      total: readCount(personal.total),

      resolved: readCount(
        personal.resolved
      ),

      inProgress: readCount(
        personal.inProgress
      ),

      newReports: readCount(
        personal.newReports
      ),

      rejected: readCount(
        personal.rejected
      ),

      points: readCount(
        personal.points
      ),

      rank: readRank(
        personal.rank
      ),

      resolvedPercent: readPercent(
        personal.resolvedPercent
      ),

      categories: parsedCategories,
    },

    achievements: parsedAchievements,
  };
}

async function getCurrentUserId(): Promise<string> {
  const { data, error } =
    await supabase.auth.getUser();

  if (error) {
    throw error;
  }

  if (!data.user) {
    throw new Error('NOT_AUTHENTICATED');
  }

  return data.user.id;
}

async function fetchStatistics(
  expectedUserId: string
): Promise<AppStatistics> {
  const currentUserId =
    await getCurrentUserId();

  if (currentUserId !== expectedUserId) {
    throw new Error('ACCOUNT_CHANGED');
  }

  const { data, error } =
    await supabase.rpc(
      'get_app_statistics'
    );

  if (error) {
    throw error;
  }

  const latestUserId =
    await getCurrentUserId();

  if (latestUserId !== expectedUserId) {
    throw new Error('ACCOUNT_CHANGED');
  }

  return parseStatistics(data);
}

const activeRequests = new Map<
  string,
  Promise<AppStatistics>
>();

export async function getAppStatistics(): Promise<AppStatistics> {
  const userId = await getCurrentUserId();

  const existingRequest =
    activeRequests.get(userId);

  if (existingRequest) {
    return existingRequest;
  }

  const request = fetchStatistics(userId);

  activeRequests.set(
    userId,
    request
  );

  try {
    return await request;
  } finally {
    if (
      activeRequests.get(userId) === request
    ) {
      activeRequests.delete(userId);
    }
  }
}

export async function getCityStatistics(): Promise<CityStatistics> {
  const statistics =
    await getAppStatistics();

  return statistics.city;
}

export async function getPersonalStatistics(): Promise<PersonalStatistics> {
  const statistics =
    await getAppStatistics();

  return statistics.personal;
}

export async function getStatisticsAchievements(): Promise<StatisticsAchievements> {
  const statistics =
    await getAppStatistics();

  return statistics.achievements;
}