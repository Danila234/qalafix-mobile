import { supabase } from '@/services/supabase';

export type SupportTicketCategory = 'bug' | 'account' | 'suggestion' | 'other';
export type SupportTicketStatus = 'new' | 'in_progress' | 'resolved' | 'closed';

export interface SupportTicket {
  id: string;
  userId: string;
  category: SupportTicketCategory;
  subject: string;
  message: string;
  status: SupportTicketStatus;
  adminReply: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSupportTicketData {
  category: SupportTicketCategory;
  subject: string;
  message: string;
}

interface SupportTicketRow {
  id: string;
  user_id: string;
  category: SupportTicketCategory;
  subject: string;
  message: string;
  status: SupportTicketStatus;
  admin_reply: string | null;
  created_at: string;
  updated_at: string;
}

export const SUPPORT_SUBJECT_MAX_LENGTH = 100;
export const SUPPORT_MESSAGE_MAX_LENGTH = 2000;
const PAGE_SIZE = 100;
const CATEGORIES: SupportTicketCategory[] = ['bug', 'account', 'suggestion', 'other'];
const COLUMNS = 'id,user_id,category,subject,message,status,admin_reply,created_at,updated_at';

async function getCurrentUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('AUTH_REQUIRED');
  return data.user.id;
}

async function ensureCurrentUser(expectedUserId: string): Promise<void> {
  if (await getCurrentUserId() !== expectedUserId) throw new Error('ACCOUNT_CHANGED');
}

function mapTicket(row: SupportTicketRow): SupportTicket {
  return {
    id: row.id,
    userId: row.user_id,
    category: row.category,
    subject: row.subject,
    message: row.message,
    status: row.status,
    adminReply: row.admin_reply,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function createSupportTicket(input: CreateSupportTicketData): Promise<SupportTicket> {
  const userId = await getCurrentUserId();
  const subject = input.subject.trim();
  const message = input.message.trim();
  if (!CATEGORIES.includes(input.category)) throw new Error('INVALID_CATEGORY');
  if (Array.from(subject).length < 3 || Array.from(subject).length > SUPPORT_SUBJECT_MAX_LENGTH) throw new Error('INVALID_SUBJECT');
  if (Array.from(message).length < 10 || Array.from(message).length > SUPPORT_MESSAGE_MAX_LENGTH) throw new Error('INVALID_MESSAGE');
  await ensureCurrentUser(userId);
  const { data, error } = await supabase.from('support_tickets').insert({ category: input.category, subject, message }).select(COLUMNS).single();
  if (error) throw error;
  await ensureCurrentUser(userId);
  if (!data || data.user_id !== userId) throw new Error('INVALID_TICKET');
  return mapTicket(data as SupportTicketRow);
}

export async function getSupportTickets(): Promise<SupportTicket[]> {
  const userId = await getCurrentUserId();
  const tickets = new Map<string, SupportTicket>();
  let offset = 0;
  while (true) {
    await ensureCurrentUser(userId);
    const { data, error } = await supabase.from('support_tickets').select(COLUMNS).eq('user_id', userId).order('created_at', { ascending: false }).order('id', { ascending: false }).range(offset, offset + PAGE_SIZE - 1);
    if (error) throw error;
    const rows = (data ?? []) as SupportTicketRow[];
    for (const row of rows) {
      if (row.user_id === userId) tickets.set(row.id, mapTicket(row));
    }
    if (rows.length < PAGE_SIZE) break;
    offset += PAGE_SIZE;
  }
  await ensureCurrentUser(userId);
  return Array.from(tickets.values()).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() || b.id.localeCompare(a.id));
}

export async function deleteSupportTicket(id: string, expectedUserId: string): Promise<void> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw new Error('INVALID_TICKET_ID');
  await ensureCurrentUser(expectedUserId);
  const { data, error } = await supabase.from('support_tickets').delete().eq('id', id).eq('user_id', expectedUserId).select('id').maybeSingle();
  if (error) throw error;
  if (!data) throw new Error('TICKET_DELETE_FAILED');
}
