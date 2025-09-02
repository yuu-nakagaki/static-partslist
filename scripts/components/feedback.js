/**
 * フィードバックコンポーネント - JavaScript機能
 */

class FeedbackComponent {
  constructor() {
    this.toastContainer = null;
    this.toastCounter = 0;
    this.activeToasts = new Map();
    this.loadingOverlay = null;
    this.init();
  }

  init() {
    this.initAlerts();
    this.initToastContainer();
    this.initLoadingOverlay();
  }

  /**
   * アラートの初期化
   */
  initAlerts() {
    // 閉じるボタンの処理
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('alert__close')) {
        const alert = e.target.closest('.alert');
        if (alert) {
          this.closeAlert(alert);
        }
      }
    });
  }

  /**
   * アラートを閉じる
   */
  closeAlert(alert) {
    alert.style.opacity = '0';
    alert.style.transform = 'translateY(-10px)';
    
    setTimeout(() => {
      if (alert.parentNode) {
        alert.parentNode.removeChild(alert);
      }
    }, 200);

    // カスタムイベントを発火
    const closeEvent = new CustomEvent('alertClose', {
      detail: { alert: alert }
    });
    alert.dispatchEvent(closeEvent);
  }

  /**
   * トーストコンテナの初期化
   */
  initToastContainer() {
    // デフォルトのトーストコンテナを作成
    this.createToastContainer('top-right');
  }

  /**
   * トーストコンテナを作成
   */
  createToastContainer(position = 'top-right') {
    // 既存のコンテナを削除
    if (this.toastContainer) {
      this.toastContainer.remove();
    }

    this.toastContainer = document.createElement('div');
    this.toastContainer.className = `toast-container toast-container--${position}`;
    this.toastContainer.setAttribute('aria-live', 'polite');
    this.toastContainer.setAttribute('aria-atomic', 'true');
    
    document.body.appendChild(this.toastContainer);
  }

  /**
   * トーストを表示
   */
  showToast(options = {}) {
    const {
      title = '',
      message = '',
      type = 'info',
      duration = 5000,
      showProgress = true,
      showTime = true,
      closeable = true
    } = options;

    this.toastCounter++;
    const toastId = `toast-${this.toastCounter}`;
    
    const toast = this.createToastElement({
      id: toastId,
      title,
      message,
      type,
      showTime,
      closeable
    });

    // コンテナに追加
    this.toastContainer.appendChild(toast);

    // アニメーションで表示
    requestAnimationFrame(() => {
      toast.classList.add('toast--show');
    });

    // プログレスバーを追加
    if (showProgress && duration > 0) {
      this.addProgressBar(toast, duration, type);
    }

    // 自動で閉じる
    if (duration > 0) {
      const timeoutId = setTimeout(() => {
        this.closeToast(toast);
      }, duration);

      this.activeToasts.set(toastId, {
        element: toast,
        timeoutId: timeoutId
      });
    }

    // カスタムイベントを発火
    const showEvent = new CustomEvent('toastShow', {
      detail: { 
        toast: toast,
        id: toastId,
        type: type,
        message: message
      }
    });
    document.dispatchEvent(showEvent);

    return toastId;
  }

  /**
   * トースト要素を作成
   */
  createToastElement(options) {
    const { id, title, message, type, showTime, closeable } = options;
    
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.id = id;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    toast.setAttribute('aria-atomic', 'true');

    // ヘッダー
    if (title || showTime || closeable) {
      const header = document.createElement('div');
      header.className = 'toast__header';

      if (title) {
        const titleEl = document.createElement('div');
        titleEl.className = 'toast__title';
        titleEl.textContent = title;
        header.appendChild(titleEl);
      }

      if (showTime) {
        const timeEl = document.createElement('small');
        timeEl.className = 'toast__time';
        timeEl.textContent = this.formatTime(new Date());
        header.appendChild(timeEl);
      }

      if (closeable) {
        const closeBtn = document.createElement('button');
        closeBtn.className = 'toast__close';
        closeBtn.innerHTML = '×';
        closeBtn.setAttribute('aria-label', '閉じる');
        closeBtn.addEventListener('click', () => {
          this.closeToast(toast);
        });
        header.appendChild(closeBtn);
      }

      toast.appendChild(header);
    }

    // ボディ
    const body = document.createElement('div');
    body.className = 'toast__body';

    // アイコン
    const icon = document.createElement('div');
    icon.className = 'toast__icon';
    icon.innerHTML = this.getToastIcon(type);
    body.appendChild(icon);

    // コンテンツ
    const content = document.createElement('div');
    content.className = 'toast__content';

    const text = document.createElement('div');
    text.className = 'toast__text';
    text.textContent = message;
    content.appendChild(text);

    body.appendChild(content);
    toast.appendChild(body);

    return toast;
  }

  /**
   * プログレスバーを追加
   */
  addProgressBar(toast, duration, type) {
    const progress = document.createElement('div');
    progress.className = 'toast__progress';
    progress.style.width = '100%';
    progress.style.transitionDuration = duration + 'ms';
    
    toast.appendChild(progress);

    // アニメーションを開始
    requestAnimationFrame(() => {
      progress.style.width = '0%';
    });
  }

  /**
   * トーストを閉じる
   */
  closeToast(toast) {
    toast.classList.remove('toast--show');
    toast.classList.add('toast--hide');

    // アクティブなトーストから削除
    const toastData = Array.from(this.activeToasts.values()).find(data => data.element === toast);
    if (toastData) {
      clearTimeout(toastData.timeoutId);
      this.activeToasts.delete(toast.id);
    }

    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);

    // カスタムイベントを発火
    const closeEvent = new CustomEvent('toastClose', {
      detail: { toast: toast }
    });
    document.dispatchEvent(closeEvent);
  }

  /**
   * 全てのトーストを閉じる
   */
  clearAllToasts() {
    const toasts = this.toastContainer.querySelectorAll('.toast');
    toasts.forEach(toast => {
      this.closeToast(toast);
    });
  }

  /**
   * トーストアイコンを取得
   */
  getToastIcon(type) {
    const icons = {
      success: '✅',
      danger: '❌',
      warning: '⚠️',
      info: 'ℹ️',
      primary: '🔵'
    };
    return icons[type] || icons.info;
  }

  /**
   * 時刻をフォーマット
   */
  formatTime(date) {
    return date.toLocaleTimeString('ja-JP', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * ローディングオーバーレイの初期化
   */
  initLoadingOverlay() {
    this.loadingOverlay = document.createElement('div');
    this.loadingOverlay.className = 'loading-overlay';
    this.loadingOverlay.innerHTML = `
      <div class="loading loading--lg">
        <div class="loading__spinner"></div>
        <div class="loading__text">読み込み中...</div>
      </div>
    `;
    document.body.appendChild(this.loadingOverlay);
  }

  /**
   * ローディングを表示
   */
  showLoading(options = {}) {
    const {
      message = '読み込み中...',
      type = 'spinner',
      size = 'lg',
      dark = false
    } = options;

    // メッセージとタイプを更新
    const loading = this.loadingOverlay.querySelector('.loading');
    const text = this.loadingOverlay.querySelector('.loading__text');
    const spinner = this.loadingOverlay.querySelector('.loading__spinner');

    text.textContent = message;
    loading.className = `loading loading--${size} loading--${type}`;
    
    if (dark) {
      this.loadingOverlay.classList.add('loading-overlay--dark');
    } else {
      this.loadingOverlay.classList.remove('loading-overlay--dark');
    }

    // 表示
    this.loadingOverlay.classList.add('loading-overlay--show');
    document.body.style.overflow = 'hidden';

    // カスタムイベントを発火
    const showEvent = new CustomEvent('loadingShow', {
      detail: { overlay: this.loadingOverlay }
    });
    document.dispatchEvent(showEvent);
  }

  /**
   * ローディングを非表示
   */
  hideLoading() {
    this.loadingOverlay.classList.remove('loading-overlay--show');
    document.body.style.overflow = '';

    // カスタムイベントを発火
    const hideEvent = new CustomEvent('loadingHide', {
      detail: { overlay: this.loadingOverlay }
    });
    document.dispatchEvent(hideEvent);
  }

  /**
   * 遅延ローディングを表示
   */
  showLoadingFor(duration, options = {}) {
    this.showLoading(options);
    
    setTimeout(() => {
      this.hideLoading();
    }, duration);
  }
}

// ユーティリティ関数
const FeedbackUtils = {
  /**
   * 成功アラートを作成
   */
  createSuccessAlert(message, title = '成功', closeable = true) {
    return this.createAlert({
      type: 'success',
      title: title,
      message: message,
      closeable: closeable
    });
  },

  /**
   * エラーアラートを作成
   */
  createErrorAlert(message, title = 'エラー', closeable = true) {
    return this.createAlert({
      type: 'danger',
      title: title,
      message: message,
      closeable: closeable
    });
  },

  /**
   * 警告アラートを作成
   */
  createWarningAlert(message, title = '警告', closeable = true) {
    return this.createAlert({
      type: 'warning',
      title: title,
      message: message,
      closeable: closeable
    });
  },

  /**
   * 情報アラートを作成
   */
  createInfoAlert(message, title = '情報', closeable = true) {
    return this.createAlert({
      type: 'info',
      title: title,
      message: message,
      closeable: closeable
    });
  },

  /**
   * アラートを作成
   */
  createAlert(options = {}) {
    const {
      type = 'info',
      title = '',
      message = '',
      closeable = true,
      solid = false,
      size = ''
    } = options;

    const alert = document.createElement('div');
    alert.className = `alert alert--${type} ${solid ? 'alert--solid' : ''} ${size ? `alert--${size}` : ''}`;
    alert.setAttribute('role', 'alert');

    // アイコン
    const icon = document.createElement('div');
    icon.className = 'alert__icon';
    icon.innerHTML = this.getAlertIcon(type);
    alert.appendChild(icon);

    // コンテンツ
    const content = document.createElement('div');
    content.className = 'alert__content';

    if (title) {
      const titleEl = document.createElement('div');
      titleEl.className = 'alert__title';
      titleEl.textContent = title;
      content.appendChild(titleEl);
    }

    const text = document.createElement('div');
    text.className = 'alert__text';
    text.textContent = message;
    content.appendChild(text);

    alert.appendChild(content);

    // 閉じるボタン
    if (closeable) {
      const closeBtn = document.createElement('button');
      closeBtn.className = 'alert__close';
      closeBtn.innerHTML = '×';
      closeBtn.setAttribute('aria-label', '閉じる');
      alert.appendChild(closeBtn);
    }

    return alert;
  },

  /**
   * アラートアイコンを取得
   */
  getAlertIcon(type) {
    const icons = {
      success: '✅',
      danger: '❌',
      warning: '⚠️',
      info: 'ℹ️',
      primary: '🔵',
      light: '💡',
      dark: '⚫'
    };
    return icons[type] || icons.info;
  },

  /**
   * バッジを作成
   */
  createBadge(text, options = {}) {
    const {
      type = 'secondary',
      size = '',
      outline = false
    } = options;

    const badge = document.createElement('span');
    badge.className = `badge badge--${type} ${outline ? 'badge--outline' : ''} ${size ? `badge--${size}` : ''}`;
    badge.textContent = text;

    return badge;
  },

  /**
   * スケルトンを作成
   */
  createSkeleton(type = 'text', options = {}) {
    const {
      width = '',
      height = '',
      count = 1
    } = options;

    const container = document.createElement('div');
    
    for (let i = 0; i < count; i++) {
      const skeleton = document.createElement('div');
      skeleton.className = `skeleton skeleton--${type}`;
      
      if (width) skeleton.style.width = width;
      if (height) skeleton.style.height = height;
      
      container.appendChild(skeleton);
    }

    return count === 1 ? container.firstChild : container;
  },

  /**
   * スケルトンカードを作成
   */
  createSkeletonCard() {
    const card = document.createElement('div');
    card.className = 'card';
    card.style.padding = 'var(--spacing-lg)';

    // ヘッダー部分
    const header = document.createElement('div');
    header.style.marginBottom = 'var(--spacing-md)';
    header.appendChild(this.createSkeleton('title'));
    header.appendChild(this.createSkeleton('text', { width: '60%' }));
    card.appendChild(header);

    // コンテンツ部分
    const content = document.createElement('div');
    content.appendChild(this.createSkeleton('paragraph', { count: 3 }));
    card.appendChild(content);

    return card;
  },

  /**
   * 確認ダイアログを表示
   */
  showConfirm(message, title = '確認') {
    return new Promise((resolve) => {
      const confirmed = confirm(`${title}\n\n${message}`);
      resolve(confirmed);
    });
  },

  /**
   * プロンプトダイアログを表示
   */
  showPrompt(message, defaultValue = '', title = '入力') {
    return new Promise((resolve) => {
      const result = prompt(`${title}\n\n${message}`, defaultValue);
      resolve(result);
    });
  }
};

// グローバルに公開
window.FeedbackComponent = FeedbackComponent;
window.FeedbackUtils = FeedbackUtils;

// グローバルインスタンス
let globalFeedback = null;

// 簡易API
window.showToast = function(message, type = 'info', options = {}) {
  if (!globalFeedback) {
    globalFeedback = new FeedbackComponent();
  }
  return globalFeedback.showToast({
    message: message,
    type: type,
    ...options
  });
};

window.showLoading = function(options = {}) {
  if (!globalFeedback) {
    globalFeedback = new FeedbackComponent();
  }
  globalFeedback.showLoading(options);
};

window.hideLoading = function() {
  if (!globalFeedback) {
    globalFeedback = new FeedbackComponent();
  }
  globalFeedback.hideLoading();
};

window.clearAllToasts = function() {
  if (globalFeedback) {
    globalFeedback.clearAllToasts();
  }
};

// DOM読み込み完了後に初期化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    globalFeedback = new FeedbackComponent();
  });
} else {
  globalFeedback = new FeedbackComponent();
}