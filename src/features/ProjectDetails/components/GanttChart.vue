<!--
- File name: GanttChart.vue
-
- Program description:
- Component used for displaying the Gantt chart
- for projects
-->

<template>
  <v-container pa-0>
    <v-card
      class="chart-card"
      elevation="0"
    >
      <v-row no-gutters>
        <v-col cols="6">
          <v-card-title
            id="gantt-chart-value"
            class="font-weight-bold flex-grow-1"
          >
            {{ ganttChartValue }} Timeline
          </v-card-title>
        </v-col>
        <v-divider />
        <v-col>
          <v-select
            :value="ganttChartValue"
            class="pa-4"
            :items="ganttChartItems"
            dense
            hide-details
            outlined
            :menu-props="{ offsetY: true }"
            @change="onGanttChartChange($event)"
          />
        </v-col>
        <GanttChartExportButton />
      </v-row>
      <hr>
      <v-container
        v-if="hasExpectedProjectDates"
        class="gantt-chart-container my-10 px-0"
      >
        <v-row
          class="flex-nowrap"
          no-gutters
          :style="{ position: 'relative' }"
        >
          <v-col
            cols="6"
            class="d-flex flex-column border-right-gray width-550"
          >
            <div class="pl-5 py-3">
              <p class="mb-0 font-weight-bold text-body-2">
                {{ state.title }}
              </p>
              <div class="ma-0 d-flex caption">
                <div class="flex-grow-1">
                  <p class="mb-0">
                    Start Date: {{ state.expectedStartDate }}
                  </p>
                  <p class="mb-0">
                    Expected Completion Date: {{ state.expectedCompletionDate }}
                  </p>
                </div>
                <div class="flex-grow-1">
                  <p class="mb-0">
                    Actual Start Date: {{ state.actualStartDate }}
                  </p>
                  <p class="mb-0">
                    Actual Completion Date: {{ state.actualCompletionDate }}
                  </p>
                </div>
              </div>
            </div>
            <v-row
              class="flex-nowrap"
              no-gutters
            >
              <v-col
                cols="12"
              >
                <div class="task__header">
                  <v-row
                    class="pa-2 pl-5"
                    no-gutters
                  >
                    <v-col
                      cols="4"
                    >
                      Task Name
                    </v-col>
                    <v-col
                      cols="4"
                    >
                      {{ isExpectedAndActualTimeline ? 'Expected Date' : 'Start Date' }}
                    </v-col>
                    <v-col
                      cols="4"
                    >
                      {{ isExpectedAndActualTimeline ? 'Actual Date' : 'Completion Date' }}
                    </v-col>
                  </v-row>
                </div>
              </v-col>
            </v-row>
          </v-col>
          <v-col
            v-for="header in ganttChartData.headers"
            :key="`header-${header.month}-${header.year}`"
            class="text-center d-flex flex-column width-200"
            :style="{ position: 'relative' }"
          >
            <v-row
              class="chart__header mx-0"
            >
              <v-col class="px-0">
                {{ header.month }} {{ header.year }}
              </v-col>
            </v-row>
            <v-row
              class="mx-0"
            >
              <v-col
                v-for="week in 4"
                :key="`header-week-${week}`"
                class="caption text-center width-50 pa-0 border-right-gray pt-2"
                :style="{
                  height: '100vh',
                  position: 'absolute',
                  left: `${weekWidth * week - weekWidth}px`
                }"
              >
                Week {{ week }}
              </v-col>
            </v-row>
          </v-col>
        </v-row>
        <v-row
          v-for="(task, taskIndex) in ganttChartData.tasks"
          :key="`task-${taskIndex}`"
          class="flex-nowrap pl-3 mt-0"
        >
          <v-col
            class="border-right-gray width-550 text-body-2"
            cols="6"
          >
            <div class="pa-0">
              <v-row>
                <v-col cols="4">
                  {{ task.title }}
                </v-col>
                <v-col cols="4">
                  <template v-if="isExpectedAndActualTimeline">
                    <span class="mr-2">
                      {{ task.expectedStartDate }}
                    </span>
                    <span>
                      {{ task.expectedCompletionDate }}
                    </span>
                  </template>
                  <template v-else>
                    {{ task.startDate }}
                  </template>
                </v-col>
                <v-col cols="4">
                  <template v-if="isExpectedAndActualTimeline">
                    <span class="mr-2">
                      {{ task.actualStartDate }}
                    </span>
                    <span>
                      {{ task.actualCompletionDate }}
                    </span>
                  </template>
                  <template v-else>
                    {{ task.completionDate }}
                  </template>
                </v-col>
              </v-row>
            </div>
          </v-col>
          <v-col
            class="px-0"
            :style="{
              zIndex: 2
            }"
          >
            <div
              v-if="isExpectedAndActualTimeline"
              class="pa-0 d-flex ma-0 justify-start"
            >
              <div
                v-for="(chartValue, chartValueIndex) in task.values"
                :id="`task-${taskIndex}-${chartValueIndex}`"
                :key="`chart-value-${chartValueIndex}`"
                :class="chartValueIndex !== 0 ? 'ma-0' : ''"
                :style="{
                  marginLeft: `${chartValue.offsetStart}px !important`,
                  height: '20px',
                  minWidth: `${chartValue.width}px`,
                  maxWidth: `${chartValue.width}px`,
                  backgroundColor: chartValue.width ? chartValue.backgroundColor : '',
                  border: chartValue.width ? chartValue.border : '',
                  borderRadius: '2px'
                }"
              />
            </div>
            <div
              v-else
              :id="`task-${taskIndex}`"
              class="px-0"
              :style="{
                marginLeft: `${task.offsetStart}px`,
                backgroundColor: 'pink',
                height: '20px',
                width: `${task.value}px`,
                backgroundColor: task.value ? task.backgroundColor : '',
                border: task.value ? task.border : '',
                borderRadius: '2px'
              }"
            />
          </v-col>
        </v-row>
      </v-container>
    </v-card>
  </v-container>
</template>

<script>
import { mapGetters } from 'vuex'

import ganttChartMixin from '../mixins/ganttChart'

import GanttChartExportButton from './buttons/GanttChartExportButton.vue'

export default {
  name: 'GanttChart',
  components: {
    GanttChartExportButton
  },
  mixins: [
    ganttChartMixin
  ],
  props: {
    shouldLoadGanttChart: {
      type: Boolean,
      default: false
    }
  },
  data: () => ({
    ganttChartData: {
      startDate: '',
      completionDate: '',
      headers: [],
      tasks: []
    },
    ganttChartItems: [
      'Expected and Actual',
      'Expected',
      'Actual'
    ],
    weekWidth: 50,
    headerWidth: 200,
    weekStartDates: [1, 8, 15, 22]
  }),
  computed: {
    ...mapGetters('project', {
      state: 'getAllState',
      hasExpectedProjectDates: 'getHasExpectedProjectDates',
      ganttChartValue: 'getGanttChartValue'
    }),
    isExpectedAndActualTimeline () {
      return this.ganttChartValue === 'Expected and Actual'
    },
    currentDate () {
      const tzoffset = (new Date()).getTimezoneOffset() * 60000 // offset in milliseconds
      let localISOTime = (new Date(Date.now() - tzoffset)).toISOString().slice(0, -1)
      localISOTime = localISOTime.slice(0, 10)

      return localISOTime.split('-')
    }
  },
  watch: {
    'state.shouldLoadGanttChart' (newVal) {
      if (newVal && this.hasExpectedProjectDates) {
        this.displayGanttChart()
        this.$store.commit({
          type: 'project/set',
          shouldLoadGanttChart: false
        })
      }
    }
  },
  methods: {
    onGanttChartChange ($event) {
      this.$store.commit({
        type: 'project/set',
        ganttChartValue: $event
      })
      this.displayGanttChart()
    },
    displayGanttChart () {
      if (this.hasExpectedProjectDates) {
        if (this.isExpectedAndActualTimeline) {
          this.displayBothTimelines()
        } else {
          this.displayExpectedOrActualTimeline()
        }
      }

      this.$store.commit({
        type: 'project/set',
        ganttChartData: this.ganttChartData
      })
    },
    didDatesOverlap (expectedStartDate, expectedCompletionDate, actualStartDate, actualCompletionDate) {
      const aCompletionDate = actualCompletionDate || this.currentDate.join('-')
      if (
        (expectedStartDate <= actualStartDate && actualStartDate <= expectedCompletionDate) ||
        (expectedStartDate <= aCompletionDate && aCompletionDate <= expectedCompletionDate) ||
        (actualStartDate < expectedStartDate && expectedCompletionDate < aCompletionDate)
      ) {
        return true
      }
      return false
    },
    getBothTimelineTask (task, values, expectedTask, actualTask) {
      return {
        title: task.title,
        expectedStartDate: expectedTask.startDate,
        expectedCompletionDate: expectedTask.completionDate,
        actualStartDate: actualTask.startDate,
        actualCompletionDate: actualTask.completionDate,
        values
      }
    },
    getBothTimelineTaskValue (task, borderAndBackgroundColor) {
      return {
        offsetStart: task.offsetStart,
        width: task.value,
        border: borderAndBackgroundColor.border,
        backgroundColor: borderAndBackgroundColor.backgroundColor
      }
    },
    displayBothTimelines () {
      const expectedStartDate = this.getDate('expected', 'Start')
      const expectedCompletionDate = this.getDate('expected', 'Completion')

      const actualStartDate = this.getDate('actual', 'Start')
      const actualCompletionDate = this.getDate('actual', 'Completion')

      let startDate = expectedStartDate
      let completionDate = expectedCompletionDate

      if (actualStartDate) {
        startDate = (expectedStartDate < actualStartDate) ? expectedStartDate : actualStartDate
      }

      if (actualCompletionDate) {
        completionDate = (expectedCompletionDate > actualCompletionDate) ? expectedCompletionDate
          : actualCompletionDate
      }

      startDate = startDate.split('-')
      completionDate = completionDate.split('-')

      let headers = this.getHeaders({ startDate, completionDate })
      headers = this.getAdditionalHeaders(headers)

      const expectedTasks = this.getTasks(headers, 'expected')
      const actualTasks = this.getTasks(headers, 'actual')

      const stateTasks = this.state.tasks || []
      const tasks = []
      for (let i = 0; i < stateTasks.length; i++) {
        const task = stateTasks[`${i}`]
        const expectedTask = expectedTasks[`${i}`]
        const actualTask = actualTasks[`${i}`]
        const values = []

        // No expected dates nor actual dates
        if (!actualTask.startDate && !expectedTask.startDate) {
          const taskChartValue = this.getBothTimelineTask(task, values, expectedTask, actualTask)
          tasks.push(taskChartValue)
          continue
        }

        // No actual startDate
        // Display the expected timeline
        if (!actualTask.startDate) {
          const expectedBorderAndBackgroundColor = this.getBorderAndBackgroundColor('expected')
          const taskValue = this.getBothTimelineTaskValue(expectedTask, expectedBorderAndBackgroundColor)
          values.push(taskValue)

          const taskChartValue = this.getBothTimelineTask(task, values, expectedTask, actualTask)
          tasks.push(taskChartValue)

          continue
        }

        // No expected startDate, but has actual startDate
        // Display actual timeline
        if (actualTask.startDate && !expectedTask.startDate) {
          const actualBorderAndBackgroundColor = this.getBorderAndBackgroundColor('actual')
          const taskValue = this.getBothTimelineTaskValue(actualTask, actualBorderAndBackgroundColor)
          values.push(taskValue)

          const taskChartValue = this.getBothTimelineTask(task, values, expectedTask, actualTask)
          tasks.push(taskChartValue)

          continue
        }

        const didDatesOverlap = this.didDatesOverlap(
          expectedTask.startDate, expectedTask.completionDate,
          actualTask.startDate, actualTask.completionDate)

        const shouldStartWithExpected = expectedTask.offsetStart < actualTask.offsetStart
        const firstOffsetStart = shouldStartWithExpected ? expectedTask.offsetStart : actualTask.offsetStart
        let firstWidth = shouldStartWithExpected ? expectedTask.value : actualTask.value

        // No overlapping dates
        if (!didDatesOverlap) {
          const firstBorderAndBackgroundColor =
            this.getBorderAndBackgroundColor(shouldStartWithExpected ? 'expected' : 'actual')

          values.push({
            offsetStart: firstOffsetStart,
            width: firstWidth,
            border: firstBorderAndBackgroundColor.border,
            backgroundColor: firstBorderAndBackgroundColor.backgroundColor
          })

          const secondWidth = shouldStartWithExpected ? actualTask.value : expectedTask.value
          let secondOffsetStart = 0
          const secondBorderAndBackgroundColor =
            this.getBorderAndBackgroundColor(shouldStartWithExpected ? 'overdue' : 'expected')

          if (shouldStartWithExpected) {
            secondOffsetStart = actualTask.offsetStart - (expectedTask.offsetStart + expectedTask.value)
          } else {
            secondOffsetStart = expectedTask.offsetStart - (actualTask.offsetStart + actualTask.value)
          }

          values.push({
            offsetStart: secondOffsetStart,
            width: secondWidth,
            border: secondBorderAndBackgroundColor.border,
            backgroundColor: secondBorderAndBackgroundColor.backgroundColor
          })
        } else {
          // Overlapping dates
          const getWidthSecondParameter = shouldStartWithExpected ? actualTask.offsetStart
            : expectedTask.offsetStart
          firstWidth = this.getWidth(firstOffsetStart, getWidthSecondParameter)

          const firstBorderAndBackgroundColorParameter = shouldStartWithExpected ? 'expected' : 'actual'
          const firstBorderAndBackgroundColor = this.getBorderAndBackgroundColor(firstBorderAndBackgroundColorParameter)

          values.push({
            offsetStart: firstOffsetStart,
            width: firstWidth,
            border: firstBorderAndBackgroundColor.border,
            backgroundColor: firstBorderAndBackgroundColor.backgroundColor
          })

          const expectedCombined = expectedTask.value + expectedTask.offsetStart
          const actualCombined = actualTask.value + actualTask.offsetStart

          const isSecondWidthActual = expectedCombined > actualCombined
          let secondWidth = isSecondWidthActual ? actualTask.value : expectedTask.value

          if (!shouldStartWithExpected && isSecondWidthActual) {
            secondWidth = this.getWidth(firstWidth, secondWidth)
          }
          const secondBorderAndBackgroundColor = this.getBorderAndBackgroundColor('both')

          values.push({
            offsetStart: 0,
            width: secondWidth,
            border: secondBorderAndBackgroundColor.border,
            backgroundColor: secondBorderAndBackgroundColor.backgroundColor
          })

          if (expectedTask.value === actualTask.value) {
            const taskChartValue = this.getBothTimelineTask(task, values, expectedTask, actualTask)
            tasks.push(taskChartValue)

            continue
          }

          let thirdWidth = isSecondWidthActual ? expectedTask.value : actualTask.value
          thirdWidth = thirdWidth - secondWidth

          if (isSecondWidthActual && shouldStartWithExpected) {
            thirdWidth -= firstWidth
          }

          const thirdBorderAndBackgroundColorParameter = isSecondWidthActual ? 'expected' : 'overdue'

          const thirdBorderAndBackgroundColor = this.getBorderAndBackgroundColor(thirdBorderAndBackgroundColorParameter)

          values.push({
            offsetStart: 0,
            width: thirdWidth,
            border: thirdBorderAndBackgroundColor.border,
            backgroundColor: thirdBorderAndBackgroundColor.backgroundColor
          })
        }

        const taskChartValue = this.getBothTimelineTask(task, values, expectedTask, actualTask)
        tasks.push(taskChartValue)
      }

      // const tasks = this.state.tasks.map((task, taskIndex) => {
      //   const expectedTask = expectedTasks[`${taskIndex}`]
      //   const actualTask = actualTasks[`${taskIndex}`]
      //   const value = []

      //   const actualOffsetIsMoreThanExpectedOffset =
      //     actualTask.offsetStart > expectedTask.offsetStart

      //   // First offset (first color)
      //   let firstOffsetStart = expectedTask.offsetStart
      //   let firstWidth = expectedTask.value

      //   let parameter = actualOffsetIsMoreThanExpectedOffset ? 'Expected' : 'Actual'
      //   parameter = !actualTask.startDate ? 'Expected' : parameter
      //   const firstBorderAndBackgroundColor = this.getBorderAndBackgroundColor(parameter)

      //   if (actualTask.startDate) {
      //     firstOffsetStart = actualOffsetIsMoreThanExpectedOffset ? expectedTask.offsetStart
      //       : actualTask.offsetStart
      //     firstWidth = this.getWidth(expectedTask.offsetStart, actualTask.offsetStart)
      //   }

      //   const didDatesOverlap = this.didDatesOverlap(
      //     expectedTask.startDate, expectedTask.completionDate,
      //     actualTask.startDate, actualTask.completionDate)

      //   if (!didDatesOverlap && actualTask.startDate) {
      //     firstWidth = actualOffsetIsMoreThanExpectedOffset ? expectedTask.value : actualTask.value
      //   }

      //   value.push({
      //     offsetStart: firstOffsetStart,
      //     width: firstWidth,
      //     border: firstBorderAndBackgroundColor.border,
      //     backgroundColor: firstBorderAndBackgroundColor.backgroundColor
      //   })

      //   if (!actualTask.startDate) {
      //     return {
      //       title: task.title,
      //       expectedStartDate: expectedTask.startDate,
      //       expectedCompletionDate: expectedTask.completionDate,
      //       actualStartDate: actualTask.startDate,
      //       actualCompletionDate: actualTask.completionDate,
      //       value
      //     }
      //   }

      //   const actualValueIsMoreThanExpectedValue = actualTask.value > expectedTask.value

      //   // Second offset (second color)
      //   // Overlap of dates
      //   let secondOffsetStart = 0
      //   let secondWidth = actualValueIsMoreThanExpectedValue ? expectedTask.value
      //     : actualTask.value
      //   let secondBorderAndBackgroundColor = this.getBorderAndBackgroundColor('both')

      //   if (!didDatesOverlap) {
      //     const firstValue = firstOffsetStart + firstWidth
      //     const secondValue = actualOffsetIsMoreThanExpectedOffset ? actualTask.offsetStart
      //       : expectedTask.offsetStart

      //     secondOffsetStart = this.getWidth(firstValue, secondValue)
      //     secondWidth = 0
      //     secondBorderAndBackgroundColor = {
      //       border: '',
      //       backgroundColor: ''
      //     }
      //   }

      //   value.push({
      //     offsetStart: secondOffsetStart,
      //     width: secondWidth,
      //     border: secondBorderAndBackgroundColor.border,
      //     backgroundColor: secondBorderAndBackgroundColor.backgroundColor
      //   })

      //   // Third offset (third color)
      //   let thirdWidth = actualValueIsMoreThanExpectedValue ? actualTask.value : expectedTask.value
      //   thirdWidth = this.getWidth(thirdWidth, secondWidth)
      //   thirdWidth = this.getWidth(thirdWidth, firstWidth)

      //   let thirdBorderAndBackgroundColor = this.getBorderAndBackgroundColor(
      //     actualValueIsMoreThanExpectedValue ? 'Actual' : 'Expected'
      //   )

      //   if (!didDatesOverlap) {
      //     thirdWidth = actualValueIsMoreThanExpectedValue ? actualTask.value
      //       : expectedTask.value
      //   }

      //   if (actualTask.completionDate > expectedTask.completionDate) {
      //     thirdBorderAndBackgroundColor = this.getBorderAndBackgroundColor('overdue')
      //   }

      //   value.push({
      //     offsetStart: 0,
      //     width: thirdWidth,
      //     border: thirdBorderAndBackgroundColor.border,
      //     backgroundColor: thirdBorderAndBackgroundColor.backgroundColor
      //   })

      //   return {
      //     title: task.title,
      //     expectedStartDate: expectedTask.startDate,
      //     expectedCompletionDate: expectedTask.completionDate,
      //     actualStartDate: actualTask.startDate,
      //     actualCompletionDate: actualTask.completionDate,
      //     value
      //   }
      // })

      this.ganttChartData = {
        headers,
        tasks
      }
    },
    getWidth (num1, num2) {
      const val1 = num1 > num2 ? num1 : num2
      const val2 = num1 > num2 ? num2 : num1
      const value = Math.abs(val1 - val2)

      return value || 0
    },
    getDate (date = 'expected', whatName = 'Start') {
      const dateName = `${date}${whatName}Date`

      let dates = this.state.tasks.map(task => task[`${dateName}`])
      dates.unshift(this.state[`${dateName}`])

      if (date === 'actual' && whatName === 'Start') {
        dates.push(this.state.expectedStartDate)
      } else if (date === 'actual' && whatName === 'Completion') {
        dates.push(this.state.expectedCompletionDate)
      }
      dates = dates.filter(date => date)
      dates.sort()

      return whatName === 'Start' ? dates[0] : dates[`${dates.length - 1}`]
    },
    displayExpectedOrActualTimeline () {
      const dateName = this.ganttChartValue.toLowerCase()

      let startDate = this.getDate(dateName, 'Start') || ''
      startDate = startDate.split('-')

      let completionDate = this.getDate(dateName, 'Completion') || ''
      completionDate = completionDate.split('-')

      const dates = { startDate, completionDate }
      let headers = this.getHeaders(dates)

      if (this.ganttChartValue === 'Actual') {
        headers = this.getAdditionalHeaders(headers)
      }

      const tasks = this.getTasks(headers)

      this.ganttChartData = {
        headers,
        tasks
      }
    },
    getYearMonthDateDifferences (startDate = [], completionDate = []) {
      const yearDifference = parseInt(completionDate[0]) - parseInt(startDate[0])
      const monthDifference = parseInt(completionDate[1]) - parseInt(startDate[1])
      const dateDifference = parseInt(completionDate[2]) - parseInt(startDate[2])

      return {
        yearDifference,
        monthDifference,
        dateDifference
      }
    },
    getHeaders (dates) {
      // dates parameter should be { startDate: [], completionDate: [] }
      const headers = []
      const differences = this.getYearMonthDateDifferences(dates.startDate, dates.completionDate)

      for (let i = 0; i <= differences.yearDifference; i++) {
        const nextYear = parseInt(dates.startDate[0]) + i
        const year = i === 0 ? dates.startDate[0] : nextYear.toString()
        let months = this.$_ganttChart_getMonths()

        if (i === 0 && i === differences.yearDifference) {
          // start year is the same as the completion year
          const startDateMonth = parseInt(dates.startDate[1])
          const completionDateMonth = parseInt(dates.completionDate[1])

          months = months.filter(({ number }) => (
            parseInt(number) >= startDateMonth &&
            parseInt(number) <= completionDateMonth
          ))
        } else if (i === 0 && i !== differences.yearDifference) {
          // start year months
          const startDateMonth = parseInt(dates.startDate[1])

          months = months.filter(({ number }) => parseInt(number) >= startDateMonth)
        } else if (i > 0 && i === differences.yearDifference) {
          // completion year months
          const completionDateMonth = parseInt(dates.completionDate[1])

          months = months.filter(({ number }) => parseInt(number) <= completionDateMonth)
        }

        for (const month of months) {
          headers.push({
            month: month.name,
            number: month.number,
            year,
            days: month.name === 'February' ? this.februaryDay(year) : month.days
          })
        }
      }

      return headers
    },
    getAdditionalHeaders (headers = []) {
      let additionalHeaders = []

      // For the months that are not in the headers
      // i.e. tasks without actual completion date
      if (this.isExpectedAndActualTimeline || (this.ganttChartValue === 'Actual')) {
        const lastHeader = headers[`${headers.length - 1}`]
        const startDate = [`${lastHeader.year}`, `${lastHeader.number}`, `${lastHeader.days}`]
        const dates = { startDate, completionDate: this.currentDate }
        additionalHeaders = this.getHeaders(dates)
      }

      additionalHeaders = [headers, additionalHeaders].flat()
      additionalHeaders = headers.filter((value, index, self) =>
        index === self.findIndex((i) => (
          (i.year === value.year) && (i.month === value.month)
        ))
      )

      return additionalHeaders
    },
    getTasks (headers = [], chartValue = '') {
      const tasks = []

      for (const task of this.state.tasks) {
        const ganttChartValue = chartValue || this.ganttChartValue.toLowerCase()

        const sDate = task[`${ganttChartValue}StartDate`]
        const cDate = task[`${ganttChartValue}CompletionDate`]

        const startDate = sDate ? sDate.split('-') : []
        const completionDate = cDate ? cDate.split('-') : []

        const offsetStart = this.getOffsetStart(startDate, headers, task)

        const endChartDates = this.getEndChartDates(startDate, completionDate)
        const endChartValue = this.getEndChartValue(
          endChartDates.startDate,
          endChartDates.completionDate,
          headers,
          offsetStart,
          task
        )

        const value = endChartValue.betweenMonthsWidth + endChartValue.completionExtraWeeks +
          endChartValue.value

        const borderAndBackgroundColor = this.getBorderAndBackgroundColor(this.ganttChartValue)

        tasks.push({
          title: task.title,
          startDate: sDate,
          completionDate: cDate,
          offsetStart: offsetStart.extraMonths + offsetStart.extraWeeks + offsetStart.value,
          value,
          backgroundColor: borderAndBackgroundColor.backgroundColor,
          border: borderAndBackgroundColor.border
        })
      }

      return tasks
    },
    getEndChartDates (sDate, cDate) {
      return {
        startDate: sDate,
        completionDate: cDate.length < 1 ? this.currentDate : cDate
      }
    },
    getOffsetStart (startDate = [], headers = [], task = {}) {
      const foundStartIndex = this.getStartIndex(headers, startDate)
      let extraMonths = 0
      let extraWeeks = 0
      let value = 0
      let chartMonthWidth = 0

      if (foundStartIndex > -1) {
        const date = parseInt(startDate[2])
        const header = headers[`${foundStartIndex}`]
        const week = this.getWeek(date)
        const divisor = this.getDivisor(week, header)

        if (week < 4) {
          value = Math.abs(date - this.weekStartDates[`${week}`])
        } else {
          value = Math.abs(date - 31) + 1
        }

        // Start month extra offset months
        // i.e. Months before the start month
        extraMonths = foundStartIndex * this.headerWidth

        // Start month exact week
        value = (value / divisor) * this.weekWidth
        value = this.weekWidth - value

        // Start month extra offset weeks
        extraWeeks = (week - 1) * this.weekWidth

        // Colored chart for the month
        chartMonthWidth = (4 - week) * this.weekWidth
        chartMonthWidth += (this.weekWidth - value)
      }

      return {
        extraMonths,
        extraWeeks,
        value,
        chartMonthWidth,
        weekValue: this.weekWidth - value
      }
    },
    getDivisor (week, header = {}) {
      return week < 4 ? 7 : header.days - this.weekStartDates[3] + 1
    },
    getStartIndex (headers, startDate) {
      return headers.findIndex(({ number, year }) => {
        return (number === startDate[1]) && (year === startDate[0])
      })
    },
    getEndChartValue (startDate = [], completionDate = [], headers = [], offsetStart = {}, task = {}) {
      const foundStartIndex = this.getStartIndex(headers, startDate)
      const foundCompletionIndex = headers.findIndex(({ number, year }) => {
        return (number === completionDate[1]) && (year === completionDate[0])
      })

      let completionExtraWeeks = 0
      let betweenMonthsWidth = 0
      let value = 0

      if (foundStartIndex > -1) {
        const startWeek = this.getWeek(parseInt(startDate[2]))
        const completionWeek = this.getWeek(parseInt(completionDate[2]))
        const completionHeader = headers[`${foundCompletionIndex}`]
        const divisor = this.getDivisor(completionWeek, completionHeader)

        const completionStartWeekDate = this.weekStartDates[`${completionWeek - 1}`]
        completionExtraWeeks = (completionWeek - startWeek - 1) * this.weekWidth
        value = Math.abs(completionStartWeekDate - parseInt(completionDate[2]))
        value += 1
        value = (value / divisor) * this.weekWidth

        // Same start year and completion year
        // Same start month and completion month
        if (foundStartIndex === foundCompletionIndex) {
          value += offsetStart.weekValue

          // Same start date and completion date
          if (startDate[2] === completionDate[2]) {
            value = this.weekWidth / divisor
            completionExtraWeeks = 0
          }

          // Same start week and completion week
          if (startWeek === completionWeek) {
            const dateDifference = completionDate[2] - startDate[2] + 1
            value = (dateDifference / divisor) * this.weekWidth
            completionExtraWeeks = 0
          }

          return {
            completionExtraWeeks,
            betweenMonthsWidth,
            value
          }
        }

        const monthDifference = foundCompletionIndex - foundStartIndex - 1
        betweenMonthsWidth = monthDifference * this.headerWidth

        value += offsetStart.chartMonthWidth
        completionExtraWeeks = (completionWeek - 1) * this.weekWidth

        return {
          completionExtraWeeks,
          betweenMonthsWidth,
          value
        }

        // // Start of ganttChart value
        // const startValue = this.headerWidth - offsetStart.extraWeeks - offsetStart.value

        // // In between months
        // betweenWidth = foundCompletionIndex - foundStartIndex - 1
        // betweenWidth = betweenWidth * this.headerWidth

        // if (foundStartIndex === foundCompletionIndex) {
        //   betweenWidth = 0
        // }

        // const dateOfCompletionDate = parseInt(completionDate[2])
        // const week = this.getWeek(dateOfCompletionDate)

        // // Completion month extra weeks
        // completionExtraWeeks = (week - 1) * this.weekWidth

        // if (foundStartIndex === foundCompletionIndex) {
        //   const startWeek = this.getWeek(startDate[2])
        //   const completionWeek = this.getWeek(completionDate[2])

        //   if (startWeek === completionWeek) {
        //     // Same weeks so no extra weeks
        //     completionExtraWeeks = 0
        //   } else {
        //     // Subtract the startWeek weekWidth
        //     completionExtraWeeks = (this.weekWidth * (completionWeek - startWeek - 1))
        //   }
        // }

        // // Completion month week value
        // const completionHeader = headers[`${foundCompletionIndex}`]
        // const divisor = this.getDivisor(week, completionHeader)

        // // Same start year and completion year
        // // Same start month and completion month
        // if (foundStartIndex === foundCompletionIndex) {
        //   const startWeek = this.getWeek(startDate[2])
        //   const completionWeek = this.getWeek(completionDate[2])

        //   // Same start week and completion week
        //   if (startWeek === completionWeek) {
        //     const sDate = parseInt(startDate[2])
        //     const cDate = parseInt(completionDate[2])
        //     const dateDifference = cDate - sDate

        //     value = (dateDifference / divisor) * this.weekWidth

        //     return {
        //       completionExtraWeeks,
        //       betweenWidth,
        //       value
        //     }
        //   }
        // }

        // if (week < 4) {
        //   value = Math.abs(dateOfCompletionDate - this.weekStartDates[`${week - 1}`])
        // } else {
        //   value = Math.abs(dateOfCompletionDate - this.weekStartDates[3])
        // }

        // value += 1
        // value = (value / divisor) * this.weekWidth

        // if (foundStartIndex === foundCompletionIndex) {
        //   const startWeek = this.getWeek(startDate[2])
        //   const completionWeek = this.getWeek(completionDate[2])

        //   if (startWeek !== completionWeek) {
        //     value = Math.abs(offsetStart.weekValue) + Math.abs(value)
        //   }
        // } else {
        //   value += startValue
        // }
      }

      return {
        completionExtraWeeks,
        betweenMonthsWidth,
        value
      }
    },
    getWeek (date) {
      switch (true) {
        case date <= 7:
          return 1
        case date <= 14:
          return 2
        case date <= 21:
          return 3
        default:
          return 4
      }
    },
    getBorderAndBackgroundColor (value = '') {
      let backgroundColor = ''
      let border = ''

      switch (value) {
        case 'Expected':
        case 'expected':
          backgroundColor = '#DAECFF'
          border = '1px solid #639CD9'
          break
        case 'Actual':
        case 'actual':
          backgroundColor = '#CAF4EF'
          border = '1px solid #548E87'
          break
        case 'both':
          backgroundColor = '#e3c9f2'
          border = '1px solid #9755d1'
          break
        case 'overdue':
          backgroundColor = '#FFC6C6'
          border = '1px solid #D15555'
          break
        default:
          break
      }

      return { backgroundColor, border }
    },
    februaryDay (year) {
      const intYear = parseInt(year)

      if (((intYear % 4 === 0) && (intYear % 100 !== 0)) || (intYear % 400 === 0)) {
        return 29
      }

      return 28
    }
  }
}
</script>

<style scoped>
  .chart-card {
    border: 0.4px solid black;
    border-radius: 10px;
    padding: 0 10px 40px 10px;
  }

  .gantt-chart-container {
    overflow-x: scroll;
    overflow-y: hidden;
    min-width: 100%;
    max-width: 100%;
    border: 1px solid #E9EBF1;
  }

  .chart__header {
    align-items: center;
    background-color: rgb(240, 242, 248, 0.4);
    border-right: 1.5px solid #ECEDF3;
    display: flex;
    font-weight: bold;
    justify-content: center;
  }

  .width-200 {
    min-width: 200px;
    max-width: 200px;
  }

  .width-50 {
    min-width: 50px;
    max-width: 50px;
  }

  .width-550 {
    min-width: 650px;
    max-width: 650px;
  }

  .border-right-gray {
    border-right: 1.5px solid #ECEDF3;
  }

  .task__header {
    background-color: #e9ebf1;
    font-weight: bold;
  }
</style>
