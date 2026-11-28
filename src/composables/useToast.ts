import { ref } from 'vue'

export interface ToastState {
  show: boolean
  message: string
}

const toast = ref<ToastState>({ show: false, message: '' })
let timer: ReturnType<typeof setTimeout> | undefined

export function useToast() {
  function showToast(message: string, duration = 1600) {
    toast.value = { show: true, message }
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      toast.value = { show: false, message: '' }
    }, duration)
  }
  return { toast, showToast }
}
