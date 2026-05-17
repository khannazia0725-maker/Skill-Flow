(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function initSkillFlowMotion() {
    const scrollContainer = document.querySelector('body.app-layout > .main-content');

    function getAnchorTarget(link) {
      if (!link.hash || link.hash === '#') return null;
      try {
        const linkUrl = new URL(link.href, window.location.href);
        if (linkUrl.pathname !== window.location.pathname || linkUrl.origin !== window.location.origin) return null;
        return document.getElementById(decodeURIComponent(link.hash.slice(1)));
      } catch (error) {
        return null;
      }
    }

    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href*="#"]');
      if (!link) return;

      const target = getAnchorTarget(link);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({ behavior: prefersReducedMotion.matches ? 'auto' : 'smooth', block: 'start' });

      if (history.pushState) history.pushState(null, '', link.hash);
    });

    const revealTargets = document.querySelectorAll([
      'section',
      '.card',
      '.feature-card',
      '.step-card',
      '.skill-card',
      '.dashboard-card',
      '.request-card',
      '.profile-card',
      '.admin-card',
      '.admin-chart',
      '.admin-table-wrap',
      '.login-panel'
    ].join(','));

    if ('IntersectionObserver' in window && !prefersReducedMotion.matches) {
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('sf-revealed');
          observer.unobserve(entry.target);
        });
      }, {
        root: scrollContainer || null,
        threshold: 0.08,
        rootMargin: '0px 0px -8% 0px'
      });

      revealTargets.forEach((element) => {
        element.classList.add('sf-reveal');
        revealObserver.observe(element);
      });
    } else {
      revealTargets.forEach((element) => element.classList.add('sf-revealed'));
    }

    document.documentElement.classList.add('sf-motion-ready');
  }

  const icons = {
    success: 'fa-solid fa-check',
    error: 'fa-solid fa-xmark',
    warning: 'fa-solid fa-triangle-exclamation',
    info: 'fa-solid fa-circle-info',
    confirm: 'fa-solid fa-question',
    input: 'fa-solid fa-key'
  };

  function ensureToastStack() {
    let stack = document.querySelector('.sf-toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'sf-toast-stack';
      document.body.appendChild(stack);
    }
    return stack;
  }

  function closeWithAnimation(element, removeDelay = 180) {
    element.classList.add('is-leaving');
    window.setTimeout(() => element.remove(), removeDelay);
  }

  function toast(message, type = 'info', options = {}) {
    const stack = ensureToastStack();
    const toastEl = document.createElement('div');
    const title = options.title || {
      success: 'Success',
      error: 'Error',
      warning: 'Attention',
      info: 'SkillFlow'
    }[type] || 'SkillFlow';

    toastEl.className = `sf-toast ${type}`;
    toastEl.innerHTML = `
      <span class="sf-toast-icon"><i class="${icons[type] || icons.info}"></i></span>
      <span>
        <strong class="sf-toast-title">${escapeHTML(title)}</strong>
        <p class="sf-toast-message">${escapeHTML(message)}</p>
      </span>
      <button class="sf-toast-close" type="button" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
    `;
    stack.appendChild(toastEl);

    const close = () => closeWithAnimation(toastEl);
    toastEl.querySelector('.sf-toast-close').addEventListener('click', close);
    if (options.autoClose !== false) {
      window.setTimeout(close, options.duration || 2800);
    }
    return toastEl;
  }

  function modal({
    type = 'info',
    title = 'SkillFlow',
    message = '',
    confirmText = 'OK',
    cancelText = '',
    danger = false,
    fields = []
  } = {}) {
    return new Promise((resolve) => {
      const overlay = document.createElement('div');
      const fieldHtml = fields.length
        ? `<div class="sf-modal-fields">${fields.map((field) => `
            <div class="sf-field">
              <label for="sf-${field.name}">${escapeHTML(field.label || field.name)}</label>
              <input id="sf-${field.name}" name="${escapeHTML(field.name)}" type="${escapeHTML(field.type || 'text')}" placeholder="${escapeHTML(field.placeholder || '')}" ${field.required ? 'required' : ''}>
            </div>
          `).join('')}</div>`
        : '';

      overlay.className = 'sf-modal-overlay';
      overlay.innerHTML = `
        <div class="sf-modal ${type}" role="dialog" aria-modal="true">
          <button class="sf-modal-close" type="button" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
          <span class="sf-modal-icon"><i class="${icons[type] || icons.info}"></i></span>
          <h2 class="sf-modal-title">${escapeHTML(title)}</h2>
          ${message ? `<p class="sf-modal-message">${escapeHTML(message)}</p>` : ''}
          ${fieldHtml}
          <div class="sf-modal-actions">
            ${cancelText ? `<button class="sf-btn sf-btn-secondary" data-sf-cancel type="button">${escapeHTML(cancelText)}</button>` : ''}
            <button class="sf-btn ${danger ? 'sf-btn-danger' : 'sf-btn-primary'}" data-sf-confirm type="button">
              <i class="${danger ? 'fa-solid fa-trash' : 'fa-solid fa-check'}"></i>
              ${escapeHTML(confirmText)}
            </button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);

      const close = (value) => {
        closeWithAnimation(overlay, 160);
        resolve(value);
      };

      overlay.querySelector('.sf-modal-close').addEventListener('click', () => close(false));
      overlay.querySelector('[data-sf-cancel]')?.addEventListener('click', () => close(false));
      overlay.addEventListener('click', (event) => {
        if (event.target === overlay) close(false);
      });
      overlay.querySelector('[data-sf-confirm]').addEventListener('click', () => {
        if (!fields.length) {
          close(true);
          return;
        }

        const values = {};
        let valid = true;
        fields.forEach((field) => {
          const input = overlay.querySelector(`[name="${field.name}"]`);
          if (field.required && !input.value.trim()) valid = false;
          values[field.name] = input.value;
        });
        if (!valid) {
          toast('Please fill all required fields.', 'warning', { autoClose: true });
          return;
        }
        close(values);
      });

      const firstInput = overlay.querySelector('input');
      firstInput?.focus();
    });
  }

  function escapeHTML(value) {
    const div = document.createElement('div');
    div.textContent = value == null ? '' : String(value);
    return div.innerHTML;
  }

  window.SkillFlowUI = {
    toast,
    success(message, options) {
      return toast(message, 'success', options);
    },
    error(message, options = {}) {
      return toast(message, 'error', { autoClose: false, ...options });
    },
    info(message, options) {
      return toast(message, 'info', options);
    },
    show(message, type = 'info', title) {
      return modal({ type, title: title || (type === 'error' ? 'Something went wrong' : 'SkillFlow'), message });
    },
    confirmDialog(message, options = {}) {
      return modal({
        type: options.type || 'warning',
        title: options.title || 'Are you sure?',
        message,
        confirmText: options.confirmText || 'Confirm',
        cancelText: options.cancelText || 'Cancel',
        danger: Boolean(options.danger)
      });
    },
    input(options = {}) {
      return modal({
        type: 'input',
        title: options.title || 'Enter details',
        message: options.message || '',
        confirmText: options.confirmText || 'Submit',
        cancelText: options.cancelText || 'Cancel',
        fields: options.fields || []
      });
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    initSkillFlowMotion();

    document.querySelectorAll('.flash-message, .flash').forEach((messageEl) => {
      const message = messageEl.textContent.trim();
      if (!message) return;
      const type = messageEl.classList.contains('success') ? 'success'
        : messageEl.classList.contains('error') ? 'error'
        : messageEl.classList.contains('danger') ? 'error'
        : 'info';
      toast(message, type, { autoClose: type !== 'error' });
      messageEl.remove();
    });

    document.querySelectorAll('.flash-messages').forEach((wrapper) => {
      if (!wrapper.children.length) wrapper.remove();
    });
  });
}());
