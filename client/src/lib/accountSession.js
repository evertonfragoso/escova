// Remembers this browser's sign-in so a reload keeps the account
const KEY = 'escova.account'

export const accountSession = {
  get () {
    try { return localStorage.getItem(KEY) } catch { return null }
  },
  save (token) {
    try { localStorage.setItem(KEY, token) } catch { /* private mode: signed in until reload */ }
  },
  clear () {
    try { localStorage.removeItem(KEY) } catch { /* nothing to clear */ }
  }
}
