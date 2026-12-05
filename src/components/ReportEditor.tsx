import { useEffect, useRef, useState } from 'react';
import {
  X,
  MapPin,
  CalendarDays,
  ImageIcon,
  UploadCloud,
  LoaderCircle,
  Save,
  AlertCircle,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import {
  getReport,
  getPhotoUrl,
  uploadResolutionPhoto,
  updateReport,
  deleteReportByAdmin,
  COMPLAINT_REASON_LABELS,
  type ComplaintReason,
  getErrorMessage,
  STATUS_LABELS,
  type AdminReport,
  type ReportStatus,
} from '../services/adminStorage';
import ReportAuthor from './ReportAuthor';
import StatusBadge from './StatusBadge';
import { useSettings } from '../context/SettingsContext';
import { useTranslation } from '../context/useTranslation';

const translations = {
  ru: {
    closeReport: 'Закрыть обращение',
    editReport: 'Редактирование обращения',
    reportCard: 'Карточка обращения',
    close: 'Закрыть',
    loading: 'Загрузка обращения',
    unavailable: 'Обращение недоступно',
    authorUnavailable: 'Недоступно',
    deletedAuthor: 'Автор удалён',
    openLocation: 'Открыть местоположение',
    problemPhoto: 'Фотография проблемы',
    photoError: 'Не удалось загрузить фотографию',
    noPhoto: 'Фотография не прикреплена',
    processing: 'Обработка обращения',
    processingDescription: 'Статус, ответ и фотография будут доступны жителю после сохранения.',
    reportStatus: 'Статус обращения',
    officialResponse: 'Официальный ответ администрации',
    responsePlaceholder: 'Опишите выполненные работы или причину отклонения...',
    resultPhoto: 'Фотография результата',
    resultPhotoAlt: 'Результат устранения проблемы',
    replacePhoto: 'Заменить фотографию',
    uploadPhoto: 'Загрузить фотографию',
    photoRequirements: 'JPEG, PNG, WebP · до 10 МБ',
    cancelFile: 'Отменить выбор файла',
    deletion: 'Удаление обращения',
    deletionDescription: 'Обращение исчезнет с карты. Автор получит уведомление с причиной, если его аккаунт существует.',
    deleteReport: 'Удалить обращение',
    deletionReason: 'Причина удаления',
    selectReason: 'Выберите причину',
    adminComment: 'Комментарий администрации',
    cancel: 'Отмена',
    confirmDeletion: 'Подтвердить удаление',
    deletionConfirmation: 'Удалить обращение без возможности восстановления?',
    responseRequired: 'Добавьте официальный ответ администрации.',
    reasonRequired: 'Укажите причину удаления.',
    invalidFormat: 'Допустимые форматы: JPEG, PNG и WebP.',
    invalidSize: 'Размер фотографии должен быть не более 10 МБ.',
    saved: 'Изменения сохранены. Статус:',
    saving: 'Сохранение...',
    saveChanges: 'Сохранить изменения',
    loadError: 'Не удалось загрузить обращение.',
    saveError: 'Не удалось сохранить изменения.',
    deleteError: 'Не удалось удалить обращение.',
    selectedStatus: 'Выбран статус',
    returnedStatus: 'но сервер вернул',
    reasons: {
      spam: 'Спам',
      false_information: 'Ложная информация',
      offensive: 'Оскорбительное содержание',
      inappropriate_photo: 'Неподходящая фотография',
      duplicate: 'Дублирующее обращение',
      privacy: 'Нарушение конфиденциальности',
      other: 'Другое',
    },
  },
  kk: {
    closeReport: 'Өтінішті жабу',
    editReport: 'Өтінішті өңдеу',
    reportCard: 'Өтініш карточкасы',
    close: 'Жабу',
    loading: 'Өтініш жүктелуде',
    unavailable: 'Өтініш қолжетімсіз',
    authorUnavailable: 'Қолжетімсіз',
    deletedAuthor: 'Автор жойылған',
    openLocation: 'Орналасқан жерін ашу',
    problemPhoto: 'Мәселенің фотосуреті',
    photoError: 'Фотосуретті жүктеу мүмкін болмады',
    noPhoto: 'Фотосурет тіркелмеген',
    processing: 'Өтінішті өңдеу',
    processingDescription: 'Сақтағаннан кейін мәртебе, жауап және фотосурет тұрғынға қолжетімді болады.',
    reportStatus: 'Өтініш мәртебесі',
    officialResponse: 'Әкімшіліктің ресми жауабы',
    responsePlaceholder: 'Орындалған жұмыстарды немесе қабылдамау себебін сипаттаңыз...',
    resultPhoto: 'Нәтиженің фотосуреті',
    resultPhotoAlt: 'Мәселені шешу нәтижесі',
    replacePhoto: 'Фотосуретті ауыстыру',
    uploadPhoto: 'Фотосуретті жүктеу',
    photoRequirements: 'JPEG, PNG, WebP · 10 МБ дейін',
    cancelFile: 'Файл таңдауын болдырмау',
    deletion: 'Өтінішті жою',
    deletionDescription: 'Өтініш картадан жойылады. Автордың есептік жазбасы бар болса, оған жою себебі көрсетілген хабарлама жіберіледі.',
    deleteReport: 'Өтінішті жою',
    deletionReason: 'Жою себебі',
    selectReason: 'Себебін таңдаңыз',
    adminComment: 'Әкімшіліктің түсініктемесі',
    cancel: 'Бас тарту',
    confirmDeletion: 'Жоюды растау',
    deletionConfirmation: 'Өтінішті қалпына келтіру мүмкіндігінсіз жою керек пе?',
    responseRequired: 'Әкімшіліктің ресми жауабын қосыңыз.',
    reasonRequired: 'Жою себебін көрсетіңіз.',
    invalidFormat: 'Рұқсат етілген пішімдер: JPEG, PNG және WebP.',
    invalidSize: 'Фотосурет көлемі 10 МБ-тан аспауы керек.',
    saved: 'Өзгерістер сақталды. Мәртебесі:',
    saving: 'Сақталуда...',
    saveChanges: 'Өзгерістерді сақтау',
    loadError: 'Өтінішті жүктеу мүмкін болмады.',
    saveError: 'Өзгерістерді сақтау мүмкін болмады.',
    deleteError: 'Өтінішті жою мүмкін болмады.',
    selectedStatus: 'Таңдалған мәртебе',
    returnedStatus: 'бірақ сервер қайтарған мәртебе',
    reasons: {
      spam: 'Спам',
      false_information: 'Жалған ақпарат',
      offensive: 'Қорлайтын мазмұн',
      inappropriate_photo: 'Орынсыз фотосурет',
      duplicate: 'Қайталанған өтініш',
      privacy: 'Құпиялылықты бұзу',
      other: 'Басқа',
    },
  },
  en: {
    closeReport: 'Close report',
    editReport: 'Edit report',
    reportCard: 'Report details',
    close: 'Close',
    loading: 'Loading report',
    unavailable: 'Report unavailable',
    authorUnavailable: 'Unavailable',
    deletedAuthor: 'Author deleted',
    openLocation: 'Open location',
    problemPhoto: 'Problem photo',
    photoError: 'Unable to load photo',
    noPhoto: 'No photo attached',
    processing: 'Report processing',
    processingDescription: 'The status, response and photo will be available to the resident after saving.',
    reportStatus: 'Report status',
    officialResponse: 'Official administration response',
    responsePlaceholder: 'Describe the completed work or the reason for rejection...',
    resultPhoto: 'Resolution photo',
    resultPhotoAlt: 'Problem resolution result',
    replacePhoto: 'Replace photo',
    uploadPhoto: 'Upload photo',
    photoRequirements: 'JPEG, PNG, WebP · up to 10 MB',
    cancelFile: 'Cancel file selection',
    deletion: 'Report deletion',
    deletionDescription: 'The report will disappear from the map. The author will receive a notification explaining the reason if their account still exists.',
    deleteReport: 'Delete report',
    deletionReason: 'Reason for deletion',
    selectReason: 'Select a reason',
    adminComment: 'Administration comment',
    cancel: 'Cancel',
    confirmDeletion: 'Confirm deletion',
    deletionConfirmation: 'Permanently delete this report? This action cannot be undone.',
    responseRequired: 'Add an official administration response.',
    reasonRequired: 'Specify the reason for deletion.',
    invalidFormat: 'Supported formats: JPEG, PNG and WebP.',
    invalidSize: 'The photo must not exceed 10 MB.',
    saved: 'Changes saved. Status:',
    saving: 'Saving...',
    saveChanges: 'Save changes',
    loadError: 'Unable to load report.',
    saveError: 'Unable to save changes.',
    deleteError: 'Unable to delete report.',
    selectedStatus: 'Selected status',
    returnedStatus: 'but the server returned',
    reasons: {
      spam: 'Spam',
      false_information: 'False information',
      offensive: 'Offensive content',
      inappropriate_photo: 'Inappropriate photo',
      duplicate: 'Duplicate report',
      privacy: 'Privacy violation',
      other: 'Other',
    },
  },
};

type Props = {
  reportId: string;
  onClose: () => void;
  onSaved: () => void;
};

type EditorError =
  | {
      type:
        | 'responseRequired'
        | 'reasonRequired'
        | 'invalidFormat'
        | 'invalidSize';
    }
  | {
      type:
        | 'loadError'
        | 'saveError'
        | 'deleteError';
      message: string;
    }
  | {
      type: 'statusMismatch';
      expected: ReportStatus;
      actual: ReportStatus;
    };

export default function ReportEditor({
  reportId,
  onClose,
  onSaved,
}: Props) {
  const { language } = useSettings();

  const {
    tr,
    category: localizeCategory,
    formatDate,
    formatNumber,
  } = useTranslation();

  const t = translations[language];

  const [report, setReport] =
    useState<AdminReport | null>(null);


  const [photo, setPhoto] =
    useState<string | null>(null);

  const [resultPhoto, setResultPhoto] =
    useState<string | null>(null);

  const [status, setStatus] =
    useState<ReportStatus>('new');

  const [response, setResponse] = useState('');

  const [file, setFile] =
    useState<File | null>(null);

  const [preview, setPreview] =
    useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] =
    useState<EditorError | null>(null);

  const [success, setSuccess] = useState(false);

  const [deleting, setDeleting] = useState(false);

  const [reason, setReason] =
    useState<ComplaintReason | ''>('');

  const [details, setDetails] = useState('');

  const busyRef = useRef(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const uploadedRef = useRef<{
    file: File;
    path: string;
  } | null>(null);

  const localizeStatus = (
    value: ReportStatus
  ) => tr(value);

  const localizeReason = (
    value: string
  ) => {
    return (
      t.reasons[value as ComplaintReason] ||
      value
    );
  };

  const errorMessage = (() => {
    if (!error) return '';

    if (error.type === 'statusMismatch') {
      return `${t.selectedStatus} «${localizeStatus(error.expected)}», ${t.returnedStatus} «${localizeStatus(error.actual)}».`;
    }

    if ('message' in error) {
      return language === 'ru'
        ? error.message || t[error.type]
        : t[error.type];
    }

    return t[error.type];
  })();

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError(null);

      try {
        const result = await getReport(reportId);

        const [original, resolved] =
          await Promise.allSettled([
            getPhotoUrl(result.photo_path),
            getPhotoUrl(
              result.resolution_photo_path,
              'resolution-photos'
            ),
          ]);

        if (!active) return;

        setReport(result);
        setStatus(result.status);
        setResponse(result.admin_response ?? '');

        setPhoto(
          original.status === 'fulfilled'
            ? original.value
            : null
        );

        setResultPhoto(
          resolved.status === 'fulfilled'
            ? resolved.value
            : null
        );
      } catch (error) {
        if (active) {
          setError({
            type: 'loadError',
            message: getErrorMessage(error),
          });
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
  }, [reportId]);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }

    const url = URL.createObjectURL(file);

    setPreview(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  useEffect(() => {
    const previous = document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (
        event.key === 'Escape' &&
        !busyRef.current
      ) {
        onClose();
      }
    };

    window.addEventListener(
      'keydown',
      handleKey
    );

    return () => {
      window.removeEventListener(
        'keydown',
        handleKey
      );
    };
  }, [onClose]);

  const save = async () => {
    if (!report || busyRef.current) return;

    setError(null);
    setSuccess(false);

    if (
      (
        status === 'resolved' ||
        status === 'rejected'
      ) &&
      !response.trim()
    ) {
      setError({
        type: 'responseRequired',
      });

      return;
    }

    busyRef.current = true;
    setSaving(true);

    try {
      let path = report.resolution_photo_path;

      if (file) {
        if (uploadedRef.current?.file === file) {
          path = uploadedRef.current.path;
        } else {
          path = await uploadResolutionPhoto(
            report.id,
            file
          );

          uploadedRef.current = {
            file,
            path,
          };
        }
      }

      await updateReport(
        report,
        status,
        response,
        path
      );

      onSaved();

      const updated = await getReport(report.id);

      setReport(updated);
      setStatus(updated.status);
      setResponse(updated.admin_response ?? '');
      setFile(null);

      uploadedRef.current = null;

      if (updated.status !== status) {
        setError({
          type: 'statusMismatch',
          expected: status,
          actual: updated.status,
        });
      } else {
        setSuccess(true);
      }

      const url = await getPhotoUrl(
        updated.resolution_photo_path,
        'resolution-photos'
      ).catch(() => null);

      setResultPhoto(url);
    } catch (error) {
      setError({
        type: 'saveError',
        message: getErrorMessage(error),
      });
    } finally {
      busyRef.current = false;
      setSaving(false);
    }
  };

  const remove = async () => {
    if (
      !report ||
      !reason ||
      busyRef.current
    ) {
      return;
    }

    if (
      reason === 'other' &&
      !details.trim()
    ) {
      setError({
        type: 'reasonRequired',
      });

      return;
    }

    if (
      !window.confirm(t.deletionConfirmation)
    ) {
      return;
    }

    busyRef.current = true;

    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      await deleteReportByAdmin(
        report,
        reason,
        details
      );

      onSaved();
      onClose();
    } catch (error) {
      setError({
        type: 'deleteError',
        message: getErrorMessage(error),
      });
    } finally {
      busyRef.current = false;
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        aria-label={t.closeReport}
        disabled={saving}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/30"
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-label={t.editReport}
        className="relative flex h-full w-full max-w-[640px] flex-col bg-white shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-border px-6 py-5">
          <div>
            <h2 className="text-base font-semibold">
              {t.reportCard}
            </h2>

            <p className="mt-1 text-[11px] text-text-gray">
              {reportId}
            </p>
          </div>

          <button
            disabled={saving}
            onClick={onClose}
            aria-label={t.close}
            className="rounded-lg p-2 text-text-gray hover:bg-bg"
          >
            <X size={21} />
          </button>
        </header>

        {loading ? (
          <div className="empty-state flex-1">
            <LoaderCircle
              size={28}
              className="animate-spin"
            />

            {t.loading}
          </div>
        ) : !report ? (
          <div className="empty-state flex-1">
            <AlertCircle size={30} />

            {errorMessage || t.unavailable}
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-7 overflow-y-auto p-6">
              <div>
                <div className="mb-3 flex flex-wrap items-center gap-3">
                  <StatusBadge
                    status={report.status}
                  />

                  <span className="text-xs text-text-gray">
                    {localizeCategory(
                      report.category
                    )}
                  </span>
                </div>

                <h3 className="text-xl font-semibold tracking-tight">
                  {report.title}
                </h3>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-text-gray">
                  {report.description}
                </p>
              </div>

              <div className="space-y-3 rounded-xl border border-border p-4">
                <div className="flex items-start gap-3 text-sm">
                  <MapPin
                    size={17}
                    className="mt-0.5 shrink-0 text-text-gray"
                  />

                  {report.address}
                </div>

                <div className="flex items-center gap-3 text-sm">
                  <ReportAuthor userId={report.user_id} />
                </div>

                <div className="flex items-center gap-3 text-xs text-text-gray">
                  <CalendarDays
                    size={17}
                    className="shrink-0"
                  />

                  {formatDate(report.created_at)}
                </div>

                {report.latitude !== null &&
                  report.longitude !== null && (
                    <a
                      href={`https://www.google.com/maps?q=${report.latitude},${report.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-medium text-primary"
                    >
                      <MapPin size={14} />

                      {t.openLocation}
                    </a>
                  )}
              </div>

              <section>
                <h4 className="panel-title mb-3">
                  {t.problemPhoto}
                </h4>

                {photo ? (
                  <a
                    href={photo}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <img
                      src={photo}
                      alt={t.problemPhoto}
                      className="max-h-80 w-full rounded-xl border border-border bg-bg object-contain"
                    />
                  </a>
                ) : (
                  <div className="empty-state rounded-xl border border-border bg-bg">
                    <ImageIcon
                      size={28}
                      strokeWidth={1.5}
                    />

                    {report.photo_path
                      ? t.photoError
                      : t.noPhoto}
                  </div>
                )}
              </section>

              <section className="space-y-5 border-t border-border pt-6">
                <div>
                  <h4 className="text-base font-semibold">
                    {t.processing}
                  </h4>

                  <p className="mt-1 text-xs text-text-gray">
                    {t.processingDescription}
                  </p>
                </div>

                <div>
                  <label
                    className="field-label"
                    htmlFor="report-status"
                  >
                    {t.reportStatus}
                  </label>

                  <select
                    id="report-status"
                    value={status}
                    disabled={saving}
                    onChange={event => {
                      setStatus(
                        event.target.value as ReportStatus
                      );

                      setSuccess(false);
                    }}
                    className="field"
                  >
                    {Object.keys(STATUS_LABELS).map(
                      value => (
                        <option
                          key={value}
                          value={value}
                        >
                          {localizeStatus(
                            value as ReportStatus
                          )}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label
                    className="field-label"
                    htmlFor="admin-response"
                  >
                    {t.officialResponse}
                  </label>

                  <textarea
                    id="admin-response"
                    value={response}
                    disabled={saving}
                    maxLength={4000}
                    rows={5}
                    onChange={event => {
                      setResponse(
                        event.target.value
                      );

                      setSuccess(false);
                    }}
                    placeholder={
                      t.responsePlaceholder
                    }
                    className="field resize-y leading-6"
                  />

                  <p className="mt-1 text-right text-xs text-text-light">
                    {formatNumber(response.length)}
                    /
                    {formatNumber(4000)}
                  </p>
                </div>

                <div>
                  <h4 className="panel-title mb-3">
                    {t.resultPhoto}
                  </h4>

                  {(preview || resultPhoto) && (
                    <img
                      src={
                        preview ||
                        resultPhoto ||
                        ''
                      }
                      alt={t.resultPhotoAlt}
                      className="mb-3 max-h-72 w-full rounded-xl border border-border bg-bg object-contain"
                    />
                  )}

                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={event => {
                      const selected =
                        event.target.files?.[0];

                      event.target.value = '';

                      if (!selected) return;

                      setError(null);
                      setSuccess(false);

                      if (
                        ![
                          'image/jpeg',
                          'image/png',
                          'image/webp',
                        ].includes(selected.type)
                      ) {
                        setError({
                          type: 'invalidFormat',
                        });

                        return;
                      }

                      if (
                        selected.size === 0 ||
                        selected.size > 10485760
                      ) {
                        setError({
                          type: 'invalidSize',
                        });

                        return;
                      }

                      setFile(selected);
                    }}
                  />

                  <button
                    disabled={saving}
                    onClick={() =>
                      fileRef.current?.click()
                    }
                    className="flex w-full flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-bg/50 px-5 py-7 hover:border-primary hover:bg-primary-light/40"
                  >
                    <UploadCloud
                      size={25}
                      strokeWidth={1.5}
                      className="text-text-gray"
                    />

                    <span className="text-sm font-medium">
                      {file || resultPhoto
                        ? t.replacePhoto
                        : t.uploadPhoto}
                    </span>

                    <span className="text-xs text-text-gray">
                      {t.photoRequirements}
                    </span>
                  </button>

                  {file && (
                    <button
                      disabled={saving}
                      onClick={() =>
                        setFile(null)
                      }
                      className="mt-3 text-xs text-text-gray hover:text-error"
                    >
                      {t.cancelFile}
                    </button>
                  )}
                </div>
              </section>

              <section className="mt-6 space-y-3 border-t border-border pt-5">
                <h3 className="text-sm font-semibold text-error">
                  {t.deletion}
                </h3>

                <p className="text-xs text-text-gray">
                  {t.deletionDescription}
                </p>

                {!deleting ? (
                  <button
                    className="btn text-error"
                    disabled={saving}
                    onClick={() => {
                      setDeleting(true);
                      setSuccess(false);
                      setError(null);
                    }}
                  >
                    <Trash2 size={16} />

                    {t.deleteReport}
                  </button>
                ) : (
                  <div className="space-y-3">
                    <label
                      className="field-label"
                      htmlFor="delete-reason"
                    >
                      {t.deletionReason}
                    </label>

                    <select
                      id="delete-reason"
                      className="field w-full"
                      value={reason}
                      disabled={saving}
                      onChange={event =>
                        setReason(
                          event.target.value as
                            | ComplaintReason
                            | ''
                        )
                      }
                    >
                      <option value="">
                        {t.selectReason}
                      </option>

                      {Object.keys(
                        COMPLAINT_REASON_LABELS
                      ).map(value => (
                        <option
                          key={value}
                          value={value}
                        >
                          {localizeReason(value)}
                        </option>
                      ))}
                    </select>

                    <label
                      className="field-label"
                      htmlFor="delete-details"
                    >
                      {t.adminComment}
                    </label>

                    <textarea
                      id="delete-details"
                      className="field w-full"
                      rows={3}
                      maxLength={500}
                      value={details}
                      disabled={saving}
                      onChange={event =>
                        setDetails(
                          event.target.value
                        )
                      }
                    />

                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        className="btn"
                        disabled={saving}
                        onClick={() => {
                          setDeleting(false);
                          setError(null);
                        }}
                      >
                        {t.cancel}
                      </button>

                      <button
                        className="btn bg-red-700 text-white hover:bg-red-800"
                        disabled={
                          saving ||
                          !reason ||
                          (
                            reason === 'other' &&
                            !details.trim()
                          )
                        }
                        onClick={() =>
                          void remove()
                        }
                      >
                        {t.confirmDeletion}
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </div>

            <footer className="space-y-3 border-t border-border bg-white p-5">
              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-xs text-error"
                >
                  <AlertCircle
                    size={17}
                    className="shrink-0"
                  />

                  {errorMessage}
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-xs text-success"
                >
                  <CheckCircle2 size={17} />

                  <span>
                    {t.saved}{' '}
                    {localizeStatus(
                      report.status
                    )}
                  </span>
                </div>
              )}

              <div className="flex justify-end gap-3">
                <button
                  className="btn"
                  disabled={saving}
                  onClick={onClose}
                >
                  {t.close}
                </button>

                <button
                  className="btn-primary"
                  disabled={
                    saving ||
                    deleting
                  }
                  onClick={() => void save()}
                >
                  {saving ? (
                    <LoaderCircle
                      size={17}
                      className="animate-spin"
                    />
                  ) : (
                    <Save size={17} />
                  )}

                  {saving
                    ? t.saving
                    : t.saveChanges}
                </button>
              </div>
            </footer>
          </>
        )}
      </section>
    </div>
  );
}