
import {
  getAvatarUrl,
  isAvatarPath,
} from '@/services/avatarStorage';
import type { AuthorDeletionType } from '@/services/reportStorage';
import { supabase } from '@/services/supabase';

export const MAX_COMMENT_LENGTH = 1000;

const PAGE_SIZE = 100;
const AVATAR_BATCH_SIZE = 10;

export type CommentReaction = -1 | 0 | 1;

export type ReportComment = {
  id: string;
  reportId: string;
  userId?: string;
  authorDeletionType?: AuthorDeletionType;
  authorName: string;
  authorAvatarPath?: string;
  authorAvatarUri?: string;
  content: string;
  createdAt: string;
  isOwn: boolean;
  parentId: string | null;
  likes: number;
  dislikes: number;
  myReaction: CommentReaction;
};

export type ReportCommentThread = ReportComment & {
  replies: ReportCommentThread[];
};

type CommentRow = {
  id: string;
  report_id: string;
  user_id: string | null;
  author_deletion_type: AuthorDeletionType | null;
  author_name: string | null;
  author_avatar_path: string | null;
  content: string;
  created_at: string;
  parent_id: string | null;
  likes: number | string;
  dislikes: number | string;
  my_reaction: number;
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

function validateId(id: string): void {
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidPattern.test(id)) {
    throw new Error('INVALID_ID');
  }
}

function normalizeContent(
  content: string
): string {
  const normalized = content.trim();

  if (!normalized) {
    throw new Error('EMPTY_COMMENT');
  }

  if (
    Array.from(normalized).length >
    MAX_COMMENT_LENGTH
  ) {
    throw new Error('COMMENT_TOO_LONG');
  }

  return normalized;
}

function normalizeCount(
  value: number | string
): number {
  const count = Number(value);

  if (
    !Number.isSafeInteger(count) ||
    count < 0
  ) {
    return 0;
  }

  return count;
}

function normalizeReaction(
  value: number
): CommentReaction {
  if (value === 1 || value === -1) {
    return value;
  }

  return 0;
}

function getValidAvatarPath(
  row: CommentRow
): string | undefined {
  const path = row.author_avatar_path;

  if (
    !row.user_id ||
    typeof path !== 'string' ||
    !isAvatarPath(path, row.user_id)
  ) {
    return undefined;
  }

  return path;
}

async function loadCommentAvatars(
  rows: CommentRow[],
  expectedUserId: string
): Promise<Map<string, string>> {
  const paths = new Set<string>();

  for (const row of rows) {
    const path = getValidAvatarPath(row);

    if (path) {
      paths.add(path);
    }
  }

  const uniquePaths = Array.from(paths);

  const avatarUrls = new Map<
    string,
    string
  >();

  for (
    let index = 0;
    index < uniquePaths.length;
    index += AVATAR_BATCH_SIZE
  ) {
    await ensureCurrentUser(
      expectedUserId
    );

    const batch = uniquePaths.slice(
      index,
      index + AVATAR_BATCH_SIZE
    );

    await Promise.all(
      batch.map(async (path) => {
        try {
          const uri =
            await getAvatarUrl(path);

          if (uri) {
            avatarUrls.set(path, uri);
          }
        } catch (error) {
          console.warn(
            'Ошибка загрузки аватарки комментария:',
            error
          );
        }
      })
    );
  }

  await ensureCurrentUser(
    expectedUserId
  );

  return avatarUrls;
}

function mapComment(
  row: CommentRow,
  currentUserId: string,
  avatarUrls: Map<string, string>
): ReportComment {
  const avatarPath =
    getValidAvatarPath(row);

  return {
    id: row.id,
    reportId: row.report_id,
    userId: row.user_id ?? undefined,
    authorDeletionType:
      row.user_id === null &&
      (row.author_deletion_type === 'self' ||
        row.author_deletion_type === 'admin')
        ? row.author_deletion_type
        : undefined,

    authorName:
      row.user_id ? row.author_name?.trim() ?? '' : '',

    authorAvatarPath: avatarPath,

    authorAvatarUri: avatarPath
      ? avatarUrls.get(avatarPath)
      : undefined,

    content: row.content,
    createdAt: row.created_at,

    isOwn:
      row.user_id === currentUserId,

    parentId: row.parent_id ?? null,

    likes: normalizeCount(row.likes),

    dislikes: normalizeCount(
      row.dislikes
    ),

    myReaction: normalizeReaction(
      row.my_reaction
    ),
  };
}

function compareComments(
  a: ReportComment,
  b: ReportComment
): number {
  const difference =
    new Date(a.createdAt).getTime() -
    new Date(b.createdAt).getTime();

  if (
    Number.isFinite(difference) &&
    difference !== 0
  ) {
    return difference;
  }

  return a.id.localeCompare(b.id);
}

export async function getReportComments(
  reportId: string
): Promise<ReportComment[]> {
  validateId(reportId);

  const userId =
    await getCurrentUserId();

  const rows: CommentRow[] = [];

  let offset = 0;

  while (true) {
    await ensureCurrentUser(userId);

    const { data, error } = await supabase
      .rpc('get_report_comments_v3', {
        p_report_id: reportId,
      })
      .order('created_at', {
        ascending: true,
      })
      .order('id', {
        ascending: true,
      })
      .range(
        offset,
        offset + PAGE_SIZE - 1
      );

    if (error) {
      throw error;
    }

    const page =
      (data ?? []) as CommentRow[];

    rows.push(...page);

    if (page.length < PAGE_SIZE) {
      break;
    }

    offset += PAGE_SIZE;
  }

  await ensureCurrentUser(userId);

  const uniqueRows = new Map<
    string,
    CommentRow
  >();

  for (const row of rows) {
    if (row.report_id === reportId) {
      uniqueRows.set(row.id, row);
    }
  }

  const commentRows = Array.from(
    uniqueRows.values()
  );

  const avatarUrls =
    await loadCommentAvatars(
      commentRows,
      userId
    );

  const comments = commentRows.map(
    (row) =>
      mapComment(
        row,
        userId,
        avatarUrls
      )
  );

  await ensureCurrentUser(userId);

  return comments.sort(compareComments);
}

export function buildCommentThreads(
  comments: ReportComment[]
): ReportCommentThread[] {
  const nodes = new Map<
    string,
    ReportCommentThread
  >();

  const roots: ReportCommentThread[] = [];

  const sortedComments = [
    ...comments,
  ].sort(compareComments);

  for (const comment of sortedComments) {
    nodes.set(comment.id, {
      ...comment,
      replies: [],
    });
  }

  for (const node of nodes.values()) {
    const parent = node.parentId
      ? nodes.get(node.parentId)
      : undefined;

    if (
      !parent ||
      parent.id === node.id ||
      parent.reportId !== node.reportId
    ) {
      roots.push(node);
      continue;
    }

    const visited = new Set<string>([
      node.id,
    ]);

    let current:
      | ReportCommentThread
      | undefined = parent;

    let hasCycle = false;

    while (current) {
      if (visited.has(current.id)) {
        hasCycle = true;
        break;
      }

      visited.add(current.id);

      current = current.parentId
        ? nodes.get(current.parentId)
        : undefined;
    }

    if (hasCycle) {
      roots.push(node);
      continue;
    }

    parent.replies.push(node);
  }

  return roots;
}

export async function getReportCommentThreads(
  reportId: string
): Promise<ReportCommentThread[]> {
  const comments =
    await getReportComments(reportId);

  return buildCommentThreads(comments);
}

export async function getReportCommentCount(
  reportId: string
): Promise<number> {
  validateId(reportId);

  const userId =
    await getCurrentUserId();

  const { count, error } = await supabase
    .from('report_comments')
    .select('id', {
      count: 'exact',
      head: true,
    })
    .eq('report_id', reportId);

  if (error) {
    throw error;
  }

  await ensureCurrentUser(userId);

  return count ?? 0;
}

export async function addReportComment(
  reportId: string,
  content: string,
  parentId?: string | null
): Promise<string> {
  validateId(reportId);

  if (parentId != null) {
    validateId(parentId);
  }

  const normalizedContent =
    normalizeContent(content);

  const userId =
    await getCurrentUserId();

  const {
    data: report,
    error: reportError,
  } = await supabase
    .from('reports')
    .select('id,status,user_id')
    .eq('id', reportId)
    .maybeSingle();

  if (reportError) {
    throw reportError;
  }

  if (!report) {
    throw new Error(
      'REPORT_NOT_FOUND'
    );
  }

  if (!report.user_id) {
    throw new Error('REPORT_AUTHOR_DELETED');
  }

  if (
    report.status !== 'new' &&
    report.status !== 'progress'
  ) {
    throw new Error('REPORT_INTERACTION_CLOSED');
  }

  if (parentId) {
    const {
      data: parent,
      error: parentError,
    } = await supabase
      .from('report_comments')
      .select('id, report_id')
      .eq('id', parentId)
      .eq('report_id', reportId)
      .maybeSingle();

    if (parentError) {
      throw parentError;
    }

    if (!parent) {
      throw new Error(
        'PARENT_COMMENT_NOT_FOUND'
      );
    }
  }

  await ensureCurrentUser(userId);

  const { data, error } = await supabase
    .from('report_comments')
    .insert({
      report_id: reportId,
      content: normalizedContent,
      parent_id: parentId ?? null,
    })
    .select('id')
    .single();

  if (error) {
    throw error;
  }

  if (!data?.id) {
    throw new Error(
      'COMMENT_CREATE_FAILED'
    );
  }

  await ensureCurrentUser(userId);

  return data.id;
}

export async function addReportCommentReply(
  reportId: string,
  parentId: string,
  content: string
): Promise<string> {
  return addReportComment(
    reportId,
    content,
    parentId
  );
}

export async function setCommentReaction(
  commentId: string,
  reaction: CommentReaction
): Promise<void> {
  validateId(commentId);

  if (
    reaction !== -1 &&
    reaction !== 0 &&
    reaction !== 1
  ) {
    throw new Error(
      'INVALID_REACTION'
    );
  }

  const userId =
    await getCurrentUserId();

  const { data: comment, error: commentError } =
    await supabase
      .from('report_comments')
      .select('report_id')
      .eq('id', commentId)
      .maybeSingle();

  if (commentError) {
    throw commentError;
  }

  if (!comment) {
    throw new Error('COMMENT_NOT_FOUND');
  }

  const { data: report, error: reportError } =
    await supabase
      .from('reports')
      .select('status,user_id')
      .eq('id', comment.report_id)
      .maybeSingle();

  if (reportError) {
    throw reportError;
  }

  if (!report) {
    throw new Error('REPORT_NOT_FOUND');
  }

  if (!report.user_id) {
    throw new Error('REPORT_AUTHOR_DELETED');
  }

  if (
    report.status !== 'new' &&
    report.status !== 'progress'
  ) {
    throw new Error('REPORT_INTERACTION_CLOSED');
  }

  await ensureCurrentUser(userId);

  const { error } = await supabase.rpc(
    'set_comment_reaction',
    {
      p_comment_id: commentId,
      p_reaction: reaction,
    }
  );

  if (error) {
    throw error;
  }

  await ensureCurrentUser(userId);
}

export async function toggleCommentReaction(
  commentId: string,
  currentReaction: CommentReaction,
  selectedReaction: -1 | 1
): Promise<CommentReaction> {
  validateId(commentId);

  if (
    selectedReaction !== -1 &&
    selectedReaction !== 1
  ) {
    throw new Error(
      'INVALID_REACTION'
    );
  }

  const nextReaction: CommentReaction =
    currentReaction === selectedReaction
      ? 0
      : selectedReaction;

  await setCommentReaction(
    commentId,
    nextReaction
  );

  return nextReaction;
}

export async function likeReportComment(
  commentId: string
): Promise<void> {
  await setCommentReaction(
    commentId,
    1
  );
}

export async function dislikeReportComment(
  commentId: string
): Promise<void> {
  await setCommentReaction(
    commentId,
    -1
  );
}

export async function removeCommentReaction(
  commentId: string
): Promise<void> {
  await setCommentReaction(
    commentId,
    0
  );
}

export async function deleteReportComment(
  commentId: string
): Promise<void> {
  validateId(commentId);

  const userId =
    await getCurrentUserId();

  await ensureCurrentUser(userId);

  const { data, error } = await supabase
    .from('report_comments')
    .delete()
    .eq('id', commentId)
    .eq('user_id', userId)
    .select('id')
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error(
      'COMMENT_NOT_FOUND_OR_FORBIDDEN'
    );
  }

  await ensureCurrentUser(userId);
}
