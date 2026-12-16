<script>
  import {
    USERNAME_MIN, USERNAME_MAX, USERNAME_PATTERN, PASSWORD_MIN, PASSWORD_MAX
  } from '../../../shared/constants.js'
  import { account, register, login, logout, fetchHistory } from '../lib/connection.js'
  import HistoryDialog from './HistoryDialog.svelte'

  let username = $state('')
  let password = $state('')
  let error = $state('')
  let history = $state(null)

  const name = $derived(username.trim())
  const canRegister = $derived(
    name.length >= USERNAME_MIN && name.length <= USERNAME_MAX && USERNAME_PATTERN.test(name) &&
    password.length >= PASSWORD_MIN && password.length <= PASSWORD_MAX
  )

  async function submit (action) {
    const res = await action(name, password)
    error = res.ok ? '' : res.error
    if (res.ok) password = ''
  }

  async function signOut () {
    const res = await logout()
    error = res.ok ? '' : res.error
  }

  async function showHistory () {
    const res = await fetchHistory()
    if (res.ok) history = res
    else error = res.error
  }
</script>

{#if $account}
  <section class="panel flex flex-wrap items-center gap-3" aria-label="Conta">
    <p>Jogando como <strong>{$account.username}</strong></p>
    <button type="button" class="btn" onclick={showHistory}>Histórico</button>
    <button type="button" class="btn" onclick={signOut}>Sair da conta</button>
    <p class="error basis-full" role="alert">{error}</p>
  </section>
{:else}
  <details class="panel">
    <summary class="cursor-pointer font-semibold">Conta</summary>
    <form class="mt-3 flex flex-wrap items-end gap-3" onsubmit={e => { e.preventDefault(); submit(login) }}>
      <label class="flex flex-col gap-1 text-sm font-medium">
        Usuário
        <input
          type="text" autocomplete="username" maxlength={USERNAME_MAX}
          class="rounded-xl border border-stone-300 px-3 py-2 text-base focus:border-emerald-600 focus:outline-none"
          bind:value={username}
        />
      </label>
      <label class="flex flex-col gap-1 text-sm font-medium">
        Senha
        <input
          type="password" autocomplete="current-password" maxlength={PASSWORD_MAX}
          class="rounded-xl border border-stone-300 px-3 py-2 text-base focus:border-emerald-600 focus:outline-none"
          bind:value={password}
        />
      </label>
      <button type="submit" class="btn" disabled={!name || !password}>Fazer login</button>
      <button type="button" class="btn btn-primary" disabled={!canRegister} onclick={() => submit(register)}>Criar conta</button>
    </form>
    <p class="muted mt-2">
      Usuário: {USERNAME_MIN} a {USERNAME_MAX} letras, números, _ ou -. Senha: no mínimo {PASSWORD_MIN} caracteres.
      Sem conta você joga como convidado, sem histórico.
    </p>
    <p class="error" role="alert">{error}</p>
  </details>
{/if}

{#if history}
  <HistoryDialog {history} onclose={() => (history = null)} />
{/if}
