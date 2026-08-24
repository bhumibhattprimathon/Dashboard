// ═══════════════════════════════════════════════════════════════════════════
//  NOTIFICATION SERVICE
//  Desktop push + sound + tab badge
// ═══════════════════════════════════════════════════════════════════════════

let _permission = typeof Notification !== "undefined" ? Notification.permission : "denied";
let _soundEnabled = true;

// Notification sound — tiny base64 encoded beep
const NOTIF_SOUND_URL = "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdH2JkYyGfHJ0eoOLjYqDd3Bze4SPko2HfXRyeIKMkY2IfHN0eYONko6Jf3Z0eoKMkI2Jf3Z1eoGLj4yHfnV0eYCKjYuGfXR0d3+IjIiFe3JzdnyCiYqFe3Fxc3l+hIeEe3BucHR5fYGDgXxzcHByc3Z4eHd1cnBvcHJ0dXV1dHJxcHBxcnN0dHRzcnFwcHFyc3R0c3NycXBxcXJzc3NzcnJxcXFxcnJycnJycXFxcXFycnJycnJxcXFxcXJycnJycXFxcQ==";
let _audio = null;

/**
 * Request browser notification permission.
 * Call this on user action (button click).
 */
export async function requestPermission() {
  if (typeof Notification === "undefined") return "denied";
  if (Notification.permission === "granted") {
    _permission = "granted";
    return "granted";
  }
  if (Notification.permission === "denied") return "denied";
  const result = await Notification.requestPermission();
  _permission = result;
  return result;
}

/**
 * Check current permission status.
 */
export function getPermission() {
  if (typeof Notification === "undefined") return "denied";
  return Notification.permission;
}

/**
 * Send a desktop notification.
 */
export function sendDesktopNotification(title, body, options = {}) {
  if (_permission !== "granted") return null;
  if (typeof Notification === "undefined") return null;

  try {
    const notif = new Notification(title, {
      body,
      icon: options.icon || undefined,
      tag: options.tag || undefined,
      requireInteraction: false,
      silent: true, // we handle sound ourselves
    });

    notif.onclick = () => {
      window.focus();
      if (options.onClick) options.onClick();
      notif.close();
    };

    // Auto-close after 6 seconds
    setTimeout(() => notif.close(), 6000);

    return notif;
  } catch {
    return null;
  }
}

/**
 * Play notification sound.
 */
export function playSound() {
  if (!_soundEnabled) return;
  try {
    if (!_audio) {
      _audio = new Audio(NOTIF_SOUND_URL);
      _audio.volume = 0.3;
    }
    _audio.currentTime = 0;
    _audio.play().catch(() => {});
  } catch {
    // ignore
  }
}

export function setSoundEnabled(enabled) { _soundEnabled = enabled; }
export function isSoundEnabled() { return _soundEnabled; }

/**
 * Update browser tab title with unread count.
 */
let _originalTitle = document.title;
let _flashInterval = null;

export function updateTabBadge(count) {
  if (_flashInterval) {
    clearInterval(_flashInterval);
    _flashInterval = null;
  }

  if (count <= 0) {
    document.title = _originalTitle;
    return;
  }

  const badgeTitle = `(${count}) ${_originalTitle}`;
  document.title = badgeTitle;

  // Flash the title for attention
  let show = true;
  _flashInterval = setInterval(() => {
    document.title = show ? badgeTitle : _originalTitle;
    show = !show;
  }, 1500);

  // Stop flashing after 10 seconds
  setTimeout(() => {
    if (_flashInterval) {
      clearInterval(_flashInterval);
      _flashInterval = null;
      document.title = badgeTitle;
    }
  }, 10000);
}

/**
 * Full notification dispatch — call this when a new event happens.
 * Handles desktop push + sound + tab badge all at once.
 */
export function notify(title, body, unreadCount, options = {}) {
  sendDesktopNotification(title, body, options);
  playSound();
  updateTabBadge(unreadCount);
}
