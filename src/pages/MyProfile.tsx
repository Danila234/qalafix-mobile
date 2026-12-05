import { useEffect, useState } from 'react';
import {
  Mail,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { supabase } from '../services/supabase';
import { AdminAvatar } from '../components/UserAvatar';

export default function MyProfile() {
  const { admin } = useAuth();
  const { t } = useSettings();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const name =
    admin?.fullName?.trim() ||
    t('administrator');

  const role =
    admin?.role === 'super_admin'
      ? t('superAdmin')
      : t('administrator');

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError(false);
      setEmail('');

      try {
        const { data, error: requestError } =
          await supabase.auth.getUser();

        if (requestError || !data.user) {
          throw new Error('USER_NOT_FOUND');
        }

        if (active) {
          setEmail(data.user.email ?? '');
        }
      } catch {
        if (active) {
          setError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, [admin]);

  return (
    <div className="admin-page space-y-6">
      <div>
        <h1 className="page-title">
          {t('myProfile')}
        </h1>

        <p className="page-description">
          {t('profileDescription')}
        </p>
      </div>

      <section className="panel max-w-3xl overflow-hidden">
        <div className="flex items-center gap-5 p-7">
          <AdminAvatar large />

          <div className="min-w-0">
            <h2 className="break-words text-xl font-semibold text-text-dark">
              {name}
            </h2>

            <p className="mt-2 text-sm text-text-gray">
              {role}
            </p>
          </div>
        </div>

        <div className="border-t border-border px-7 py-6">
          <h3 className="mb-5 text-sm font-semibold text-text-dark">
            {t('accountDetails')}
          </h3>

          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-bg text-text-gray">
                <Mail
                  size={20}
                  strokeWidth={1.8}
                />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-text-gray">
                  {t('email')}
                </p>

                <div className="mt-1 break-all text-sm font-medium text-text-dark">
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <LoaderCircle
                        size={14}
                        className="animate-spin"
                      />

                      {t('loading')}
                    </span>
                  ) : (
                    email || t('notSpecified')
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-bg text-text-gray">
                <ShieldCheck
                  size={20}
                  strokeWidth={1.8}
                />
              </div>

              <div>
                <p className="text-xs text-text-gray">
                  {t('role')}
                </p>

                <p className="mt-1 text-sm font-medium text-text-dark">
                  {role}
                </p>
              </div>
            </div>
          </div>

          {error && (
            <div className="mt-5 flex items-center gap-2 rounded-lg bg-error/10 p-3 text-xs text-error">
              <AlertCircle size={16} />

              {t('loadError')}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}