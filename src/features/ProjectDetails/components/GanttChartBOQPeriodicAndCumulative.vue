<!--
- File name: GanttChartBOQPeriodicAndCumulative.vue
-
- Program description:
- This component displays
- the plan periodic and cumulative
-->

<template>
  <div>
    <v-row
      class="flex-nowrap"
      no-gutters
    >
      <v-col
        class="width-800 pr-2 text-right text-body-2 font-weight-bold"
        cols="6"
      >
        {{ label }} PLAN PERIODIC
      </v-col>
      <v-col
        v-for="(periodic, periodicIndex) in planPeriodic"
        :key="`plan-periodic-${periodicIndex}`"
        :style="{
          height: '20px',
          minWidth: `${weekWidth}px`,
          maxWidth: `${weekWidth}px`
        }"
        class="px-0 text-center text-caption"
      >
        {{ periodic.toFixed(2) }}%
      </v-col>
    </v-row>
    <v-row
      class="flex-nowrap"
      no-gutters
    >
      <v-col
        class="width-800 pr-2 text-right text-body-2 font-weight-bold"
        cols="6"
      >
        {{ label }} PLAN CUMULATIVE
      </v-col>
      <v-col
        v-for="(cumulative, cumulativeIndex) in planCumulative"
        :key="`plan-cumulative-${cumulativeIndex}`"
        :style="{
          height: '20px',
          minWidth: `${weekWidth}px`,
          maxWidth: `${weekWidth}px`
        }"
        class="px-0 text-center text-caption"
      >
        {{ cumulative.toFixed(2) }}%
      </v-col>
    </v-row>
    <br>
  </div>
</template>

<script>
export default {
  name: 'GanttChartBOQPeriodicAndCumulative',
  props: {
    planPeriodic: {
      type: Array,
      default: () => []
    },
    planCumulative: {
      type: Array,
      default: () => []
    },
    label: {
      type: String,
      default: ''
    },
    weekWidth: {
      type: Number,
      default: 0
    }
  }
}
</script>

<style scoped>
.width-800 {
    min-width: 800px;
    max-width: 800px;
  }
</style>
