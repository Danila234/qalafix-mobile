import { supabase } from './supabase';

export type ReportStatus =
  | 'new'
  | 'progress'
  | 'resolved'
  | 'rejected';

export const STATUS_LABELS: Record<ReportStatus, string> = {
  new: 'Новое',
  progress: 'В работе',
  resolved: 'Решено',
  rejected: 'Отклонено',
};

export const CATEGORY_LABELS: Record<string, string> = {
  trash: 'Мусор',
  roads: 'Дороги',
  lights: 'Уличное освещение',
  stops: 'Остановки',
  playgrounds: 'Детские площадки',
  other: 'Другое',
};

export type RecentReport = {
  id: string;
  title: string;
  address: string;
  status: ReportStatus;
  created_at: string;
};

export type AdminReport = RecentReport & {
  district?: string | null;
  user_id: string | null;
  author_deletion_type: string | null;
  category: string;
  description: string;
  updated_at: string;
  photo_path: string | null;
  resolution_photo_path: string | null;
  admin_response: string | null;
  latitude: number | null;
  longitude: number | null;
};

export type DashboardData = {
  total: number;
  new: number;
  progress: number;
  resolved: number;
  rejected: number;
  complaints: number;
  support: number;
  categories: Record<string, number>;
  recent: (RecentReport & { user_id?: string | null })[];
};

export type ComplaintStatus =
  | 'new'
  | 'in_review'
  | 'accepted'
  | 'rejected';

export type ComplaintReason =
  | 'spam'
  | 'false_information'
  | 'offensive'
  | 'inappropriate_photo'
  | 'duplicate'
  | 'privacy'
  | 'other';

export const COMPLAINT_STATUS_LABELS: Record<
  ComplaintStatus,
  string
> = {
  new: 'Новая',
  in_review: 'На рассмотрении',
  accepted: 'Принята',
  rejected: 'Отклонена',
};

export const COMPLAINT_REASON_LABELS: Record<
  ComplaintReason,
  string
> = {
  spam: 'Спам',
  false_information: 'Ложная информация',
  offensive: 'Оскорбительное содержание',
  inappropriate_photo: 'Недопустимая фотография',
  duplicate: 'Дубликат обращения',
  privacy: 'Нарушение конфиденциальности',
  other: 'Другая причина',
};

export type ComplaintReport = {
  id: string;
  title: string;
  description: string;
  address: string;
  category: string;
  status: ReportStatus;
  photo_path: string | null;
  user_id: string | null;
  author_deletion_type: string | null;
};

export type AdminComplaint = {
  id: string;
  report_id: string;
  user_id: string | null;
  user_name: string | null;
  avatar_path: string | null;
  reason: ComplaintReason;
  details: string | null;
  status: ComplaintStatus;
  created_at: string;
  reviewed_at: string | null;
  report: ComplaintReport | null;
};

export type ComplaintStats = Record<
  ComplaintStatus,
  number
>;

type ComplaintProfile = {
  user_id: string;
  name: string | null;
  avatar_path: string | null;
};

export const REPORT_COLUMNS = `
  id,
  user_id,
  author_deletion_type,
  title,
  description,
  category,
  address,
  status,
  created_at,
  updated_at,
  photo_path,
  resolution_photo_path,
  admin_response,
  latitude,
  longitude
`;

export async function requireAdmin() {
  const { data: auth, error: authError } =
    await supabase.auth.getUser();

  if (authError || !auth.user) {
    throw new Error('NOT_AUTHENTICATED');
  }

  const { data, error } =
    await supabase.rpc('is_admin');

  if (error) {
    throw error;
  }

  if (data !== true) {
    throw new Error('ADMIN_ACCESS_DENIED');
  }

  return auth.user.id;
}

export async function getDashboard(): Promise<DashboardData> {
  const { data, error } =
    await supabase.rpc('admin_dashboard');

  if (error) {
    throw error;
  }

  const result = data as DashboardData;
  const ids = result.recent.map(report => report.id);
  if (!ids.length) return result;
  const { data: authors, error: authorsError } = await supabase
    .from('reports').select('id,user_id').in('id', ids);
  if (authorsError) return result;
  const byId = new Map((authors ?? []).map(row => [row.id, row.user_id]));
  return { ...result, recent: result.recent.map(report => ({ ...report, user_id: byId.get(report.id) })) };
}

export async function getReports(
  page: number,
  pageSize: number,
  search: string,
  status: string,
  category: string
) {
  await requireAdmin();

  let query = supabase
    .from('reports')
    .select(REPORT_COLUMNS, { count: 'exact' });

  if (status !== 'all') {
    query = query.eq('status', status);
  }

  if (category !== 'all') {
    query = query.eq('category', category);
  }

  const normalizedSearch = search
    .trim()
    .replace(/[(),.%_*"\\]/g, ' ')
    .trim();

  if (normalizedSearch) {
    query = query.or(
      `title.ilike.%${normalizedSearch}%,address.ilike.%${normalizedSearch}%,description.ilike.%${normalizedSearch}%`
    );
  }

  const { data, error, count } = await query
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .range(
      page * pageSize,
      (page + 1) * pageSize - 1
    );

  if (error) {
    throw error;
  }

  const reports = (data ?? []) as AdminReport[];
  if (reports.length) {
    const { data: districts, error: districtError } = await supabase.rpc(
      'admin_report_districts',
      { p_ids: reports.map(report => report.id) }
    );
    if (districtError) throw districtError;
    const names = new Map<string, string>(
      ((districts ?? []) as { report_id: string; district: string }[])
        .map(row => [row.report_id, row.district])
    );
    for (const report of reports) {
      report.district = names.get(report.id) ?? null;
    }
  }

  return {
    reports,
    total: count ?? 0,
  };
}

export async function getReport(
  reportId: string
): Promise<AdminReport> {
  await requireAdmin();

  const { data, error } = await supabase
    .from('reports')
    .select(REPORT_COLUMNS)
    .eq('id', reportId)
    .single();

  if (error) {
    throw error;
  }

  return data as AdminReport;
}

export async function getReportAuthor(
  report: AdminReport
): Promise<string> {
  if (!report.user_id) {
    return report.author_deletion_type === 'admin'
      ? 'Аккаунт удалён администрацией'
      : 'Удалённый аккаунт';
  }

  const { data, error } = await supabase.rpc(
    'get_public_profile',
    { p_user_id: report.user_id }
  );

  if (error) {
    throw error;
  }

  const profile = Array.isArray(data)
    ? data[0]
    : data;

  return profile?.name || 'Имя не указано';
}

export async function getPhotoUrl(
  path: string | null,
  bucket = 'report-photos'
): Promise<string | null> {
  if (!path) {
    return null;
  }

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, 3600);

  if (error) {
    throw error;
  }

  return data.signedUrl;
}

export async function uploadResolutionPhoto(
  reportId: string,
  file: File
): Promise<string> {
  const userId = await requireAdmin();

  const extensions: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };

  const extension = extensions[file.type];

  if (!extension) {
    throw new Error('INVALID_FILE_TYPE');
  }

  if (file.size === 0 || file.size > 10485760) {
    throw new Error('INVALID_FILE_SIZE');
  }

  const path =
    `${userId}/${reportId}/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from('resolution-photos')
    .upload(path, file, {
      upsert: false,
      contentType: file.type,
      cacheControl: '3600',
    });

  if (error) {
    throw error;
  }

  return path;
}

export async function updateReport(
  report: AdminReport,
  status: ReportStatus,
  response: string,
  photoPath: string | null
): Promise<void> {
  const { error } = await supabase.rpc(
    'admin_update_report',
    {
      p_report_id: report.id,
      p_status: status,
      p_response: response.trim(),
      p_photo_path: photoPath,
      p_expected_updated_at: report.updated_at,
    }
  );

  if (error) {
    throw error;
  }
}

export async function deleteReportByAdmin(
  report: AdminReport,
  reason: ComplaintReason,
  details: string
): Promise<void> {
  const { error } = await supabase.rpc(
    'admin_delete_report',
    {
      p_report_id: report.id,
      p_reason: reason,
      p_details: details.trim(),
      p_expected_updated_at: report.updated_at,
    }
  );

  if (error) {
    throw error;
  }
}

export async function getComplaintStats(): Promise<ComplaintStats> {
  await requireAdmin();

  const statuses: ComplaintStatus[] = [
    'new',
    'in_review',
    'accepted',
    'rejected',
  ];

  const results = await Promise.all(
    statuses.map(async (status) => {
      const { count, error } = await supabase
        .from('report_complaints')
        .select('id', {
          count: 'exact',
          head: true,
        })
        .eq('status', status);

      if (error) {
        throw error;
      }

      return [status, count ?? 0] as const;
    })
  );

  return Object.fromEntries(results) as ComplaintStats;
}

export async function getComplaints(
  page: number,
  pageSize: number,
  search: string,
  status: string,
  reason: string
): Promise<{
  complaints: AdminComplaint[];
  total: number;
}> {
  await requireAdmin();

  const normalizedSearch = search
    .trim()
    .replace(/[(),.%_*"\\]/g, ' ')
    .trim();

  const reportFields = `
    id,
    title,
    description,
    address,
    category,
    status,
    photo_path,
    user_id,
    author_deletion_type
  `;

  const reportRelation = normalizedSearch
    ? `report:reports!report_complaints_report_id_fkey!inner(${reportFields})`
    : `report:reports!report_complaints_report_id_fkey(${reportFields})`;

  let query = supabase
    .from('report_complaints')
    .select(
      `
        id,
        report_id,
        user_id,
        reason,
        details,
        status,
        created_at,
        reviewed_at,
        ${reportRelation}
      `,
      { count: 'exact' }
    );

  if (status !== 'all') {
    query = query.eq('status', status);
  }

  if (reason !== 'all') {
    query = query.eq('reason', reason);
  }

  if (normalizedSearch) {
    query = query.or(
      `title.ilike.%${normalizedSearch}%,address.ilike.%${normalizedSearch}%`,
      { referencedTable: 'report' }
    );
  }

  const { data, error, count } = await query
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .range(
      page * pageSize,
      (page + 1) * pageSize - 1
    );

  if (error) {
    throw error;
  }

  const rows = data ?? [];

  const userIds = [
    ...new Set(
      rows
        .map((row) => row.user_id)
        .filter(
          (id): id is string =>
            typeof id === 'string' &&
            id.length > 0
        )
    ),
  ];

  const profiles = new Map<
    string,
    ComplaintProfile
  >();

  if (userIds.length > 0) {
    const {
      data: profileData,
      error: profileError,
    } = await supabase.rpc(
      'admin_get_complaint_profiles',
      {
        p_user_ids: userIds,
      }
    );

    if (profileError) {
      throw profileError;
    }

    for (
      const profile of
      (profileData ?? []) as ComplaintProfile[]
    ) {
      profiles.set(
        profile.user_id,
        profile
      );
    }
  }

  const complaints = rows.map((row) => {
    const profile = row.user_id
      ? profiles.get(row.user_id)
      : undefined;

    return {
      ...row,
      user_name: profile?.name ?? null,
      avatar_path: profile?.avatar_path ?? null,
      report: Array.isArray(row.report)
        ? row.report[0] ?? null
        : row.report,
    };
  }) as unknown as AdminComplaint[];

  return {
    complaints,
    total: count ?? 0,
  };
}

export async function reviewComplaint(
  complaint: AdminComplaint,
  status: Exclude<ComplaintStatus, 'new'>
): Promise<void> {
  const { error } = await supabase.rpc(
    'admin_review_complaint',
    {
      p_complaint_id: complaint.id,
      p_status: status,
      p_expected_status: complaint.status,
    }
  );

  if (error) {
    throw error;
  }
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Almaty',
  }).format(new Date(value));
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('ru-RU').format(value);
}

export function getErrorMessage(error: unknown): string {
  const message =
    typeof error === 'object' &&
    error !== null &&
    'message' in error
      ? String(error.message)
      : '';

  const messages: Record<string, string> = {
    INVALID_DELETION_REASON:
      'Выберите причину удаления.',
    DELETION_DETAILS_REQUIRED:
      'Укажите причину удаления.',
    DELETION_DETAILS_TOO_LONG:
      'Комментарий не должен превышать 500 символов.',
    ADMIN_ACCESS_DENIED:
      'Недостаточно прав доступа.',
    NOT_AUTHENTICATED:
      'Необходимо войти в аккаунт.',
    REPORT_CHANGED:
      'Обращение уже изменилось. Обновите данные.',
    RESPONSE_REQUIRED:
      'Добавьте официальный ответ.',
    RESPONSE_TOO_LONG:
      'Ответ не должен превышать 4000 символов.',
    INVALID_FILE_TYPE:
      'Допустимые форматы: JPEG, PNG и WebP.',
    INVALID_FILE_SIZE:
      'Размер фотографии должен быть не более 10 МБ.',
    REPORT_NOT_FOUND:
      'Обращение больше не существует.',
    COMPLAINT_NOT_FOUND:
      'Жалоба больше не существует.',
    COMPLAINT_CHANGED:
      'Статус жалобы изменился. Обновите данные.',
    COMPLAINT_ALREADY_REVIEWED:
      'Жалоба уже рассмотрена.',
    INVALID_COMPLAINT_STATUS:
      'Недопустимый статус жалобы.',
  };

  return messages[message] ||
    'Не удалось выполнить операцию. Попробуйте снова.';
}