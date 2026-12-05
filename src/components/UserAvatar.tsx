import { useEffect, useState } from 'react';
import { UserRound, MapPinned } from 'lucide-react';
import { getUserAvatar } from '../services/adminUserStorage';
import type { AdminUser } from '../services/adminUserStorage';

type UserAvatarProps = {
  user: AdminUser;
  large?: boolean;
  isAdmin?: boolean;
};

export function AdminAvatar({
  large = false,
}: {
  large?: boolean;
}) {
  return (
    <div
      className={`
        ${large ? 'h-20 w-20' : 'h-10 w-10'}
        relative shrink-0 overflow-hidden rounded-full
        bg-primary-light
      `}
    >
      <svg
        viewBox="0 0 100 100"
        className="h-full w-full"
        aria-hidden="true"
      >
        <path
          d="M8 100V88C8 74 23 65 38 62H62C77 65 92 74 92 88V100Z"
          fill="#172B4D"
        />

        <path
          d="M36 63L50 96L64 63Z"
          fill="#FFFFFF"
        />

        <path
          d="M46 72L50 68L54 72L53 78L58 100H42L47 78Z"
          fill="#2563EB"
        />

        <path
          d="M36 63L24 73L34 80L29 85L50 100Z"
          fill="#29456B"
        />

        <path
          d="M64 63L76 73L66 80L71 85L50 100Z"
          fill="#29456B"
        />

        <path
          d="M72 85H81V88H72Z"
          fill="#FFFFFF"
        />
      </svg>

      <div className="absolute left-[25%] top-[8%] flex h-[50%] w-[50%] items-center justify-center rounded-[24%] bg-primary text-white">
        <MapPinned
          className="h-[64%] w-[64%]"
          strokeWidth={1.8}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

export default function UserAvatar({
  user,
  large = false,
  isAdmin = false,
}: UserAvatarProps) {
  const [photo, setPhoto] = useState<{
    key: string;
    url: string;
  } | null>(null);

  const key = `${user.id}:${user.avatar_path ?? ''}`;

  useEffect(() => {
    if (isAdmin) return;

    let active = true;

    setPhoto(null);

    const load = () =>
      getUserAvatar(user)
        .then((url) => {
          if (active) {
            setPhoto(url ? { key, url } : null);
          }
        })
        .catch(() => {
          if (active) {
            setPhoto(null);
          }
        });

    void load();

    const timer = setInterval(
      load,
      50 * 60 * 1000
    );

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [user, key, isAdmin]);

  if (isAdmin) {
    return <AdminAvatar large={large} />;
  }

  return (
    <div
      className={`
        ${large ? 'w-20 h-20' : 'w-10 h-10'}
        shrink-0 rounded-full overflow-hidden
        bg-primary-light text-primary
        flex items-center justify-center
      `}
    >
      {photo?.key === key ? (
        <img
          src={photo.url}
          alt="Аватар пользователя"
          className="w-full h-full object-cover"
          onError={() => setPhoto(null)}
        />
      ) : (
        <UserRound size={large ? 36 : 20} />
      )}
    </div>
  );
}