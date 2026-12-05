
import { getPublicProfile, type PublicProfile } from '@/services/avatarStorage';
import type { AuthorDeletionType } from '@/services/reportStorage';
import { useSettings } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Image,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type Props = {
  userId?: string;
  viewerId?: string;
  authorDeletionType?: AuthorDeletionType;
};

const translations = {
  ru: {
    author: 'Автор обращения',
    unknown: 'Пользователь',
    loading: 'Загрузка автора...',
    you: 'Вы',
    deletedAccount: 'Удалённый аккаунт',
    deletedByUser: 'Аккаунт был удалён пользователем',
    deletedByAdmin: 'Аккаунт был удалён администрацией',
  },
  kk: {
    author: 'Өтініш авторы',
    unknown: 'Пайдаланушы',
    loading: 'Автор жүктелуде...',
    you: 'Сіз',
    deletedAccount: 'Жойылған аккаунт',
    deletedByUser: 'Аккаунтты пайдаланушы жойды',
    deletedByAdmin: 'Аккаунтты әкімшілік жойды',
  },
  en: {
    author: 'Report author',
    unknown: 'User',
    loading: 'Loading author...',
    you: 'You',
    deletedAccount: 'Deleted account',
    deletedByUser: 'Account was deleted by the user',
    deletedByAdmin: 'Account was deleted by the administration',
  },
};

export default function ReportAuthor({
  userId,
  viewerId,
  authorDeletionType,
}: Props) {
  const { colors, language } = useSettings();
  const t = translations[language];

  const isDeleted =
    !userId &&
    (
      authorDeletionType === 'self' ||
      authorDeletionType === 'admin'
    );

  const deletionMessage =
    authorDeletionType === 'self'
      ? t.deletedByUser
      : authorDeletionType === 'admin'
        ? t.deletedByAdmin
        : undefined;

  const [snapshot, setSnapshot] = useState<{
    userId: string;
    viewerId: string;
    profile?: PublicProfile;
  } | null>(null);

  const [failedUri, setFailedUri] =
    useState<string | null>(null);

  const currentSnapshot =
    !isDeleted &&
    snapshot?.userId === userId &&
    snapshot?.viewerId === viewerId
      ? snapshot
      : null;

  const profile = currentSnapshot?.profile;

  const loading =
    !isDeleted &&
    Boolean(userId && viewerId) &&
    currentSnapshot === null;

  useFocusEffect(
    useCallback(() => {
      if (isDeleted || !userId || !viewerId) {
        setSnapshot(null);
        setFailedUri(null);
        return;
      }

      let active = true;
      let running = false;

      const loadAuthor = async () => {
        if (!active || running) return;

        running = true;

        try {
          const result =
            await getPublicProfile(userId);

          if (active) {
            setSnapshot({
              userId,
              viewerId,
              profile: result,
            });
          }
        } catch (error) {
          console.warn(
            'Ошибка загрузки автора:',
            error
          );

          if (active) {
            setSnapshot((previous) => {
              if (
                previous?.userId === userId &&
                previous?.viewerId === viewerId
              ) {
                return previous;
              }

              return {
                userId,
                viewerId,
              };
            });
          }
        } finally {
          running = false;
        }
      };

      void loadAuthor();

      const interval = setInterval(() => {
        if (AppState.currentState === 'active') {
          void loadAuthor();
        }
      }, 60000);

      const subscription =
        AppState.addEventListener(
          'change',
          (state) => {
            if (state === 'active') {
              void loadAuthor();
            }
          }
        );

      return () => {
        active = false;
        clearInterval(interval);
        subscription.remove();
      };
    }, [userId, viewerId, isDeleted])
  );

  const name = isDeleted
    ? t.deletedAccount
    : profile?.name.trim() || t.unknown;

  const initial =
    Array.from(name)[0]?.toUpperCase() || '?';

  const avatarUri = isDeleted
    ? undefined
    : profile?.avatarUri;

  const hasAvatar =
    !isDeleted &&
    Boolean(avatarUri) &&
    avatarUri !== failedUri;

  const isOwn =
    !isDeleted &&
    Boolean(userId && viewerId) &&
    userId === viewerId;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.white,
          borderColor: colors.border,
        },
      ]}
    >
      <View
        style={[
          styles.avatar,
          {
            backgroundColor:
              colors.primary + '15',
          },
        ]}
      >
        {isDeleted ? (
          <Ionicons
            name="person-outline"
            size={25}
            color={colors.primary}
          />
        ) : loading ? (
          <ActivityIndicator
            size="small"
            color={colors.primary}
          />
        ) : hasAvatar && avatarUri ? (
          <Image
            source={{ uri: avatarUri }}
            style={styles.avatarImage}
            resizeMode="cover"
            onError={() =>
              setFailedUri(avatarUri)
            }
          />
        ) : (
          <Text
            style={[
              styles.initial,
              { color: colors.primary },
            ]}
          >
            {initial}
          </Text>
        )}
      </View>

      <View style={styles.content}>
        <Text
          style={[
            styles.label,
            { color: colors.textGray },
          ]}
        >
          {t.author}
        </Text>

        <View style={styles.nameRow}>
          <Text
            style={[
              styles.name,
              { color: colors.textDark },
            ]}
            numberOfLines={2}
          >
            {loading ? t.loading : name}
          </Text>

          {isOwn && (
            <View
              style={[
                styles.badge,
                {
                  backgroundColor:
                    colors.primary + '15',
                },
              ]}
            >
              <Text
                style={[
                  styles.badgeText,
                  { color: colors.primary },
                ]}
              >
                {t.you}
              </Text>
            </View>
          )}
        </View>

        {isDeleted && deletionMessage && (
          <Text
            style={[
              styles.deletionMessage,
              { color: colors.textGray },
            ]}
          >
            {deletionMessage}
          </Text>
        )}
      </View>

      <Ionicons
        name="person-outline"
        size={20}
        color={colors.textGray}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderRadius: 16,
    marginTop: 16,
    marginBottom: 4,
  },

  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  avatarImage: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },

  initial: {
    fontSize: 23,
    fontWeight: '700',
  },

  content: {
    flex: 1,
    gap: 5,
  },

  label: {
    fontSize: 12,
    fontWeight: '500',
  },

  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 7,
  },

  name: {
    flexShrink: 1,
    fontSize: 16,
    fontWeight: '700',
  },

  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },

  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },

  deletionMessage: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 17,
  },
});
