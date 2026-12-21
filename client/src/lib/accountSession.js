// Remembers this browser's sign-in so a reload keeps the account
const KEY = 'escova.account'

export const accountSession = {
  get () {
    try { return sessionStorage.getItem(KEY) } catch { return null }
  },
  save (token) {
    try { sessionStorage.setItem(KEY, token) } catch { /* private mode: signed in until reload */ }
  },
  clear () {
    try { sessionStorage.removeItem(KEY) } catch { /* nothing to clear */ }
  }
}
