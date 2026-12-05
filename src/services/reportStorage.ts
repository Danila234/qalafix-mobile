
import { supabase } from '@/services/supabase';
import { File } from 'expo-file-system';

const PHOTO_BUCKET = 'report-photos';
const RESOLUTION_PHOTO_BUCKET = 'resolution-photos';
const PHOTO_URL_EXPIRATION = 3600;
const MAX_PHOTO_SIZE = 10 * 1024 * 1024;
const PAGE_SIZE = 100;

export type AuthorDeletionType = 'self' | 'admin';

export type SavedReport = {
  id: string;
  userId?: string;
  authorDeletionType?: AuthorDeletionType;
  title: string;
  category: string;
  description: string;
  address: string;
  date: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  photoUri?: string;
  photoPath?: string;
  resolutionPhotoUri?: string;
  resolutionPhotoPath?: string;
  adminResponse?: string;
  latitude?: number;
  longitude?: number;
};

type ReportRow = {
  id: string;
  user_id: string | null;
  author_deletion_type: AuthorDeletionType | null;
  title: string;
  category: string;
  description: string;
  address: string;
  status: string;
  photo_path: string | null;
  resolution_photo_path: string | null;
  admin_response: string | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
  updated_at: string;
};

const REPORT_COLUMNS = `
  id,
  user_id,
  author_deletion_type,
  title,
  category,
  description,
  address,
  status,
  photo_path,
  resolution_photo_path,
  admin_response,
  latitude,
  longitude,
  created_at,
  updated_at
`;

const PHOTO_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  heif: 'image/heif',
};

const VALID_CATEGORIES = [
  'trash',
  'roads',
  'lights',
  'stops',
  'playgrounds',
  'other',
];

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

function formatReportDate(
  value: string
): string {
  const date = new Date(value);

  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Asia/Almaty',
  }).format(date);
}

function validateReport(
  report: SavedReport
): void {
  if (!report.title.trim()) {
    throw new Error('EMPTY_REPORT_TITLE');
  }

  if (!report.description.trim()) {
    throw new Error('EMPTY_REPORT_DESCRIPTION');
  }

  if (!report.address.trim()) {
    throw new Error('EMPTY_REPORT_ADDRESS');
  }

  if (!VALID_CATEGORIES.includes(report.category)) {
    throw new Error('INVALID_REPORT_CATEGORY');
  }

  const hasLatitude =
    report.latitude !== undefined;

  const hasLongitude =
    report.longitude !== undefined;

  if (hasLatitude !== hasLongitude) {
    throw new Error('INVALID_REPORT_COORDINATES');
  }

  if (
    hasLatitude &&
    hasLongitude &&
    (
      !Number.isFinite(report.latitude) ||
      !Number.isFinite(report.longitude) ||
      Math.abs(report.latitude!) > 90 ||
      Math.abs(report.longitude!) > 180
    )
  ) {
    throw new Error('INVALID_REPORT_COORDINATES');
  }
}

export function isReportAuthorDeleted(
  report: SavedReport
): boolean {
  return (
    !report.userId &&
    (
      report.authorDeletionType === 'self' ||
      report.authorDeletionType === 'admin'
    )
  );
}

async function getSignedPhotoUrl(
  bucket: string,
  photoPath?: string | null
): Promise<string | undefined> {
  if (!photoPath) {
    return undefined;
  }

  try {
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(
        photoPath,
        PHOTO_URL_EXPIRATION
      );

    if (error) {
      throw error;
    }

    return data.signedUrl;
  } catch (error) {
    console.error(
      `Ошибка получения фотографии (${bucket}):`,
      error
    );

    return undefined;
  }
}

export async function getReportPhotoUrl(
  photoPath?: string | null
): Promise<string | undefined> {
  return getSignedPhotoUrl(
    PHOTO_BUCKET,
    photoPath
  );
}

export async function getResolutionPhotoUrl(
  photoPath?: string | null
): Promise<string | undefined> {
  return getSignedPhotoUrl(
    RESOLUTION_PHOTO_BUCKET,
    photoPath
  );
}

async function mapReport(
  row: ReportRow,
  includeResolutionPhoto = false
): Promise<SavedReport> {
  const [photoUri, resolutionPhotoUri] =
    await Promise.all([
      getReportPhotoUrl(row.photo_path),
      includeResolutionPhoto
        ? getResolutionPhotoUrl(
            row.resolution_photo_path
          )
        : Promise.resolve(undefined),
    ]);

  const authorDeletionType =
    row.user_id === null &&
    (
      row.author_deletion_type === 'self' ||
      row.author_deletion_type === 'admin'
    )
      ? row.author_deletion_type
      : undefined;

  return {
    id: row.id,
    userId: row.user_id ?? undefined,
    authorDeletionType,
    title: row.title,
    category: row.category,
    description: row.description,
    address: row.address,
    date: formatReportDate(row.created_at),
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    photoUri,
    photoPath: row.photo_path ?? undefined,
    resolutionPhotoUri,
    resolutionPhotoPath:
      row.resolution_photo_path ?? undefined,
    adminResponse:
      row.admin_response?.trim() || undefined,
    latitude: row.latitude ?? undefined,
    longitude: row.longitude ?? undefined,
  };
}

export async function uploadReportPhoto(
  photoUri: string,
  reportId: string
): Promise<string> {
  const userId = await getCurrentUserId();

  if (!/^[a-zA-Z0-9_-]+$/.test(reportId)) {
    throw new Error('INVALID_REPORT_ID');
  }

  const file = new File(photoUri);

  if (!file.exists) {
    throw new Error('PHOTO_NOT_FOUND');
  }

  if (file.size > MAX_PHOTO_SIZE) {
    throw new Error('PHOTO_TOO_LARGE');
  }

  const extension = photoUri
    .split('?')[0]
    .split('.')
    .pop()
    ?.toLowerCase();

  if (!extension || !PHOTO_TYPES[extension]) {
    throw new Error('INVALID_PHOTO_TYPE');
  }

  const contentType = PHOTO_TYPES[extension];

  const photoPath =
    `${userId}/${reportId}.${extension}`;

  const arrayBuffer = await file.arrayBuffer();

  if (
    arrayBuffer.byteLength === 0 ||
    arrayBuffer.byteLength > MAX_PHOTO_SIZE
  ) {
    throw new Error('INVALID_PHOTO_SIZE');
  }

  const { error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .upload(photoPath, arrayBuffer, {
      contentType,
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    throw error;
  }

  return photoPath;
}

async function removeReportPhoto(
  photoPath: string
): Promise<void> {
  const { error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .remove([photoPath]);

  if (error) {
    throw error;
  }
}

async function fetchReports(
  userId?: string
): Promise<SavedReport[]> {
  const rows: ReportRow[] = [];

  let offset = 0;

  while (true) {
    let query = supabase
      .from('reports')
      .select(REPORT_COLUMNS)
      .order('created_at', {
        ascending: false,
      })
      .order('id', {
        ascending: false,
      })
      .range(
        offset,
        offset + PAGE_SIZE - 1
      );

    if (userId) {
      query = query.eq('user_id', userId);
    }

    const { data, error } = await query;

    if (error) {
      throw error;
    }

    const page = (data ?? []) as ReportRow[];

    rows.push(...page);

    if (page.length < PAGE_SIZE) {
      break;
    }

    offset += PAGE_SIZE;
  }

  return Promise.all(
    rows.map(row => mapReport(row))
  );
}

export async function getSavedReports(): Promise<
  SavedReport[]
> {
  const userId = await getCurrentUserId();

  return fetchReports(userId);
}

export async function getAllReports(): Promise<
  SavedReport[]
> {
  await getCurrentUserId();

  return fetchReports();
}

export async function saveReport(
  report: SavedReport
): Promise<SavedReport> {
  validateReport(report);

  await getCurrentUserId();

  let photoPath: string | undefined;

  if (report.photoUri) {
    photoPath = await uploadReportPhoto(
      report.photoUri,
      report.id
    );
  }

  const { data, error } = await supabase
    .from('reports')
    .insert({
      title: report.title.trim(),
      category: report.category,
      description: report.description.trim(),
      address: report.address.trim(),
      photo_path: photoPath ?? null,
      latitude: report.latitude ?? null,
      longitude: report.longitude ?? null,
    })
    .select(REPORT_COLUMNS)
    .single();

  if (error) {
    if (photoPath) {
      try {
        const {
          data: existingReport,
          error: lookupError,
        } = await supabase
          .from('reports')
          .select('id')
          .eq('photo_path', photoPath)
          .limit(1);

        if (
          !lookupError &&
          existingReport?.length === 0
        ) {
          await removeReportPhoto(photoPath);
        }
      } catch (cleanupError) {
        console.error(
          'Ошибка очистки фотографии:',
          cleanupError
        );
      }
    }

    throw error;
  }

  return mapReport(data as ReportRow);
}

export async function getSavedReportById(
  id: string
): Promise<SavedReport | undefined> {
  await getCurrentUserId();

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  ) {
    return undefined;
  }

  const { data, error } = await supabase
    .from('reports')
    .select(REPORT_COLUMNS)
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    return undefined;
  }

  return mapReport(
    data as ReportRow,
    true
  );
}

export async function deleteSavedReport(
  id: string
): Promise<void> {
  const userId = await getCurrentUserId();

  const { data, error } = await supabase
    .from('reports')
    .select(REPORT_COLUMNS)
    .eq('id', id)
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error('REPORT_NOT_FOUND_OR_FORBIDDEN');
  }

  const row = data as ReportRow;

  const {
    data: deleted,
    error: deleteError,
  } = await supabase
    .from('reports')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)
    .select('id')
    .maybeSingle();

  if (deleteError) {
    throw deleteError;
  }

  if (!deleted) {
    throw new Error('REPORT_DELETE_FAILED');
  }

  if (row.photo_path) {
    try {
      await removeReportPhoto(row.photo_path);
    } catch (photoError) {
      console.error(
        'Ошибка удаления фотографии:',
        photoError
      );
    }
  }
}
