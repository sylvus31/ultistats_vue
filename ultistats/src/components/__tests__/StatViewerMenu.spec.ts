import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { describe, expect, it } from 'vitest'
import StatViewerMenu from '../StatViewerMenu.vue'
import { useStateStore } from '@/stores/StateStore'

describe('StatViewerMenu', () => {
  it('selects All by default and follows the selected stats scope', async () => {
    setActivePinia(createPinia())
    const stateStore = useStateStore()
    const wrapper = mount(StatViewerMenu)

    expect((wrapper.get('select').element as HTMLSelectElement).value).toBe('2')

    await wrapper.get('select').setValue('0')
    expect(stateStore.statsScope).toBe(0)

    wrapper.unmount()
  })
})
