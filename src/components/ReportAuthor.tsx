import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { UserRound } from 'lucide-react';
import { supabase } from '../services/supabase';
import { useSettings } from '../context/SettingsContext';
import UserAvatar from './UserAvatar';
import type { AdminUser } from '../services/adminUserStorage';

const pending = new Map<string, Promise<AdminUser>>();
function loadUser(id: string) {
  const existing = pending.get(id);
  if (existing) return existing;
  const request = Promise.resolve(supabase.rpc('admin_get_user', { p_user_id: id })).then(({ data, error }) => {
    if (error || !data) throw error ?? new Error('USER_NOT_FOUND');
    return data as AdminUser;
  }).finally(() => pending.delete(id));
  pending.set(id, request);
  return request;
}

export default function ReportAuthor({ userId }: { userId?: string | null }) {
  const { language } = useSettings();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [failed, setFailed] = useState(false);
  const t = {
    ru: ['Автор удалён', 'Имя не указано', 'Загрузка…', 'Автор недоступен'],
    kk: ['Автор жойылған', 'Аты көрсетілмеген', 'Жүктелуде…', 'Автор қолжетімсіз'],
    en: ['Author deleted', 'Unnamed user', 'Loading…', 'Author unavailable'],
  }[language];
  useEffect(() => {
    let active = true;
    setUser(null);
    setFailed(false);
    if (userId) void loadUser(userId).then(value => { if (active) setUser(value); }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [userId]);
  if (userId && user?.id === userId) return (
    <Link to={`/users/${userId}`} className="inline-flex items-center gap-2 text-xs text-text-gray hover:text-primary">
      <UserAvatar user={user} />
      <span>{user.name?.trim() || t[1]}</span>
    </Link>
  );
  return <span className="inline-flex items-center gap-2 text-xs text-text-gray"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary"><UserRound size={20} /></span>{userId === null ? t[0] : !userId || failed ? t[3] : t[2]}</span>;
}
