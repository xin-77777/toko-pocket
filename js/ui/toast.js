/**
 * Toko Pocket — Lightweight Toast Notification Helper
 */

let containerEl = null;

let activeTimer = null;

export function showToast(message, type = 'default', durationMs = 2600) {
  if (!containerEl) {
    containerEl = document.getElementById('toast-container');
  }
  if (!containerEl || !message) return;

  if (activeTimer) {
    window.clearTimeout(activeTimer);
    activeTimer = null;
  }
  containerEl.innerHTML = '';

  const toast = document.createElement('div');
  toast.className = `toast${type === 'success' ? ' is-success' : type === 'error' ? ' is-error' : ''}`;
  toast.setAttribute('role', 'status');
  toast.textContent = message;

  containerEl.appendChild(toast);

  activeTimer = window.setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(6px)';
    toast.style.transition = 'opacity 180ms ease, transform 180ms ease';
    window.setTimeout(() => toast.remove(), 200);
    activeTimer = null;
  }, durationMs);
}
