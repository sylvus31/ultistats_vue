<script setup lang="ts">
import { computed } from 'vue'
import type { JournalEntry } from '@/stores/journal'
import { useJournalStore } from '@/stores/journal'
import { useActionsStore } from '@/stores/ActionsStore'
import { useEventsStore } from '@/stores/EventsStore'
import { usePassesStore } from '@/stores/passesStore'
import { useTeamStore } from '@/stores/Team'
import { useStateStore } from '@/stores/StateStore'
import { getPointsForStats } from '@/stores/pointsStore'
import type { VideoPlayerInstance } from '@/components/VideoPlayer.vue'
import { JournalEntryType as jet } from '@/types/journaltypes'
import { ACTION_IDS } from '@/types/catalogIds'
import { isActionRecord } from '@/types/scoreAction'
import {
  buildStatEvents,
  searchStatEvents,
  type StatSearchRequest,
} from '@/stats/statEvents'

const props = defineProps<{
  videoPlayer: Pick<VideoPlayerInstance, 'goTo' | 'play'> | null
}>()
const searchRequest = defineModel<StatSearchRequest | null>('searchRequest', { default: null })
const searchKind = computed(() => {
  const kindCriterion = searchRequest.value?.criteria.find(
    (criterion) => criterion.field === 'kind',
  )
  return kindCriterion?.field === 'kind' ? kindCriterion.value : undefined
})
const isPrecedingEntrySearch = computed(
  () => searchKind.value === 'score' || searchKind.value === 'drop' || searchKind.value === 'pick-up',
)

const journalStore = useJournalStore()
const stateStore = useStateStore()
const teamStore = useTeamStore()
const actionsStore = useActionsStore()
const eventsStore = useEventsStore()
const passesStore = usePassesStore()

const selectedPoints = computed(() =>
  getPointsForStats(
    journalStore.recordsAsPoints,
    stateStore.statsScope,
    stateStore.pointIndex,
  ),
)
const selectedRecords = computed(() => selectedPoints.value.flatMap((point) => point.records))
function getContextRecord(records: JournalEntry[], recordIndex: number): JournalEntry | undefined {
  const record = records[recordIndex]
  return record && isActionRecord(record, ACTION_IDS.PICK_UP_DISC)
    ? records[recordIndex - 1]
    : record
}

const statEvents = computed(() =>
  selectedPoints.value.flatMap((point) =>
    buildStatEvents(point.records, (playerId) => {
      const player = teamStore.getPlayerByID(playerId)
      return player ? teamStore.getPlayerTeam(player) : -1
    }),
  ),
)
const occurrences = computed(() => {
  if (!searchRequest.value) return []
  const records = selectedRecords.value
  return searchStatEvents(statEvents.value, searchRequest.value.criteria).flatMap((event) => {
    const index = records.findIndex((record) => record.id === event.record.id)
    if (index < 0) return []
    const previous = getContextRecord(records, index - 1)
    let next = getContextRecord(records, index + 1)
    if (next?.id === event.record.id) next = undefined

    return [
      {
        record: event.record,
        previous,
        next,
        preceding:
          event.kind === 'score' || event.kind === 'drop'
            ? records.slice(Math.max(0, index - 3), index)
            : event.kind === 'pick-up'
              ? records.slice(Math.max(0, index - 1), index)
              : [],
      },
    ]
  })
})


function getRecordName(record: JournalEntry | undefined): string {
  if (!record) return '—'

  switch (record.type) {
    case jet.PLAYER:
      return teamStore.getPlayerByID(record.name)?.name ?? '?'
    case jet.POSITIVE_ACTION:
    case jet.NEGATIVE_ACTION:
      return actionsStore.getActionByID(record.name)?.name ?? '?'
    case jet.PASS:
      return passesStore.getPassByID(record.name)?.name ?? '?'
    case jet.EVENT:
      return eventsStore.getEventByID(record.name)?.name ?? '?'
    case jet.COMMENT:
      return record.name
    case jet.LINE:
      return 'Ligne'
    default:
      return '?'
  }
}

function goToOccurrence(timestamp: number) {
  props.videoPlayer?.goTo(timestamp - 3)
  props.videoPlayer?.play()
}
</script>

<template>
  <div class="player-search">
    <section class="results" aria-labelledby="player-search-results-title">
      <ol v-if="occurrences.length">
        <li v-for="occurrence in occurrences" :key="occurrence.record.id">
          <button
            type="button"
            class="result-entry"
            :class="{
              'result-entry--preceding': isPrecedingEntrySearch,
              'result-entry--single-preceding': searchKind === 'pick-up',
            }"
            :aria-label="`Go to ${getRecordName(occurrence.record)} at ${occurrence.record.ts} seconds`"
            @click="goToOccurrence(occurrence.record.ts)"
          >
            <template v-if="isPrecedingEntrySearch">
              <span v-for="record in occurrence.preceding" :key="record.id">
                {{ getRecordName(record) }}
              </span>
            </template>
            <template v-else>
              <span>{{ getRecordName(occurrence.previous) }}</span>
              <strong>{{ getRecordName(occurrence.record) }}</strong>
              <span>{{ getRecordName(occurrence.next) }}</span>
            </template>
          </button>
        </li>
      </ol>
      <p v-else-if="searchRequest">No occurrences found.</p>
      <p v-else>Click a stat or player name in the statistics panel.</p>
    </section>
  </div>
</template>

<style scoped>
.player-search {
  margin: 5px;
}

.player-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35em;
}

.player-name {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.results {
  margin-top: 1em;
}

.results h3 {
  margin: 0 0 0.5em;
}

.results ol {
  display: flex;
  flex-direction: column;
  gap: 0.35em;
  max-height: 16em;
  overflow-y: auto;
  margin: 0;
  padding: 0;
  list-style: none;
}

:global(.window-container-vertically-expanded .player-search) {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
}

:global(.window-content-vertically-expanded .results) {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
}

:global(.window-content-vertically-expanded .results ol) {
  flex: 1 1 auto;
  max-height: none;
  min-height: 0;
}

.result-entry {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  gap: 0.75em;
  width: 100%;
  padding: 0.5em;
  border: 1px solid var(--color-border);
  border-radius: var(--border-radius-sm);
  background: var(--color-card-bg);
  color: var(--color-text-primary);
  cursor: pointer;
  text-align: left;
}

.result-entry--preceding {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.result-entry--single-preceding {
  grid-template-columns: minmax(0, 1fr);
}

.result-entry span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.result-entry span:last-child {
  text-align: right;
}

.result-entry:hover {
  border-color: var(--color-accent);
}
</style>
