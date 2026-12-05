import { supabase } from './supabase';

export type AdminUser = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  district: string | null;
  created_at: string;
  avatar_path?: string | null;
  protected: boolean;
};

export type UserDetail = AdminUser & {
  total: number;
  resolved: number;
  reports: {
    id: string;
    title: string;
    address: string;
    status: string;
    created_at: string;
  }[];
};

export async function listUsers(
  search: string,
  page: number
) {
  const { data, error } = await supabase.rpc(
    'admin_list_users',
    {
      p_search: search.trim(),
      p_offset: page * 20,
    }
  );

  if (error) throw error;

  return data as {
    users: AdminUser[];
    total: number;
  };
}

export async function getUserDetail(id: string) {
  const { data, error } = await supabase.rpc(
    'admin_get_user',
    {
      p_user_id: id,
    }
  );

  if (error) throw error;

  return data as UserDetail;
}

export async function deleteUser(
  id: string,
  reason: string
) {
  const { data, error } =
    await supabase.functions.invoke(
      'admin-delete-account',
      {
        body: {
          userId: id,
          reason,
          confirm: true,
        },
      }
    );

  if (error) {
    const body = await error.context
      ?.json?.()
      .catch(() => null);

    throw new Error(
      body?.error || error.message
    );
  }

  if (!data?.accountDeleted) {
    throw new Error(
      'ACCOUNT_DELETE_UNCONFIRMED'
    );
  }
}

export function errorText(error: unknown) {
  return error &&
    typeof error === 'object' &&
    'message' in error
    ? String(error.message)
    : 'Не удалось выполнить операцию';
}

export async function getUserAvatar(
  user: AdminUser
): Promise<string | null> {
  const path = user.avatar_path;

  if (
    !path ||
    !path.startsWith(`${user.id}/`) ||
    path.split('/').length !== 2
  ) {
    return null;
  }

  const { data, error } = await supabase.storage
    .from('avatars')
    .createSignedUrl(path, 3600);

  return error
    ? null
    : data?.signedUrl ?? null;
}