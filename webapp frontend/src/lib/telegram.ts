// Telegram WebApp integration
declare global {
  interface Window {
    Telegram?: {
      WebApp: {
        ready: () => void;
        expand: () => void;
        close: () => void;
        MainButton: {
          text: string;
          color: string;
          textColor: string;
          isVisible: boolean;
          isActive: boolean;
          show: () => void;
          hide: () => void;
          onClick: (callback: () => void) => void;
          offClick: (callback: () => void) => void;
          enable: () => void;
          disable: () => void;
        };
        BackButton: {
          isVisible: boolean;
          show: () => void;
          hide: () => void;
          onClick: (callback: () => void) => void;
          offClick: (callback: () => void) => void;
        };
        themeParams: {
          bg_color?: string;
          text_color?: string;
          hint_color?: string;
          link_color?: string;
          button_color?: string;
          button_text_color?: string;
          secondary_bg_color?: string;
        };
        colorScheme: 'light' | 'dark';
        initDataUnsafe: {
          user?: {
            id: number;
            first_name: string;
            last_name?: string;
            username?: string;
            language_code?: string;
          };
        };
        setHeaderColor: (color: string) => void;
        setBackgroundColor: (color: string) => void;
        enableClosingConfirmation: () => void;
        disableClosingConfirmation: () => void;
        onEvent: (eventType: string, callback: () => void) => void;
        offEvent: (eventType: string, callback: () => void) => void;
        sendData: (data: string) => void;
        openLink: (url: string) => void;
        openTelegramLink: (url: string) => void;
        showPopup: (params: {
          title?: string;
          message: string;
          buttons?: Array<{
            id?: string;
            type?: 'default' | 'ok' | 'close' | 'cancel' | 'destructive';
            text?: string;
          }>;
        }, callback?: (buttonId: string) => void) => void;
        showAlert: (message: string, callback?: () => void) => void;
        showConfirm: (message: string, callback?: (confirmed: boolean) => void) => void;
        HapticFeedback: {
          impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
          notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
          selectionChanged: () => void;
        };
      };
    };
  }
}

export const tg = typeof window !== 'undefined' ? window.Telegram?.WebApp : null;

export const initTelegramApp = () => {
  if (tg) {
    tg.ready();
    tg.expand();

    // Apply theme
    if (tg.colorScheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // Set header color (only if version >= 6.1)
    try {
      if (tg.isVersionAtLeast('6.1')) {
        tg.setHeaderColor('#1976D2');
        tg.setBackgroundColor(tg.colorScheme === 'dark' ? '#0D1B2A' : '#F5F5F5');
      }
    } catch (e) {
      console.warn("Theme methods not supported", e);
    }
  }
};

export const getTelegramUser = () => {
  const tgUser = (window as any).Telegram?.WebApp?.initDataUnsafe?.user;
  if (tgUser) return tgUser;

  // Fallback to specific test user ID as requested by user
  return {
    id: 7102675435,
    first_name: "Test",
    last_name: "User",
    username: "test_user_7102675435"
  };
};

export const hapticFeedback = (type: 'light' | 'medium' | 'heavy' | 'success' | 'error' | 'warning' | 'selection') => {
  if (tg?.HapticFeedback && tg.isVersionAtLeast('6.1')) {
    if (type === 'selection') {
      tg.HapticFeedback.selectionChanged();
    } else if (['success', 'error', 'warning'].includes(type)) {
      tg.HapticFeedback.notificationOccurred(type as 'success' | 'error' | 'warning');
    } else {
      tg.HapticFeedback.impactOccurred(type as 'light' | 'medium' | 'heavy');
    }
  }
};

export const closeTelegramApp = () => {
  if (tg) {
    tg.close();
  }
};
