import { supabase } from './supabase';

export type SupportStatus =
  | 'new'
  | 'in_progress'
  | 'resolved'
  | 'closed';

export type SupportCategory =
  | 'bug'
  | 'account'
  | 'suggestion'
  | 'other';

export type SupportTicket = {
  id: string;
  user_id: string;
  user_name: string | null;
  avatar_path: string | null;
  category: SupportCategory;
  subject: string;
  message: string;
  status: SupportStatus;
  admin_reply: string | null;
  created_at: string;
  updated_at: string;
};

export type SupportStats = Record<SupportStatus, number>;

export const SUPPORT_STATUS_LABELS: Record<SupportStatus, string> = {
  new: 'Новое',
  in_progress: 'В обработке',
  resolved: 'Решено',
  closed: 'Закрыто',
};

export const SUPPORT_CATEGORY_LABELS: Record<SupportCategory, string> = {
  bug: 'Техническая проблема',
  account: 'Аккаунт',
  suggestion: 'Предложение',
  other: 'Другое',
};

export async function getSupportTickets(
  search: string,
  status: SupportStatus | '',
  category: SupportCategory | '',
  page: number
) {
  const { data, error } = await supabase.rpc(
    'admin_list_support',
    {
      p_search: search.trim(),
      p_status: status,
      p_category: category,
      p_offset: page * 15,
    }
  );

  if (error) throw error;

  return data as {
    tickets: SupportTicket[];
    total: number;
    stats: SupportStats;
  };
}

export async function updateSupportTicket(
  ticket: SupportTicket,
  status: SupportStatus,
  reply: string
) {
  const { error } = await supabase.rpc(
    'admin_update_support',
    {
      p_ticket_id: ticket.id,
      p_status: status,
      p_reply: reply.trim(),
      p_expected_updated_at: ticket.updated_at,
    }
  );

  if (error) throw error;
}

export function getSupportError(error: unknown): string {
  const message =
    error &&
    typeof error === 'object' &&
    'message' in error
      ? String(error.message)
      : 'UNKNOWN_ERROR';

  const messages: Record<string, string> = {
    ADMIN_ACCESS_DENIED: 'Недостаточно прав доступа.',
    INVALID_SUPPORT_STATUS: 'Недопустимый статус.',
    SUPPORT_REPLY_TOO_LONG: 'Ответ не должен превышать 4000 символов.',
    SUPPORT_REPLY_REQUIRED: 'Необходимо написать ответ пользователю.',
    SUPPORT_TICKET_NOT_FOUND: 'Обращение больше не существует.',
    SUPPORT_TICKET_CHANGED: 'Обращение было изменено. Обновите страницу.',
  };

  return messages[message] ?? message;
}