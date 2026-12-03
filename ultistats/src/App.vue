<script setup lang="ts">
import '@shoelace-style/shoelace/dist/components/split-panel/split-panel.js'
import '@shoelace-style/shoelace/dist/components/button/button.js'
// Import the Shoelace dark theme
import '@shoelace-style/shoelace/dist/themes/dark.css'

import '@shoelace-style/shoelace/dist/components/details/details.js'
import VideoPlayer, { type VideoPlayerInstance } from './components/VideoPlayer.vue'
import { computed, ref, provide, onBeforeUnmount, onMounted } from 'vue'
import PlayerSelector from './components/PlayerSelector.vue'
import WindowHolder from './components/WindowHolder.vue'
import YoutubeVideoSelector from './components/YoutubeVideoSelector.vue'
import PassesSelector from './components/PassesSelector.vue'
import PassesModifiersMenu from './components/PassesModifiersMenu.vue'
import { useJournalStore } from './stores/journal'
import JournalViewer from './components/JournalViewer.vue'
import ActionsSelector from './components/ActionsSelector.vue'
import EventsSelector from './components/EventsSelector.vue'
import FileSaver from './components/FileSaver.vue'
import SetLine from './components/SetLine.vue'
import TeamSelector from './components/TeamSelector.vue'
import StatsViewer from './components/StatsViewer.vue'
import StatViewerMenu from './components/StatViewerMenu.vue'
import FreeComment from './components/FreeComment.vue'
import PlayerSearch from './components/PlayerSearch.vue'
import { useTeamStore } from './stores/Team'
import { getStatSearchTitle, type StatSearchRequest } from './stats/statEvents'
const videoPlayerRef = ref<VideoPlayerInstance | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null) // Ref for the hidden file input
const journalViewerRef = ref<InstanceType<typeof JournalViewer> | null>(null)
const statsViewerRef = ref<InstanceType<typeof StatsViewer> | null>(null)
const onlyLinePlayers = ref(false)
const selectedSearchRequest = ref<StatSearchRequest | null>(null)
const journalStore = useJournalStore()
const teamStore = useTeamStore()
const searchWindowTitle = computed(() => {
  const request = selectedSearchRequest.value
  if (!request) return 'Search results'

  const subjectName = teamStore.getPlayerByID(request.subjectId)?.name ?? request.subjectId
  return getStatSearchTitle(request, subjectName) ?? 'Search results'
})

const warnBeforeUnload = (event: BeforeUnloadEvent) => {
  if (!journalStore.hasUnsavedChanges) return

  event.preventDefault()
  event.returnValue = ''
}

onMounted(() => window.addEventListener('beforeunload', warnBeforeUnload))
onBeforeUnmount(() => window.removeEventListener('beforeunload', warnBeforeUnload))

// Method to trigger the hidden file input
const openFileDialog = () => {
  fileInputRef.value?.click()
}

// Method to handle the file selection
const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]

  if (file && videoPlayerRef.value) {
    journalStore.setVideoPlayerRef(videoPlayerRef)
    journalViewerRef.value?.setVideoPlayerRef(videoPlayerRef)
    statsViewerRef.value?.setVideoPlayerRef(videoPlayerRef)

    // Create an object URL for the selected file
    const source = {
      src: URL.createObjectURL(file),
      type: file.type, // Get the MIME type from the file
    }
    console.log('File selected:', file.name, 'Type:', file.type)

    // Call the loadVideo method on the VideoPlayer component instance
    videoPlayerRef.value.loadVideo(source)

    // Optional: Revoke the object URL when it's no longer needed.
    // Video.js might handle this, but explicit cleanup can be safer.
    // You might revoke it in onBeforeUnmount or when loading a *new* video.
    // For simplicity, we'll omit explicit revocation here, but keep it in mind.
    // URL.revokeObjectURL(source.src);

    // Reset the input value so the change event fires even if the same file is selected again
    target.value = ''
  } else if (!file) {
    console.log('No file selected.')
  } else {
    console.error('Video player ref not available.')
  }
}
const handleLoadYoutubeVideo = (source: { src: string; type: string }) => {
  console.log('App.vue received load-video event:', source)
  if (videoPlayerRef.value) {
    videoPlayerRef.value.loadVideo(source)
    journalStore.setVideoPlayerRef(videoPlayerRef)
    journalViewerRef.value?.setVideoPlayerRef(videoPlayerRef)
    statsViewerRef.value?.setVideoPlayerRef(videoPlayerRef)
  } else {
    console.error('Video player ref not available when trying to load YouTube video.')
  }
}

provide('videoPlayerRef', videoPlayerRef)
</script>

<template class="sl-theme-dark">
  <div class="input-container">
    <!-- Hidden file input -->
    <input
      type="file"
      ref="fileInputRef"
      @change="handleFileChange"
      accept="video/*"
      style="display: none"
    />

    <sl-button @click="openFileDialog">Load Video</sl-button>

    <YoutubeVideoSelector @load-video="handleLoadYoutubeVideo" />
    <FileSaver />
  </div>
  <!-- eslint-disable vue/no-deprecated-slot-attribute -->
  <!-- prettier-ignore -->
  <sl-split-panel>
    <div slot="start" >
      <VideoPlayer ref="videoPlayerRef" />
      <JournalViewer ref="journalViewerRef"/>
      <WindowHolder title="Stats players" allowFullscreen>
        <template v-slot:menu><StatViewerMenu/></template>
        <template v-slot:main><StatsViewer ref="statsViewerRef" @select-search="selectedSearchRequest = $event"/></template>
      </WindowHolder>
    </div>
    <div slot="end">
      <WindowHolder :title="searchWindowTitle" allowVerticalExpand>
        <template v-slot:main>
          <PlayerSearch
            :video-player="videoPlayerRef"
            v-model:search-request="selectedSearchRequest"
          />
        </template>
      </WindowHolder>
      <WindowHolder title="Players" allowEdit editorComponent='./PlayerEditor.vue'>
        <template #before-edit>
          <button
            class="icon-button"
            type="button"
            :title="onlyLinePlayers ? 'Show all players' : 'Show only players in line'"
            :aria-label="onlyLinePlayers ? 'Show all players' : 'Show only players in line'"
            :aria-pressed="onlyLinePlayers"
            @click="onlyLinePlayers = !onlyLinePlayers"
          >
            <span
              class="mdi"
              :class="onlyLinePlayers ? 'mdi-account' : 'mdi-account-multiple'"
              aria-hidden="true"
              ></span>
            </button>
          </template>
          <template v-slot:menu>
            <div class="players-menu">
              <TeamSelector />
              <SetLine />
            </div>
          </template>
        <template v-slot:main><PlayerSelector :only-line-players="onlyLinePlayers" /></template>
      </WindowHolder>
      <WindowHolder title="Passes" allowEdit editorComponent='./PassEditor.vue'>
        <template v-slot:menu><PassesModifiersMenu/></template>
        <template v-slot:main><PassesSelector /></template>
      </WindowHolder>
      <WindowHolder title="Actions" allowEdit editorComponent="./ActionsEditor.vue">
        <template v-slot:menu><ActionsSelector core-only /></template>
        <template v-slot:main><ActionsSelector /></template>
      </WindowHolder>
      <WindowHolder title="Events" allowEdit editorComponent="./EventsEditor.vue">
        <template v-slot:main><EventsSelector/></template>
      </WindowHolder>
      <WindowHolder title="Free comment">
        <template v-slot:main><FreeComment/></template>
      </WindowHolder>
    </div>
  </sl-split-panel>
</template>

<style>
/* Apply Shoelace dark theme and global dark styles */
body {
  background-color: #1a1a1a; /* Dark background */
  color: #e0e0e0; /* Light text */
  margin: 0; /* Remove default body margin */
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; /* Modern font stack */
}

/* Ensure Shoelace components use the dark theme */
:root,
.sl-theme-dark {
  color-scheme: dark;
  /* You can override Shoelace variables here if needed */
  /* --sl-color-primary-600: #00bcd4; */ /* Example: Teal accent */
}

/* Style the split panel handle */
sl-split-panel::part(divider) {
  background-color: #333;
}

sl-split-panel::part(divider):hover {
  background-color: #2a4a52;
}

sl-button.active::part(base) {
  border: 2px solid #00bcd4; /* Techy teal accent for active */
  /*background-color: #2a4a52; /* Darker teal background for active */
  color: #fff; /* White text for active */
}

sl-button::part(base) {
  margin: 5px;
  padding: 5px 10px;
  min-width: 100px;
  background-color: #333; /* Dark background */
  color: #e0e0e0; /* Light text */
  text-align: center;
  border-radius: 5px;
  border: 2px solid #444; /* Darker border */
  cursor: pointer;
}
sl-button:hover:not(.active)::part(base) {
  background-color: #444; /* Slightly lighter on hover */
}

/* Add some padding around the app */
#app {
  /* Assuming your root element has id="app" in index.html or main.ts */
  padding: 1rem;
}
.input-container {
  display: flex;
  align-items: center; /* Vertically align items */
  gap: 20px; /* Add more space between button and input */
  margin-bottom: 10px; /* Add some space below the container */
}
.players-menu {
  display: flex;
  align-items: center;
  gap: 5px;
}

/* Apply specific padding to align start panel content with button above */
sl-split-panel > div[slot='start'] {
  padding: 10px 10px 10px 5px; /* Match button left margin (5px) */
}
sl-split-panel > div[slot='end'] {
  padding: 10px;
}
</style>
