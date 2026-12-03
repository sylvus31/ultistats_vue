<template>
  <DataTable
    :value="rows"
    :reorderableColumns="true"
    scrollable
    class="stat_viewer"
    tableStyle="min-width: 100rem"
  >
    <Column
      field="player"
      header="Player"
      :sortable="true"
      :frozen="true"
      :pt="{ columnTitle: { title: 'The player or team summarized in this row.' } }"
      style="background-color: #1a1a1a; font-weight: bold"
    >
      <template #body="slotProps">
        <button
          type="button"
          class="player-name"
          :aria-label="`Show search results for ${slotProps.data.player}`"
          :style="{ textDecorationColor: getStatsTeamColor(slotProps.data.id) }"
          @click="searchForRow('player-occurrence', slotProps.data.id)"
        >
          {{ slotProps.data.player }}
        </button>
      </template>
    </Column>
    <Column
      field="passes_total"
      header="P total"
      :sortable="true"
      :pt="{ columnTitle: { title: 'Total number of pass attempts by this player or team.' } }"
    >
      <template #body="slotProps">
        <button
          type="button"
          class="stat-search-button"
          :aria-label="`Search passes attempted by ${slotProps.data.player}`"
          @click="searchForRow('pass-attempt', slotProps.data.id)"
        >
          {{ slotProps.data.passes_total }}
        </button>
      </template>
    </Column>
    <Column
      field="passes_success"
      header="P success"
      :sortable="true"
      :pt="{ columnTitle: { title: 'Number of pass attempts completed to a teammate.' } }"
    >
      <template #body="slotProps">
        <button
          type="button"
          class="stat-search-button"
          :aria-label="`Search successful passes for ${slotProps.data.player}`"
          @click="
            searchForRow('pass-attempt', slotProps.data.id, [
              { field: 'outcome', operator: 'equals', value: 'completed' },
            ])
          "
        >
          {{ slotProps.data.passes_success }}
        </button>
      </template>
    </Column>
    <Column
      header="P success rate"
      :pt="{
        columnTitle: {
          title: 'Completed passes divided by total pass attempts.',
        },
      }"
    >
      <template #body="slotProps">
        {{ formatSuccessRate(slotProps.data.passes_success, slotProps.data.passes_total) }}
      </template>
    </Column>
    <Column
      field="passes_fail"
      header="P fail"
      :sortable="true"
      :pt="{ columnTitle: { title: 'Number of pass attempts that ended in a turnover.' } }"
    >
      <template #body="slotProps">
        <button
          type="button"
          class="stat-search-button"
          :aria-label="`Search failed passes for ${slotProps.data.player}`"
          @click="
            searchForRow('pass-attempt', slotProps.data.id, [
              { field: 'outcome', operator: 'equals', value: 'failed' },
            ])
          "
        >
          {{ slotProps.data.passes_fail }}
        </button>
      </template>
    </Column>
    <Column
      field="long_success"
      header="L success"
      :sortable="true"
      :pt="{ columnTitle: { title: 'Number of completed long-pass attempts.' } }"
    >
      <template #body="slotProps">
        <button
          type="button"
          class="stat-search-button"
          :aria-label="`Search successful long passes for ${slotProps.data.player}`"
          @click="
            searchForRow('pass-attempt', slotProps.data.id, [
              { field: 'isLong', operator: 'equals', value: true },
              { field: 'outcome', operator: 'equals', value: 'completed' },
            ])
          "
        >
          {{ slotProps.data.long_success }}
        </button>
      </template>
    </Column>
    <Column
      header="L success rate"
      :pt="{
        columnTitle: {
          title: 'Completed long passes divided by all long-pass attempts.',
        },
      }"
    >
      <template #body="slotProps">
        {{ formatSuccessRate(slotProps.data.long_success, slotProps.data.long_total) }}
      </template>
    </Column>
    <Column
      field="long_fail"
      header="L fail"
      :sortable="true"
      :pt="{ columnTitle: { title: 'Number of long-pass attempts that ended in a turnover.' } }"
    >
      <template #body="slotProps">
        <button
          type="button"
          class="stat-search-button"
          :aria-label="`Search failed long passes for ${slotProps.data.player}`"
          @click="
            searchForRow('pass-attempt', slotProps.data.id, [
              { field: 'isLong', operator: 'equals', value: true },
              { field: 'outcome', operator: 'equals', value: 'failed' },
            ])
          "
        >
          {{ slotProps.data.long_fail }}
        </button>
      </template>
    </Column>
    <Column
      field="passes_D"
      header="P D"
      :sortable="true"
      :pt="{ columnTitle: { title: 'Completed passes that directly led to a score.' } }"
    >
      <template #body="slotProps">
        <button
          type="button"
          class="stat-search-button"
          :aria-label="`Search score-leading passes by ${slotProps.data.player}`"
          @click="
            searchForRow('score-assist', slotProps.data.id, [
              { field: 'level', operator: 'equals', value: 0 },
            ])
          "
        >
          {{ slotProps.data.passes_D[0] }}
        </button>
      </template>
    </Column>
    <Column
      field="passes_D"
      header="P D -1"
      :sortable="true"
      :pt="{ columnTitle: { title: 'Completed passes one pass before the direct scoring pass.' } }"
    >
      <template #body="slotProps">
        <button
          type="button"
          class="stat-search-button"
          :aria-label="`Search one-pass-earlier score-leading passes by ${slotProps.data.player}`"
          @click="
            searchForRow('score-assist', slotProps.data.id, [
              { field: 'level', operator: 'equals', value: 1 },
            ])
          "
        >
          {{ slotProps.data.passes_D[1] }}
        </button>
      </template>
    </Column>
    <Column
      field="passes_D"
      header="P D -2"
      :sortable="true"
      :pt="{ columnTitle: { title: 'Completed passes two passes before the direct scoring pass.' } }"
    >
      <template #body="slotProps">
        <button
          type="button"
          class="stat-search-button"
          :aria-label="`Search two-passes-earlier score-leading passes by ${slotProps.data.player}`"
          @click="
            searchForRow('score-assist', slotProps.data.id, [
              { field: 'level', operator: 'equals', value: 2 },
            ])
          "
        >
          {{ slotProps.data.passes_D[2] }}
        </button>
      </template>
    </Column>
    <Column
      field="points"
      header="Points"
      :sortable="true"
      :pt="{ columnTitle: { title: 'Number of points scored by this player or team.' } }"
    >
      <template #body="slotProps">
        <button
          type="button"
          class="stat-search-button"
          :aria-label="`Search points scored by ${slotProps.data.player}`"
          @click="searchForRow('score', slotProps.data.id)"
        >
          {{ slotProps.data.points }}
        </button>
      </template>
    </Column>
    <Column
      field="defenses"
      header="Defenses (I / B)"
      :sortable="true"
      :pt="{
        columnTitle: {
          title: 'Total defensive actions (Interceptions / Blocks), followed by interception and block counts.',
        },
      }"
    >
      <template #body="slotProps">
        <button
          type="button"
          class="stat-search-button"
          :aria-label="`Search total defenses by ${slotProps.data.player}`"
          @click="searchForRow('defense', slotProps.data.id)"
        >
          {{ slotProps.data.defenses }}
        </button><span> (</span>
        <button
          type="button"
          class="stat-search-button"
          :aria-label="`Search interceptions by ${slotProps.data.player}`"
          @click="searchForRow('intercept', slotProps.data.id)"
        >
          {{ slotProps.data.interceptions }}
        </button><span> / </span>
        <button
          type="button"
          class="stat-search-button"
          :aria-label="`Search blocks by ${slotProps.data.player}`"
          @click="searchForRow('block', slotProps.data.id)"
        >
          {{ slotProps.data.blocks }}
        </button><span>)</span>
      </template>
    </Column>
    <Column
      field="drops"
      header="Drops"
      :sortable="true"
      :pt="{ columnTitle: { title: 'Number of times this player or team dropped the disc.' } }"
    >
      <template #body="slotProps">
        <button
          type="button"
          class="stat-search-button"
          :aria-label="`Search drops by ${slotProps.data.player}`"
          @click="searchForRow('drop', slotProps.data.id)"
        >
          {{ slotProps.data.drops }}
        </button>
      </template>
    </Column>
    <Column
      field="played_points"
      header="Played Points"
      :sortable="true"
      :pt="{ columnTitle: { title: 'Points played by this player (based on the line).' } }"
    ></Column>
    <Column
      field="played_time"
      header="Played Time"
      :sortable="true"
      :pt="{
        columnTitle: {
          title: 'Total duration of points played by this player (from pull to score).',
        },
      }"
    >
      <template #body="slotProps">
        <PlayedTimeCell :value="slotProps.data.played_time" />
      </template>
    </Column>
    <Column
      field="time_in_hand_average"
      header="Time in Hand"
      :sortable="true"
      :pt="{ columnTitle: { title: 'Average time holding the disc before a pass attempt.' } }"
    >
      <template #body="slotProps">
        <PlayedTimeCell
          v-if="slotProps.data.time_in_hand_average !== null"
          :value="slotProps.data.time_in_hand_average"
        />
        <span v-else>--</span>
      </template>
    </Column>
    <Column
      field="targets"
      header="Targets"
      :pt="{
        columnTitle: {
          title: 'Recipients of this player or team’s completed passes, with counts.',
        },
      }"
    >
      <template #body="slotProps">
        <TargetsCell
          :value="
            new Map<string, number>(
              Array.from(slotProps.data.targets, ([key, value]) => [
                teamStore.getPlayerByID(key)!.name,
                value,
              ]),
            )
          "
          :player-colors="getPlayerColors(slotProps.data.targets)"
        />
      </template>
    </Column>
    <Column
      field="providers"
      header="Providers"
      :pt="{
        columnTitle: {
          title: 'Players who completed passes to this player or team, with counts.',
        },
      }"
    >
      <template #body="slotProps">
        <TargetsCell
          :value="
            new Map<string, number>(
              Array.from(slotProps.data.providers, ([key, value]) => [
                teamStore.getPlayerByID(key)!.name,
                value,
              ]),
            )
          "
          :player-colors="getPlayerColors(slotProps.data.providers)"
        />
      </template>
    </Column>
    <Column
      field="passesType"
      header="Passes Type"
      :pt="{ columnTitle: { title: 'Pass types completed by this player or team, with counts.' } }"
    >
      <template #body="slotProps">
        <TargetsCell :value="slotProps.data.passesType" />
      </template>
    </Column>
    <Column
      field="pulls"
      header="Pulls"
      :sortable="true"
      :pt="{ columnTitle: { title: 'Number of pulls made by this player or team.' } }"
    >
      <template #body="slotProps">
        <button
          type="button"
          class="stat-search-button"
          :aria-label="`Search pulls by ${slotProps.data.player}`"
          @click="searchForRow('pull', slotProps.data.id)"
        >
          {{ slotProps.data.pulls }}
        </button>
      </template>
    </Column>
    <Column
      field="pickUps"
      header="Pick Ups"
      :sortable="true"
      :pt="{ columnTitle: { title: 'Number of times this player or team picked up the disc.' } }"
    >
      <template #body="slotProps">
        <button
          type="button"
          class="stat-search-button"
          :aria-label="`Search pick ups by ${slotProps.data.player}`"
          @click="searchForRow('pick-up', slotProps.data.id)"
        >
          {{ slotProps.data.pickUps }}
        </button>
      </template>
    </Column>
  </DataTable>
</template>

<style scoped>
.select-full-height {
  height: 90vh;
}

.stat_viewer :deep(td),
.stat_viewer :deep(th) {
  padding: 10px;
}

.player-name {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  cursor: pointer;
  font: inherit;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.stat-search-button {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  cursor: pointer;
  font: inherit;
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>

<script setup lang="ts">
import { DataTable, Column, Row } from 'primevue'
import { ref, watch, type Ref } from 'vue'
import { useTeamStore } from '@/stores/Team'
import { useJournalStore, type JournalEntry } from '@/stores/journal'
import { useStateStore } from '@/stores/StateStore'
import { usePassesStore } from '@/stores/passesStore'
import { getPointsForStats } from '@/stores/pointsStore'
import { JournalEntryType as jet } from '@/types/journaltypes'
import PlayedTimeCell from './stats/PlayedTimeCell.vue'
import TargetsCell from './stats/TargetsCell.vue'
import type { VideoPlayerInstance } from '@/components/VideoPlayer.vue'
import { isActionRecord, isScoreActionRecord } from '@/types/scoreAction'
import { ACTION_IDS } from '@/types/catalogIds'
import {
  buildStatEvents,
  createStatSearchRequest,
  type StatEvent,
  type StatEventCriterion,
  type StatSearchRequest,
} from '@/stats/statEvents'
const emit = defineEmits<{
  'select-search': [request: StatSearchRequest]
}>()
const videoPlayerRef = ref<VideoPlayerInstance | null>(null)
const setVideoPlayerRef = (ref: Ref<VideoPlayerInstance | null>) => {
  videoPlayerRef.value = ref.value
}
const teamStore = useTeamStore()
const journalStore = useJournalStore()
const stateStore = useStateStore()
const passesStore = usePassesStore()

const getSearchPlayerIds = (id: string) => {
  const team = teamStore.teams.find((candidate) => candidate.id === id)
  return [id, ...(team?.players.map((player) => player.id) ?? [])]
}

const searchForRow = (
  kind: StatEvent['kind'],
  id: string,
  additionalCriteria: readonly StatEventCriterion[] = [],
) => {
  emit(
    'select-search',
    createStatSearchRequest(kind, id, getSearchPlayerIds(id), additionalCriteria),
  )
}

const getStatsTeamColor = (id: string) => {
  const teamIndex = teamStore.teams.findIndex(
    (team) => team.id === id || team.players.some((player) => player.id === id),
  )
  return teamStore.teams[teamIndex]?.color
}

const getPlayerColors = (values: Map<string, number>) =>
  new Map(
    Array.from(values.keys(), (playerId) => {
      const player = teamStore.getPlayerByID(playerId)
      const teamIndex = player ? teamStore.getPlayerTeam(player) : -1
      return [player?.name ?? playerId, teamStore.teams[teamIndex]?.color] as const
    }),
  )

class StringNumberMap extends Map<string, number> {
  constructor(iterable: Iterable<[string, number]> = []) {
    super(iterable)
  }

  getOrDefault(key: string, bckpValue = 0): number {
    return super.get(key) ?? bckpValue
  }

  increment(key: string) {
    this.set(key, this.getOrDefault(key) + 1)
  }
}
interface Row {
  id: string
  player: string
  passes_total: number
  passes_success: number
  passes_fail: number
  passes_D: [number, number, number]
  points: number
  defenses: number
  interceptions: number
  blocks: number
  drops: number
  played_points: number
  played_time: number
  time_in_hand: number
  time_in_hand_count: number
  time_in_hand_average: number | null
  targets: StringNumberMap
  providers: StringNumberMap
  passesType: StringNumberMap
  long_success: number
  long_fail: number
  long_total: number
  pulls: number
  pickUps: number
  offensives_points: [number, number]
  defensives_points: [number, number]
}

const rows = ref<Row[]>([])
const formatSuccessRate = (successes: number, attempts: number) =>
  attempts === 0 ? '--' : `${((successes / attempts) * 100).toFixed(1)}%`

const initStats = (r: Row[]) => {
  r.splice(0, r.length)
  const teamNames = teamStore.teams.map((t) => t.id)
  teamNames.forEach((t) => {
    r.push(initRow(t))
  })

  teamStore.players.forEach((p) => {
    if (teamNames.includes(p.id)) return
    r.push(initRow(p.id))
  })
}
const initRow = (id: string) => {
  return {
    id: id,
    player: teamStore.getPlayerByID(id)?.name || id,
    passes_total: 0,
    passes_success: 0,
    passes_fail: 0,
    passes_D: [0, 0, 0] as [number, number, number],
    points: 0,
    defenses: 0,
    interceptions: 0,
    blocks: 0,
    drops: 0,
    played_points: 0,
    played_time: 0,
    time_in_hand: 0,
    time_in_hand_count: 0,
    time_in_hand_average: null,
    targets: new StringNumberMap(),
    providers: new StringNumberMap(),
    passesType: new StringNumberMap(),
    long_success: 0,
    long_fail: 0,
    long_total: 0,
    pulls: 0,
    pickUps: 0,
    offensives_points: [0, 0] as [number, number],
    defensives_points: [0, 0] as [number, number],
  }
}

const initMap = () => {
  initStats(rows.value)
  const emptyMap = new Map<string, Row>()
  const players = teamStore.players.map((p) => p.id)
  players.forEach((p) => {
    emptyMap.set(p, initRow(p))
  })

  return emptyMap
}

const getStatsForOnePoint = (records: JournalEntry[]) => {
  const baseValues = initMap()
  records.forEach((r, i) => {
    if (r.type === jet.PLAYER) {
      let catchTS = r.ts
      for (let j = i + 1; j < records.length; j++) {
        const nextRecord = records[j]
        if (nextRecord.type === jet.PLAYER) break
        if (nextRecord.name === ACTION_IDS.PICK_UP_DISC) {
          catchTS = nextRecord.ts
        }
        if (nextRecord.type === jet.PASS) {
          baseValues.get(r.name)!.time_in_hand += Math.max(0, nextRecord.ts - catchTS)
          baseValues.get(r.name)!.time_in_hand_count += 1
          break
        }
        if (
          isScoreActionRecord(nextRecord) ||
          isActionRecord(nextRecord, ACTION_IDS.PULL) ||
          isActionRecord(nextRecord, ACTION_IDS.BLOCK) ||
          isActionRecord(nextRecord, ACTION_IDS.DROP)
        ) {
          break
        }
      }
    } else if (isScoreActionRecord(r)) {
      // get scorer
      for (let j = i - 1; j >= 0; j--) {
        if (records[j].type === jet.PLAYER) {
          baseValues.get(records[j].name)!.points += 1
          break
        }
      }
      // get line
      for (let j = i - 1; j >= 0; j--) {
        const line = records[j]
        if (line.type === jet.LINE && 'players' in line) {
          let pullTime = line.ts // if no pull recorded
          for (let k = j + 1; k < records.length; k++) {
            if (isActionRecord(records[k], ACTION_IDS.PULL)) {
              pullTime = records[k].ts
              break
            }
          }
          const time = records[i].ts - pullTime
          line.players.forEach((p) => {
            baseValues.get(p)!.played_points += 1
            baseValues.get(p)!.played_time += time
          })
          break
        }
      }
    }
  })

  const statEvents = buildStatEvents(records, (playerId) => {
    const player = teamStore.getPlayerByID(playerId)
    return player ? teamStore.getPlayerTeam(player) : -1
  })
  statEvents.forEach((event) => {
    if (event.kind === 'defense') {
      const playerStats = baseValues.get(event.playerId)
      if (playerStats) playerStats.defenses += 1
      return
    }
    if (event.kind === 'block') {
      const playerStats = baseValues.get(event.playerId)
      if (playerStats) playerStats.blocks += 1
      return
    }
    if (event.kind === 'intercept') {
      const playerStats = baseValues.get(event.playerId)
      if (playerStats) playerStats.interceptions += 1
      return
    }
    if (event.kind === 'drop') {
      const playerStats = baseValues.get(event.playerId)
      if (playerStats) playerStats.drops += 1
      return
    }
    if (event.kind === 'pull') {
      const playerStats = baseValues.get(event.playerId)
      if (playerStats) playerStats.pulls += 1
      return
    }
    if (event.kind === 'pick-up') {
      const playerStats = baseValues.get(event.playerId)
      if (playerStats) playerStats.pickUps += 1
      return
    }
    if (event.kind === 'score-assist') {
      const playerStats = baseValues.get(event.playerId)
      if (playerStats) playerStats.passes_D[event.level] += 1
      return
    }
    if (event.kind !== 'pass-attempt') return

    const playerStats = baseValues.get(event.playerId)
    if (!playerStats) return

    playerStats.passes_total += 1
    playerStats.passesType.increment(
      passesStore.passes.find((pass) => pass.id === event.record.name)?.name ?? event.record.name,
    )
    if (event.outcome === 'completed') playerStats.passes_success += 1
    if (event.outcome === 'failed') playerStats.passes_fail += 1
    if (event.isLong) {
      playerStats.long_total += 1
      if (event.outcome === 'completed') playerStats.long_success += 1
      if (event.outcome === 'failed') playerStats.long_fail += 1
    }

    if (event.outcome === 'completed' && event.receiver) {
      playerStats.targets.increment(event.receiver.name)
      baseValues.get(event.receiver.name)?.providers.increment(event.playerId)
    }
  })

  teamStore.teams.forEach((team) => {
    const teamStats = baseValues.get(team.id)!
    team.players.forEach((player) => {
      const playerStats = baseValues.get(player.id)!
      teamStats.passes_total += playerStats.passes_total
      teamStats.passes_success += playerStats.passes_success
      teamStats.passes_fail += playerStats.passes_fail
      for (let i = 0; i < playerStats.passes_D.length; i++) {
        teamStats.passes_D[i] += playerStats.passes_D[i]
      }
      teamStats.points += playerStats.points
      teamStats.defenses += playerStats.defenses
      teamStats.interceptions += playerStats.interceptions
      teamStats.blocks += playerStats.blocks
      teamStats.drops += playerStats.drops
      teamStats.time_in_hand += playerStats.time_in_hand
      teamStats.time_in_hand_count += playerStats.time_in_hand_count
      teamStats.pulls += playerStats.pulls
      teamStats.pickUps += playerStats.pickUps
      teamStats.long_success += playerStats.long_success
      teamStats.long_fail += playerStats.long_fail
      teamStats.long_total += playerStats.long_total

      playerStats.targets.forEach((value, key) => {
        teamStats.targets.set(key, teamStats.targets.getOrDefault(key) + value)
      })
      playerStats.providers.forEach((value, key) => {
        teamStats.providers.set(key, teamStats.providers.getOrDefault(key) + value)
      })
      playerStats.passesType.forEach((value, key) => {
        teamStats.passesType.set(key, teamStats.passesType.getOrDefault(key) + value)
      })
    })
  })

  return baseValues
}

stateStore.$subscribe((mutation, state) => {
  console.log(' watch stateStore', state.statsScope, state.pointIndex)
  updateStatGrid()
})
//TODO update real time, not wait for score

const updateStatGrid = () => {
  const statsMap = initMap()
  if (journalStore.recordsAsPoints?.length === 0) return
  const pointsForStats = getPointsForStats(
    journalStore.recordsAsPoints,
    stateStore.statsScope,
    stateStore.pointIndex,
  )
  pointsForStats.forEach((p) => {
    const pointStats = getStatsForOnePoint(p.records)
    pointStats.forEach((r) => {
      const playerTotalStats = statsMap.get(r.id)!
      playerTotalStats.passes_total += r.passes_total
      playerTotalStats.passes_success += r.passes_success
      playerTotalStats.passes_fail += r.passes_fail
      for (let i = 0; i < r.passes_D.length; i++) {
        playerTotalStats.passes_D[i] += r.passes_D[i]
      }
      playerTotalStats.points += r.points
      playerTotalStats.defenses += r.defenses
      playerTotalStats.interceptions += r.interceptions
      playerTotalStats.blocks += r.blocks
      playerTotalStats.drops += r.drops
      playerTotalStats.pulls += r.pulls
      playerTotalStats.pickUps += r.pickUps
      playerTotalStats.played_points += r.played_points
      playerTotalStats.played_time += r.played_time
      playerTotalStats.time_in_hand += r.time_in_hand
      playerTotalStats.time_in_hand_count += r.time_in_hand_count
      playerTotalStats.long_success += r.long_success
      playerTotalStats.long_fail += r.long_fail
      playerTotalStats.long_total += r.long_total
      r.targets.forEach((v, k) => {
        playerTotalStats.targets.set(k, playerTotalStats.targets.getOrDefault(k) + v)
      })
      r.providers.forEach((v, k) => {
        playerTotalStats.providers.set(k, playerTotalStats.providers.getOrDefault(k) + v)
      })
      r.passesType.forEach((v, k) => {
        playerTotalStats.passesType.set(k, playerTotalStats.passesType.getOrDefault(k) + v)
      })
    })
  })

  statsMap.forEach((stats) => {
    stats.time_in_hand_average =
      stats.time_in_hand_count > 0
        ? Math.round(stats.time_in_hand / stats.time_in_hand_count)
        : null
  })

  // update the grid
  rows.value = rows.value.map((r) => statsMap.get(r.id)!)
  console.log('updateStatGrid')
}

watch(() => teamStore.players.map((player) => [player.id, player.name]), updateStatGrid, {
  immediate: true,
})

watch(() => passesStore.passes, updateStatGrid, { deep: true })

watch(
  () => journalStore.sortedRecords,
  () => {
    console.log('watch journalStore.sortedRecords')
    updateStatGrid()
  },
  { deep: true },
)

defineExpose({
  setVideoPlayerRef,
})
</script>
