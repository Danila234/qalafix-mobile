import { supabase } from './supabase';

export type PublicProfile = {
  id: string;
  name: string;
  avatarUri?: string;
};

export async function getPublicProfile(
  userId: string
): Promise<PublicProfile | null> {
  const { data, error } = await supabase.rpc(
    'get_public_profile',
    {
      p_user_id: userId,
    }
  );

  if (error) {
    throw error;
  }

  const profile = Array.isArray(data)
    ? data[0]
    : data;

  if (!profile || profile.id !== userId) {
    return null;
  }

  let avatarUri: string | undefined;

  const avatarPath = profile.avatar_url;

  if (
    typeof avatarPath === 'string' &&
    avatarPath.startsWith(`${userId}/`)
  ) {
    try {
      const { data: avatar, error: avatarError } =
        await supabase.storage
          .from('avatars')
          .createSignedUrl(avatarPath, 3600);

      if (!avatarError) {
        avatarUri = avatar?.signedUrl;
      }
    } catch (error) {
      console.warn(
        'Ошибка загрузки аватарки:',
        error
      );
    }
  }

  return {
    id: profile.id,
    name:
      typeof profile.name === 'string'
        ? profile.name.trim()
        : '',
    avatarUri,
  };
}