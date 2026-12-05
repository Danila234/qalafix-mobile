import { supabase } from '@/services/supabase';

interface DeleteAccountResponse {
  success: boolean;
  accountDeleted: boolean;
  auditRecorded: boolean;
}

export async function deleteCurrentAccount(
  password: string
): Promise<DeleteAccountResponse> {
  if (!password || password.length > 4096) {
    throw new Error('PASSWORD_REQUIRED');
  }

  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();

  if (sessionError) {
    throw sessionError;
  }

  const session = sessionData.session;

  if (!session) {
    throw new Error('AUTH_REQUIRED');
  }

  const { data: userData, error: userError } =
    await supabase.auth.getUser(session.access_token);

  if (
    userError ||
    !userData.user ||
    userData.user.id !== session.user.id
  ) {
    throw new Error('INVALID_SESSION');
  }

  const { data, error } =
    await supabase.functions.invoke(
      'delete-account',
      {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        body: {
          password,
          confirm: true,
        },
      }
    );

  if (error) {
    let errorCode = 'ACCOUNT_DELETE_UNCONFIRMED';

    try {
      const response = error.context;

      if (
        response &&
        typeof response.json === 'function'
      ) {
        const payload = await response.json();

        if (typeof payload?.error === 'string') {
          errorCode = payload.error;
        }
      }
    } catch {
      errorCode = 'ACCOUNT_DELETE_UNCONFIRMED';
    }

    throw new Error(errorCode);
  }

  if (
    data?.success !== true ||
    data?.accountDeleted !== true
  ) {
    throw new Error('ACCOUNT_DELETE_UNCONFIRMED');
  }

  return {
    success: true,
    accountDeleted: true,
    auditRecorded: data.auditRecorded === true,
  };
}