const KEY = 'tp-remembered-form';

export function readRemembered(storage) {
  try {
    const value = JSON.parse(storage.getItem(KEY) || 'null');
    if (!value || !String(value.firstName || '').trim() || !String(value.lastName || '').trim()) return null;
    return {
      firstName: String(value.firstName).slice(0, 40),
      lastName: String(value.lastName).slice(0, 40),
      phone: String(value.phone || '').slice(0, 24),
      email: String(value.email || '').slice(0, 254),
      role: value.role === 'teacher' ? 'teacher' : 'student'
    };
  } catch { return null; }
}

export function rememberForm(storage, value) {
  try { storage.setItem(KEY, JSON.stringify(value)); } catch { /* Browser storage may be unavailable. */ }
}
