import { supabase } from '@/services/supabase';
import { File } from 'expo-file-system';

const AVATAR_BUCKET = 'avatars';
const MAX_AVATAR_SIZE = 5 * 1024 * 1024;
const AVATAR_URL_EXPIRATION = 3600;

const AVATAR_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  heif: 'image/heif',
};

export type PublicProfile = {
  id: string;
  name: string;
  avatarPath?: string;
  avatarUri?: string;
};

type PublicProfileRow = {
  id: string;
  name: string;
  avatar_url: string | null;
};

function isValidUserId(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

async function getCurrentUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    throw error;
  }

  if (!data.user) {
    throw new Error('NOT_AUTHENTICATED');
  }

  return data.user.id;
}

async function ensureCurrentUser(
  expectedUserId: string
): Promise<void> {
  const currentUserId = await getCurrentUserId();

  if (currentUserId !== expectedUserId) {
    throw new Error('ACCOUNT_CHANGED');
  }
}

export function isAvatarPath(
  path?: string | null,
  userId?: string
): path is string {
  if (!path) {
    return false;
  }

  const parts = path.split('/');

  if (parts.length !== 2) {
    return false;
  }

  if (!isValidUserId(parts[0])) {
    return false;
  }

  if (userId && parts[0] !== userId) {
    return false;
  }

  return /^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp|heic|heif)$/i.test(
    parts[1]
  );
}

export async function getAvatarUrl(
  avatarPath?: string | null
): Promise<string | undefined> {
  if (!isAvatarPath(avatarPath)) {
    return undefined;
  }

  const { data, error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .createSignedUrl(
      avatarPath,
      AVATAR_URL_EXPIRATION
    );

  if (error) {
    console.error(
      'Ошибка получения аватарки:',
      error
    );

    return undefined;
  }

  return data.signedUrl;
}

export async function uploadAvatar(
  avatarUri: string
): Promise<string> {
  const userId = await getCurrentUserId();

  if (!avatarUri.trim()) {
    throw new Error('EMPTY_AVATAR_URI');
  }

  const file = new File(avatarUri);

  if (!file.exists) {
    throw new Error('AVATAR_NOT_FOUND');
  }

  if (file.size > MAX_AVATAR_SIZE) {
    throw new Error('AVATAR_TOO_LARGE');
  }

  const extension = avatarUri
    .split('?')[0]
    .split('.')
    .pop()
    ?.toLowerCase();

  if (!extension || !AVATAR_TYPES[extension]) {
    throw new Error('INVALID_AVATAR_TYPE');
  }

  const arrayBuffer = await file.arrayBuffer();

  if (
    arrayBuffer.byteLength === 0 ||
    arrayBuffer.byteLength > MAX_AVATAR_SIZE
  ) {
    throw new Error('INVALID_AVATAR_SIZE');
  }

  const fileName = [
    'avatar',
    Date.now(),
    Math.random().toString(36).slice(2, 12),
  ].join('-');

  const avatarPath =
    `${userId}/${fileName}.${extension}`;

  await ensureCurrentUser(userId);

  const { error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(
      avatarPath,
      arrayBuffer,
      {
        contentType: AVATAR_TYPES[extension],
        cacheControl: '3600',
        upsert: false,
      }
    );

  if (error) {
    throw error;
  }

  await ensureCurrentUser(userId);

  return avatarPath;
}

export async function removeAvatar(
  avatarPath?: string | null
): Promise<void> {
  if (!avatarPath) {
    return;
  }

  const userId = await getCurrentUserId();

  if (!isAvatarPath(avatarPath, userId)) {
    throw new Error('INVALID_AVATAR_PATH');
  }

  const { error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .remove([avatarPath]);

  if (error) {
    throw error;
  }
}

export async function getPublicProfile(
  userId: string
): Promise<PublicProfile | undefined> {
  if (!isValidUserId(userId)) {
    return undefined;
  }

  const currentUserId = await getCurrentUserId();

  const { data, error } = await supabase.rpc(
    'get_public_profile',
    {
      p_user_id: userId,
    }
  );

  if (error) {
    throw error;
  }

  const rows = (data ?? []) as PublicProfileRow[];

  const profile = rows[0];

  if (!profile) {
    return undefined;
  }

  const avatarPath = isAvatarPath(
    profile.avatar_url,
    profile.id
  )
    ? profile.avatar_url
    : undefined;

  const avatarUri = await getAvatarUrl(
    avatarPath
  );

  await ensureCurrentUser(currentUserId);

  return {
    id: profile.id,
    name: profile.name ?? '',
    avatarPath,
    avatarUri,
  };
}