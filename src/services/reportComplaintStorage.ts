import { supabase } from '@/services/supabase';

export type ComplaintReason =
  | 'spam'
  | 'false_information'
  | 'offensive'
  | 'inappropriate_photo'
  | 'duplicate'
  | 'privacy'
  | 'other';

export type ComplaintStatus =
  | 'new'
  | 'in_review'
  | 'accepted'
  | 'rejected';

export type ReportComplaint = {
  id: string;
  reportId: string;
  reason: ComplaintReason;
  details: string | null;
  status: ComplaintStatus;
  createdAt: string;
  reviewedAt: string | null;
};

type ComplaintRow = {
  id: string;
  report_id: string;
  reason: ComplaintReason;
  details: string | null;
  status: ComplaintStatus;
  created_at: string;
  reviewed_at: string | null;
};

export const MAX_COMPLAINT_DETAILS_LENGTH = 500;

export const COMPLAINT_REASONS: readonly ComplaintReason[] = [
  'spam',
  'false_information',
  'offensive',
  'inappropriate_photo',
  'duplicate',
  'privacy',
  'other',
];

const COMPLAINT_COLUMNS = `
  id,
  report_id,
  reason,
  details,
  status,
  created_at,
  reviewed_at
`;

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

async function ensureCurrentUser(
  expectedUserId: string
): Promise<void> {
  const currentUserId =
    await getCurrentUserId();

  if (currentUserId !== expectedUserId) {
    throw new Error('ACCOUNT_CHANGED');
  }
}

function validateReportId(reportId: string): void {
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidPattern.test(reportId)) {
    throw new Error('INVALID_REPORT_ID');
  }
}

function mapComplaint(
  row: ComplaintRow
): ReportComplaint {
  return {
    id: row.id,
    reportId: row.report_id,
    reason: row.reason,
    details: row.details,
    status: row.status,
    createdAt: row.created_at,
    reviewedAt: row.reviewed_at,
  };
}

export async function getReportComplaint(
  reportId: string
): Promise<ReportComplaint | null> {
  validateReportId(reportId);

  const userId = await getCurrentUserId();

  const { data, error } = await supabase
    .from('report_complaints')
    .select(COMPLAINT_COLUMNS)
    .eq('report_id', reportId)
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  await ensureCurrentUser(userId);

  return data
    ? mapComplaint(data as ComplaintRow)
    : null;
}

export async function hasReportComplaint(
  reportId: string
): Promise<boolean> {
  const complaint =
    await getReportComplaint(reportId);

  return complaint !== null;
}

export async function getMyComplaints():
  Promise<ReportComplaint[]> {
  const userId = await getCurrentUserId();

  const result = new Map<string, ReportComplaint>();

  const pageSize = 100;

  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from('report_complaints')
      .select(COMPLAINT_COLUMNS)
      .eq('user_id', userId)
      .order('created_at', {
        ascending: false,
      })
      .order('id', {
        ascending: false,
      })
      .range(
        offset,
        offset + pageSize - 1
      );

    if (error) {
      throw error;
    }

    const rows =
      (data ?? []) as ComplaintRow[];

    for (const row of rows) {
      result.set(
        row.id,
        mapComplaint(row)
      );
    }

    if (rows.length < pageSize) {
      break;
    }

    offset += pageSize;
  }

  await ensureCurrentUser(userId);

  return Array.from(result.values());
}

export async function deleteReportComplaint(
  complaintId: string
): Promise<void> {
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidPattern.test(complaintId)) {
    throw new Error('INVALID_COMPLAINT_ID');
  }

  const userId = await getCurrentUserId();

  const { data, error } = await supabase
    .from('report_complaints')
    .delete()
    .eq('id', complaintId)
    .eq('user_id', userId)
    .select('id')
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error('COMPLAINT_DELETE_FAILED');
  }

  await ensureCurrentUser(userId);
}

export async function submitReportComplaint(
  reportId: string,
  reason: ComplaintReason,
  details?: string
): Promise<ReportComplaint> {
  validateReportId(reportId);

  if (!COMPLAINT_REASONS.includes(reason)) {
    throw new Error('INVALID_COMPLAINT_REASON');
  }

  const normalizedDetails =
    details?.trim() ?? '';

  if (
    Array.from(normalizedDetails).length >
    MAX_COMPLAINT_DETAILS_LENGTH
  ) {
    throw new Error('COMPLAINT_DETAILS_TOO_LONG');
  }

  const userId = await getCurrentUserId();

  const { data: report, error: reportError } =
    await supabase
      .from('reports')
      .select('id,user_id')
      .eq('id', reportId)
      .maybeSingle();

  if (reportError) {
    throw reportError;
  }

  if (!report) {
    throw new Error('REPORT_NOT_FOUND');
  }

  if (report.user_id === userId) {
    throw new Error('CANNOT_COMPLAIN_OWN_REPORT');
  }

  await ensureCurrentUser(userId);

  const { data, error } = await supabase
    .from('report_complaints')
    .insert({
      report_id: reportId,
      reason,
      details: normalizedDetails || null,
    })
    .select(COMPLAINT_COLUMNS)
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('COMPLAINT_ALREADY_EXISTS');
    }

    throw error;
  }

  if (!data) {
    throw new Error('COMPLAINT_CREATE_FAILED');
  }

  await ensureCurrentUser(userId);

  return mapComplaint(data as ComplaintRow);
}