import QalaAlert, {
    type QalaAlertButton,
    type QalaAlertOptions,
    type QalaAlertType,
} from '@/components/QalaAlert';
import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from 'react';

type AlertContextType = {
  showAlert: (options: QalaAlertOptions) => void;

  alert: (
    title: string,
    message?: string,
    buttons?: QalaAlertButton[],
    options?: {
      type?: QalaAlertType;
      cancelable?: boolean;
      onDismiss?: () => void;
    }
  ) => void;

  hideAlert: () => void;
};

const AlertContext =
  createContext<AlertContextType | undefined>(undefined);

export function AlertProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [currentAlert, setCurrentAlert] =
    useState<QalaAlertOptions | null>(null);

  const currentRef =
    useRef<QalaAlertOptions | null>(null);

  const queueRef = useRef<QalaAlertOptions[]>([]);

  const showAlert = useCallback(
    (options: QalaAlertOptions) => {
      if (currentRef.current) {
        queueRef.current.push(options);
        return;
      }

      currentRef.current = options;
      setCurrentAlert(options);
    },
    []
  );

  const hideAlert = useCallback(() => {
    const nextAlert =
      queueRef.current.shift() ?? null;

    currentRef.current = nextAlert;
    setCurrentAlert(nextAlert);
  }, []);

  const handleDismiss = useCallback(() => {
    const dismissedAlert = currentRef.current;

    hideAlert();

    dismissedAlert?.onDismiss?.();
  }, [hideAlert]);

  const handleAction = useCallback(
    async (button: QalaAlertButton) => {
      if (!currentRef.current) return;

      hideAlert();

      try {
        await button.onPress?.();
      } catch (error) {
        console.error(
          'Ошибка действия диалогового окна:',
          error
        );
      }
    },
    [hideAlert]
  );

  const alert = useCallback(
    (
      title: string,
      message?: string,
      buttons?: QalaAlertButton[],
      options?: {
        type?: QalaAlertType;
        cancelable?: boolean;
        onDismiss?: () => void;
      }
    ) => {
      showAlert({
        title,
        message,
        buttons,
        type:
          options?.type ??
          (buttons && buttons.length > 1
            ? 'confirm'
            : 'info'),
        cancelable: options?.cancelable ?? false,
        onDismiss: options?.onDismiss,
      });
    },
    [showAlert]
  );

  const value = useMemo(
    () => ({
      showAlert,
      alert,
      hideAlert,
    }),
    [showAlert, alert, hideAlert]
  );

  return (
    <AlertContext.Provider value={value}>
      {children}

      {currentAlert && (
        <QalaAlert
          visible
          options={currentAlert}
          onClose={handleDismiss}
          onAction={handleAction}
        />
      )}
    </AlertContext.Provider>
  );
}

export function useQalaAlert() {
  const context = useContext(AlertContext);

  if (!context) {
    throw new Error(
      'useQalaAlert must be used inside AlertProvider'
    );
  }

  return context;
}