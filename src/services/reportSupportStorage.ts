
import { supabase } from '@/services/supabase';

export type ReportSupportState = {
  count: number;
  isSupported: boolean;
};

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

async function ensureReportSupportOpen(
  reportId: string,
  userId: string
): Promise<void> {
  const { data: report, error } =
    await supabase
      .from('reports')
      .select('id,user_id,status')
      .eq('id', reportId)
      .maybeSingle();

  if (error) {
    throw error;
  }

  if (!report) {
    throw new Error('REPORT_NOT_FOUND');
  }

  if (report.user_id === null) {
    throw new Error('REPORT_AUTHOR_DELETED');
  }

  if (
    report.status !== 'new' &&
    report.status !== 'progress'
  ) {
    throw new Error('REPORT_SUPPORT_CLOSED');
  }

  if (report.user_id === userId) {
    throw new Error('CANNOT_SUPPORT_OWN_REPORT');
  }

  await ensureCurrentUser(userId);
}

export async function getReportSupportState(
  reportId: string
): Promise<ReportSupportState> {
  validateReportId(reportId);

  const userId = await getCurrentUserId();

  const [countResult, supportResult] =
    await Promise.all([
      supabase
        .from('report_supports')
        .select('report_id', {
          count: 'exact',
          head: true,
        })
        .eq('report_id', reportId),

      supabase
        .from('report_supports')
        .select('report_id')
        .eq('report_id', reportId)
        .eq('user_id', userId)
        .maybeSingle(),
    ]);

  if (countResult.error) {
    throw countResult.error;
  }

  if (supportResult.error) {
    throw supportResult.error;
  }

  await ensureCurrentUser(userId);

  return {
    count: countResult.count ?? 0,
    isSupported: supportResult.data !== null,
  };
}

export async function supportReport(
  reportId: string
): Promise<void> {
  validateReportId(reportId);

  const userId = await getCurrentUserId();

  await ensureReportSupportOpen(
    reportId,
    userId
  );

  const { error } = await supabase
    .from('report_supports')
    .insert({
      report_id: reportId,
    });

  if (error && error.code !== '23505') {
    throw error;
  }

  await ensureCurrentUser(userId);
}

export async function unsupportReport(
  reportId: string
): Promise<void> {
  validateReportId(reportId);

  const userId = await getCurrentUserId();

  await ensureReportSupportOpen(
    reportId,
    userId
  );

  const { error } = await supabase
    .from('report_supports')
    .delete()
    .eq('report_id', reportId)
    .eq('user_id', userId);

  if (error) {
    throw error;
  }

  await ensureCurrentUser(userId);
}

export async function setReportSupport(
  reportId: string,
  supported: boolean
): Promise<ReportSupportState> {
  validateReportId(reportId);

  const userId = await getCurrentUserId();

  if (supported) {
    await supportReport(reportId);
  } else {
    await unsupportReport(reportId);
  }

  await ensureCurrentUser(userId);

  const result =
    await getReportSupportState(reportId);

  await ensureCurrentUser(userId);

  return result;
}
