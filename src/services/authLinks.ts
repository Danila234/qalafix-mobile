import { supabase } from '@/services/supabase';
import * as Linking from 'expo-linking';

export type AuthLinkType =
  | 'signup'
  | 'recovery';

const authPaths: Record<AuthLinkType, string> = {
  signup: 'callback',
  recovery: 'reset-password',
};

export const getConfirmationRedirectUrl = () => {
  return Linking.createURL(authPaths.signup);
};

export const getRecoveryRedirectUrl = () => {
  return Linking.createURL(authPaths.recovery);
};

export function parseAuthLink(
  url: string,
  expectedType: AuthLinkType
) {
  if (!url || typeof url !== 'string') {
    throw new Error('INVALID_AUTH_LINK');
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(url);
  } catch {
    throw new Error('INVALID_AUTH_LINK');
  }

  const expectedUrl = new URL(
    Linking.createURL(
      authPaths[expectedType]
    )
  );

  const normalizePath = (path: string) => {
    return path.replace(/\/+$/, '');
  };

  if (
    parsedUrl.protocol !== expectedUrl.protocol ||
    parsedUrl.host !== expectedUrl.host ||
    normalizePath(parsedUrl.pathname) !==
      normalizePath(expectedUrl.pathname)
  ) {
    throw new Error('INVALID_AUTH_REDIRECT');
  }

  const params = new URLSearchParams(
    parsedUrl.search
  );

  const fragment = new URLSearchParams(
    parsedUrl.hash.replace(/^#/, '')
  );

  fragment.forEach((value, key) => {
    if (
      params.has(key) &&
      params.get(key) !== value
    ) {
      throw new Error(
        'INVALID_AUTH_LINK_PARAMETERS'
      );
    }

    params.set(key, value);
  });

  const error = params.get('error');

  const errorCode = params.get(
    'error_code'
  );

  const errorDescription = params.get(
    'error_description'
  );

  if (
    error ||
    errorCode ||
    errorDescription
  ) {
    throw new Error(
      errorCode ??
      error ??
      'AUTH_LINK_ERROR'
    );
  }

  const type = params.get('type');

  if (type !== expectedType) {
    throw new Error(
      'INVALID_AUTH_LINK_TYPE'
    );
  }

  const accessToken = params.get(
    'access_token'
  );

  const refreshToken = params.get(
    'refresh_token'
  );

  if (
    !accessToken?.trim() ||
    !refreshToken?.trim()
  ) {
    throw new Error('INVALID_AUTH_LINK');
  }

  return {
    type: expectedType,
    accessToken,
    refreshToken,
  };
}

export async function handleAuthLink(
  url: string,
  expectedType: AuthLinkType
) {
  const {
    accessToken,
    refreshToken,
  } = parseAuthLink(
    url,
    expectedType
  );

  const {
    data,
    error,
  } = await supabase.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  });

  if (error) {
    throw error;
  }

  if (!data.session) {
    throw new Error(
      'SESSION_NOT_CREATED'
    );
  }

  return data.session;
}