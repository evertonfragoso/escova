<script>
  import {
    USERNAME_MIN, USERNAME_MAX, USERNAME_PATTERN, PASSWORD_MIN, PASSWORD_MAX
  } from '../../../shared/constants.js'
  import { account, register, login, logout, fetchHistory } from '../lib/connection.js'
  import HistoryDialog from './HistoryDialog.svelte'
  import TextField from './TextField.svelte'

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
  <div class="flex flex-col gap-3">
    <div class="flex items-center gap-3">
      <span class="grid size-10 place-items-center rounded-full bg-emerald-700 font-bold text-white uppercase" aria-hidden="true">
        {$account.username[0]}
      </span>
      <p>Jogando como <span class="font-semibold">{$account.username}</span></p>
    </div>
    <button type="button" class="btn w-full" onclick={showHistory}>Histórico</button>
    <button type="button" class="btn w-full" onclick={signOut}>Sair da conta</button>
  </div>
{:else}
  <form class="flex flex-col gap-3" onsubmit={e => { e.preventDefault(); submit(login) }}>
    <TextField id="username" label="Usuário" type="text" autocomplete="username" maxlength={USERNAME_MAX} bind:value={username} />
    <TextField id="password" label="Senha" type="password" autocomplete="current-password" maxlength={PASSWORD_MAX} bind:value={password} />
    <button type="submit" class="btn w-full" disabled={!name || !password}>Fazer login</button>
    <button type="button" class="btn btn-primary w-full" disabled={!canRegister} onclick={() => submit(register)}>Criar conta</button>
    <p class="muted">
      Usuário: {USERNAME_MIN} a {USERNAME_MAX} letras, números, _ ou -. Senha: no mínimo {PASSWORD_MIN} caracteres.
      Sem conta você joga como convidado, sem histórico.
    </p>
  </form>
{/if}

<p class="error" role="alert">{error}</p>

{#if history}
  <HistoryDialog {history} onclose={() => (history = null)} />
{/if}
