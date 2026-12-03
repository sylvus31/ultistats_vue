import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useStateStore = defineStore('state', () => {
  const pointIndex = ref(0)
  const statsScope = ref(2)

  return {
    pointIndex,
    statsScope,
  }
})
