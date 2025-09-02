/**
 * フォーム要素コンポーネント - JavaScript機能
 */

class FormComponent {
  constructor() {
    this.validators = new Map();
    this.init();
  }

  init() {
    this.initFloatingLabels();
    this.initFileInputs();
    this.initFormValidation();
    this.initPasswordToggle();
    this.initCharacterCounter();
    this.initAutoResize();
  }

  /**
   * フローティングラベルの初期化
   */
  initFloatingLabels() {
    const floatingGroups = document.querySelectorAll('.form__group--floating');
    
    floatingGroups.forEach(group => {
      const input = group.querySelector('.form__input');
      const label = group.querySelector('.form__label');
      
      if (!input || !label) return;

      // 初期状態で値がある場合の処理
      this.updateFloatingLabel(input, label);

      // 入力イベント
      input.addEventListener('input', () => {
        this.updateFloatingLabel(input, label);
      });

      // フォーカスイベント
      input.addEventListener('focus', () => {
        label.style.color = 'var(--color-primary)';
      });

      input.addEventListener('blur', () => {
        label.style.color = '';
      });
    });
  }

  /**
   * フローティングラベルの状態を更新
   */
  updateFloatingLabel(input, label) {
    if (input.value.trim() !== '') {
      label.classList.add('form__label--filled');
    } else {
      label.classList.remove('form__label--filled');
    }
  }

  /**
   * ファイル入力の初期化
   */
  initFileInputs() {
    const fileInputs = document.querySelectorAll('.form__file-input');
    
    fileInputs.forEach(input => {
      const button = input.nextElementSibling;
      const originalText = button.textContent;
      
      input.addEventListener('change', (e) => {
        const files = e.target.files;
        if (files.length > 0) {
          const fileName = files.length === 1 ? files[0].name : `${files.length}個のファイル`;
          button.textContent = fileName;
        } else {
          button.textContent = originalText;
        }
      });
    });
  }

  /**
   * フォームバリデーションの初期化
   */
  initFormValidation() {
    // リアルタイムバリデーション
    const inputs = document.querySelectorAll('.form__input[data-validate]');
    
    inputs.forEach(input => {
      input.addEventListener('blur', () => {
        this.validateField(input);
      });

      input.addEventListener('input', () => {
        // エラー状態の場合はリアルタイムで検証
        if (input.classList.contains('form__input--error')) {
          this.validateField(input);
        }
      });
    });

    // フォーム送信時のバリデーション
    const forms = document.querySelectorAll('form[data-validate]');
    forms.forEach(form => {
      form.addEventListener('submit', (e) => {
        if (!this.validateForm(form)) {
          e.preventDefault();
        }
      });
    });
  }

  /**
   * 単一フィールドのバリデーション
   */
  validateField(input) {
    const rules = input.dataset.validate.split('|');
    const value = input.value.trim();
    let isValid = true;
    let errorMessage = '';

    for (const rule of rules) {
      const [ruleName, ruleValue] = rule.split(':');
      
      switch (ruleName) {
        case 'required':
          if (!value) {
            isValid = false;
            errorMessage = 'この項目は必須です';
          }
          break;
          
        case 'min':
          if (value.length < parseInt(ruleValue)) {
            isValid = false;
            errorMessage = `${ruleValue}文字以上入力してください`;
          }
          break;
          
        case 'max':
          if (value.length > parseInt(ruleValue)) {
            isValid = false;
            errorMessage = `${ruleValue}文字以内で入力してください`;
          }
          break;
          
        case 'email':
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (value && !emailRegex.test(value)) {
            isValid = false;
            errorMessage = '正しいメールアドレスを入力してください';
          }
          break;
          
        case 'tel':
          const telRegex = /^[\d-+().\s]+$/;
          if (value && !telRegex.test(value)) {
            isValid = false;
            errorMessage = '正しい電話番号を入力してください';
          }
          break;
          
        case 'url':
          try {
            if (value) new URL(value);
          } catch {
            isValid = false;
            errorMessage = '正しいURLを入力してください';
          }
          break;
          
        case 'number':
          if (value && isNaN(value)) {
            isValid = false;
            errorMessage = '数値を入力してください';
          }
          break;
          
        case 'pattern':
          const regex = new RegExp(ruleValue);
          if (value && !regex.test(value)) {
            isValid = false;
            errorMessage = '入力形式が正しくありません';
          }
          break;
      }
      
      if (!isValid) break;
    }

    this.setFieldState(input, isValid, errorMessage);
    return isValid;
  }

  /**
   * フォーム全体のバリデーション
   */
  validateForm(form) {
    const inputs = form.querySelectorAll('.form__input[data-validate]');
    let isFormValid = true;

    inputs.forEach(input => {
      const isFieldValid = this.validateField(input);
      if (!isFieldValid) {
        isFormValid = false;
      }
    });

    return isFormValid;
  }

  /**
   * フィールドの状態を設定
   */
  setFieldState(input, isValid, message = '') {
    const group = input.closest('.form__group');
    if (!group) return;

    // 既存のメッセージを削除
    const existingMessage = group.querySelector('.form__message');
    if (existingMessage) {
      existingMessage.remove();
    }

    // クラスをリセット
    input.classList.remove('form__input--error', 'form__input--success');

    if (isValid) {
      input.classList.add('form__input--success');
    } else {
      input.classList.add('form__input--error');
      
      // エラーメッセージを追加
      if (message) {
        const messageEl = document.createElement('div');
        messageEl.className = 'form__message form__message--error';
        messageEl.textContent = message;
        group.appendChild(messageEl);
      }
    }
  }

  /**
   * パスワード表示/非表示トグルの初期化
   */
  initPasswordToggle() {
    const passwordToggles = document.querySelectorAll('[data-password-toggle]');
    
    passwordToggles.forEach(toggle => {
      toggle.addEventListener('click', () => {
        const targetId = toggle.dataset.passwordToggle;
        const input = document.getElementById(targetId);
        
        if (input) {
          const isPassword = input.type === 'password';
          input.type = isPassword ? 'text' : 'password';
          toggle.textContent = isPassword ? '🙈' : '👁️';
          toggle.setAttribute('aria-label', isPassword ? 'パスワードを隠す' : 'パスワードを表示');
        }
      });
    });
  }

  /**
   * 文字数カウンターの初期化
   */
  initCharacterCounter() {
    const inputsWithCounter = document.querySelectorAll('[data-counter]');
    
    inputsWithCounter.forEach(input => {
      const maxLength = parseInt(input.dataset.counter) || input.maxLength;
      if (!maxLength) return;

      const counter = document.createElement('div');
      counter.className = 'form__counter';
      counter.style.cssText = `
        font-size: var(--font-size-sm);
        color: var(--color-text-muted);
        text-align: right;
        margin-top: var(--spacing-xs);
      `;

      const group = input.closest('.form__group');
      if (group) {
        group.appendChild(counter);
      }

      const updateCounter = () => {
        const current = input.value.length;
        counter.textContent = `${current}/${maxLength}`;
        
        if (current > maxLength * 0.9) {
          counter.style.color = 'var(--color-warning)';
        } else if (current === maxLength) {
          counter.style.color = 'var(--color-danger)';
        } else {
          counter.style.color = 'var(--color-text-muted)';
        }
      };

      updateCounter();
      input.addEventListener('input', updateCounter);
    });
  }

  /**
   * テキストエリアの自動リサイズ初期化
   */
  initAutoResize() {
    const autoResizeTextareas = document.querySelectorAll('.form__textarea[data-auto-resize]');
    
    autoResizeTextareas.forEach(textarea => {
      const resize = () => {
        textarea.style.height = 'auto';
        textarea.style.height = textarea.scrollHeight + 'px';
      };

      textarea.addEventListener('input', resize);
      // 初期化時にもリサイズ
      resize();
    });
  }

  /**
   * カスタムバリデーターを追加
   */
  addValidator(name, fn) {
    this.validators.set(name, fn);
  }

  /**
   * フィールドの値を取得
   */
  getFieldValue(input) {
    if (input.type === 'checkbox') {
      return input.checked;
    } else if (input.type === 'radio') {
      const form = input.closest('form');
      const checked = form.querySelector(`input[name="${input.name}"]:checked`);
      return checked ? checked.value : null;
    } else {
      return input.value.trim();
    }
  }

  /**
   * フォームデータを取得
   */
  getFormData(form) {
    const formData = new FormData(form);
    const data = {};
    
    for (const [key, value] of formData.entries()) {
      if (data[key]) {
        // 複数の値がある場合は配列にする
        if (Array.isArray(data[key])) {
          data[key].push(value);
        } else {
          data[key] = [data[key], value];
        }
      } else {
        data[key] = value;
      }
    }
    
    return data;
  }

  /**
   * フォームをリセット
   */
  resetForm(form) {
    form.reset();
    
    // バリデーション状態をクリア
    const inputs = form.querySelectorAll('.form__input');
    inputs.forEach(input => {
      input.classList.remove('form__input--error', 'form__input--success');
    });
    
    // エラーメッセージを削除
    const messages = form.querySelectorAll('.form__message');
    messages.forEach(message => message.remove());
    
    // ファイル入力のテキストをリセット
    const fileButtons = form.querySelectorAll('.form__file-button');
    fileButtons.forEach(button => {
      button.textContent = 'ファイルを選択';
    });
  }
}

// ユーティリティ関数
const FormUtils = {
  /**
   * フォームを無効化/有効化
   */
  toggleFormDisabled(form, disabled = true) {
    const elements = form.querySelectorAll('input, textarea, select, button');
    elements.forEach(el => {
      el.disabled = disabled;
    });
  },

  /**
   * 入力値をサニタイズ
   */
  sanitizeInput(value) {
    return value.replace(/<[^>]*>?/gm, '').trim();
  },

  /**
   * パスワード強度をチェック
   */
  checkPasswordStrength(password) {
    const strength = {
      score: 0,
      feedback: []
    };

    if (password.length >= 8) strength.score++;
    else strength.feedback.push('8文字以上にしてください');

    if (/[a-z]/.test(password)) strength.score++;
    else strength.feedback.push('小文字を含めてください');

    if (/[A-Z]/.test(password)) strength.score++;
    else strength.feedback.push('大文字を含めてください');

    if (/\d/.test(password)) strength.score++;
    else strength.feedback.push('数字を含めてください');

    if (/[^a-zA-Z\d]/.test(password)) strength.score++;
    else strength.feedback.push('記号を含めてください');

    const levels = ['非常に弱い', '弱い', '普通', '強い', '非常に強い'];
    strength.level = levels[Math.min(strength.score, 4)];

    return strength;
  },

  /**
   * 日本語の郵便番号を正規化
   */
  normalizePostalCode(value) {
    return value.replace(/[^\d-]/g, '').replace(/(\d{3})(\d{4})/, '$1-$2');
  },

  /**
   * 日本語の電話番号を正規化
   */
  normalizePhoneNumber(value) {
    const cleaned = value.replace(/[^\d-()]/g, '');
    // 基本的な日本の電話番号パターンに整形
    if (cleaned.length === 10) {
      return cleaned.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
    } else if (cleaned.length === 11) {
      return cleaned.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3');
    }
    return cleaned;
  }
};

// グローバルに公開
window.FormComponent = FormComponent;
window.FormUtils = FormUtils;

// DOM読み込み完了後に初期化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new FormComponent();
  });
} else {
  new FormComponent();
}