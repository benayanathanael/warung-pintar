import { getCurrentScope, onScopeDispose, shallowRef } from 'vue'
import { liveQuery } from 'dexie'

/** Ref yang ikut berubah setiap data di HP berubah. */
export function useLive(query, initial) {
  const value = shallowRef(initial)
  const subscription = liveQuery(query).subscribe({
    next: (v) => (value.value = v),
    error: (e) => console.error('Gagal membaca data', e),
  })
  if (getCurrentScope()) onScopeDispose(() => subscription.unsubscribe())
  return value
}
