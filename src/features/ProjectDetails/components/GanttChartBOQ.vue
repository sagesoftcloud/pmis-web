<!--
- File name: GanttChartBOQ.vue
-
- Program description:
- This component displays the Gantt chart
- for infrastructure projects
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
            class="font-weight-bold flex-grow-1"
          >
            {{ ganttChartValue }} Timeline
          </v-card-title>
        </v-col>
        <v-divider />
        <v-col>
          <v-select
            :value="ganttChartValue"
            class="py-4"
            :items="ganttChartItems"
            :item-text="({value}) => value"
            dense
            hide-details
            outlined
            :menu-props="{ offsetY: true }"
            @change="onGanttChartChange($event)"
          />
        </v-col>
        <GanttChartBOQExportButton
          :gantt-chart-data="ganttChartData"
          :gantt-chart-value="ganttChartValue"
        />
      </v-row>
      <hr>
      <v-container
        v-if="hasExpectedProjectDates"
        ref="gantt-chart-container"
        v-dragscroll.x="true"
        class="gantt-chart-container my-10 px-0"
        :style="{ cursor: cursor }"
        @mousedown="mouseEventHandler"
        @mouseup="mouseEventHandler"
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
              <p
                class="mb-0 font-weight-bold text-body-2 child"
                data-no-dragscroll
              >
                {{ projectState.title }}
              </p>
              <div class="ma-0 d-flex caption">
                <div class="flex-grow-1">
                  <p
                    class="mb-0 child"
                    data-no-dragscroll
                  >
                    Start Date: {{ projectState.expectedStartDate }}
                  </p>
                  <p
                    class="mb-0 child"
                    data-no-dragscroll
                  >
                    Expected Completion Date: {{ projectState.expectedCompletionDate }}
                  </p>
                </div>
                <div class="flex-grow-1">
                  <p
                    class="mb-0 child"
                    data-no-dragscroll
                  >
                    Actual Start Date: {{ projectState.actualStartDate }}
                  </p>
                  <p
                    class="mb-0 child"
                    data-no-dragscroll
                  >
                    Actual Completion Date: {{ projectState.actualCompletionDate }}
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
                <div class="font-weight-bold text-caption">
                  <v-row
                    class="pa-2 pl-2"
                    no-gutters
                  >
                    <v-col
                      cols="2"
                    >
                      Item Type
                    </v-col>
                    <v-col
                      cols="2"
                    >
                      Item Name
                    </v-col>
                    <v-col
                      cols="2"
                    >
                      Start Date
                    </v-col>
                    <v-col
                      cols="2"
                    >
                      Completion Date
                    </v-col>
                    <v-col
                      cols="2"
                      class="text-no-wrap"
                    >
                      Weight Equivalent
                    </v-col>
                    <v-col
                      cols="2"
                      class="pl-2"
                    >
                      Total
                    </v-col>
                  </v-row>
                </div>
              </v-col>
            </v-row>
          </v-col>
          <v-col
            v-for="(header, headerIndex) in ganttChartData.headers"
            :key="`header-${header.name}-${header.year}`"
            class="text-center d-flex flex-column flex-grow-1 width-200"
            :style="{ position: 'relative' }"
          >
            <v-row
              class="chart__header mx-0"
              no-gutters
            >
              <v-col class="px-0">
                {{ header.name }} {{ header.year }}
              </v-col>
            </v-row>
            <v-row class="mx-0">
              <v-col
                v-for="week in 4"
                :key="`header-week-${week}`"
                class="caption text-center pa-0 border-right-gray pt-2 width-50"
                :class="(headerIndex === 0) && (week === 1) ? 'border-left-gray' : ''"
                :style="{
                  height: weekHeight,
                  position: 'absolute',
                  left: `${weekWidth * week - weekWidth}px`
                }"
              >
                Week {{ week }}
              </v-col>
            </v-row>
          </v-col>
        </v-row>
        <SCurve
          class=""
          :cumulative="ganttChartData.planCumulative"
          :actual-cumulative="ganttChartData.actualPlanCumulative"
          :s-curve-properties="{
            ...sCurve,
            offsetWidth: 800
          }"
        />
        <div
          ref="container-activities"
          class="pa-0 container-activities"
        >
          <v-row
            v-for="(activity, index) in ganttChartData.activities.filter(activity => !activity.isHeader)"
            :key="`activity-${activity._id}`"
            class="flex-nowrap mt-0"
            :style="`${index % 2 === 0
              ? `background-color: rgb(245,245,245, 0.6);`
              : `background-color: white;`} width: ${chartWidth}`"
          >
            <v-col
              class="width-550 text-body-2"
              cols="6"
            >
              <div class="pa-0">
                <v-row
                  id="activity-labels"
                  @mouseover="cursor = 'auto'"
                >
                  <v-col
                    cols="2"
                    class="pl-5 pt-2"
                  >
                    <v-tooltip
                      right
                      :disabled="disableActivityTooltip(activity.itemType)"
                    >
                      <template v-slot:activator="{ on, attrs }">
                        <div
                          ref="activity-label-name"
                          v-bind="attrs"
                          class="activity-label-name child"
                          data-no-dragscroll
                          v-on="on"
                        >
                          {{ activity.itemType }}
                        </div>
                      </template>
                      <span>
                        <div class="tooltip-box">
                          {{ activity.itemType }}
                        </div>
                      </span>
                    </v-tooltip>
                  </v-col>
                  <v-col
                    cols="2"
                    class="pl-5 pt-2"
                  >
                    <v-tooltip
                      right
                      :disabled="disableActivityTooltip(activity.itemType)"
                    >
                      <template v-slot:activator="{ on, attrs }">
                        <div
                          ref="activity-label-name"
                          v-bind="attrs"
                          class="activity-label-name child"
                          data-no-dragscroll
                          v-on="on"
                        >
                          {{ activity.name }}
                        </div>
                      </template>
                      <span>
                        <div class="tooltip-box">
                          {{ activity.name }}
                        </div>
                      </span>
                    </v-tooltip>
                  </v-col>
                  <template v-if="!isExpectedAndActual">
                    <v-col
                      cols="2"
                      class="pt-2 child"
                      data-no-dragscroll
                    >
                      {{ activity[`${isExpected ? 'expectedStartDate' : 'actualStartDate'}`] }}
                    </v-col>
                    <v-col
                      cols="2"
                      class="child pt-2"
                      data-no-dragscroll
                    >
                      {{ activity[`${isExpected ? 'expectedCompletionDate' : 'actualCompletionDate'}`] }}
                    </v-col>
                  </template>
                  <template v-else>
                    <v-col
                      cols="2"
                      data-no-dragscroll
                      class="pt-2 child"
                    >
                      {{
                        activity.type === 'expected' ? activity.expectedStartDate : activity.actualStartDate
                      }}
                    </v-col>
                    <v-col
                      cols="2"
                      data-no-dragscroll
                      class="pt-2 child"
                    >
                      {{
                        activity.type === 'expected' ? activity.expectedCompletionDate : activity.actualCompletionDate
                      }}
                    </v-col>
                  </template>
                  <v-col
                    cols="2"
                    class="child pt-2"
                    data-no-dragscroll
                  >
                    {{ activity.weightEquivalent ? `${activity.weightEquivalent}%` : '' }}
                  </v-col>
                  <v-col
                    cols="2"
                    class="child pt-2 pl-4 text-no-wrap"
                    data-no-dragscroll
                  >
                    {{ formatNumberWithCommas(activity.total) }}
                  </v-col>
                </v-row>
              </div>
            </v-col>
            <v-col
              class="d-flex py-1"
              :style="{
              }"
            >
              <div
                v-for="week in activity.numberOfWeeks"
                :key="`${activity.name}-week-${week}`"
                class="text-center text-body-2"
                :style="{
                  marginLeft: week === 1 ? `${activity.offset}px !important` : '',
                  backgroundColor: isExpected ? '#CAF4EF'
                    : isExpectedAndActual ? (activity.type === 'expected' ? '#CAF4EF': '#DAECFF')
                      : '#DAECFF',
                  border: `1px solid ${isExpected ? '#548E87'
                    : isExpectedAndActual ? (activity.type === 'expected' ? '#548E87': '#639CD9')
                      :'#639CD9'}`,
                  height: '20px',
                  minWidth: `${weekWidth}px`,
                  maxWidth: `${weekWidth}px`,
                  'z-index': '2',
                  'border-radius': '2.0736px'
                }"
              >
                {{ activity.planPeriodic }}%
              </div>
            </v-col>
          </v-row>
        </div>
        <br>
        <GanttChartBOQPeriodicAndCumulative
          :plan-periodic="ganttChartData.planPeriodic"
          :plan-cumulative="ganttChartData.planCumulative"
          :week-width="weekWidth"
        />
        <GanttChartBOQPeriodicAndCumulative
          v-if="isExpectedAndActual"
          :plan-periodic="ganttChartData.actualPlanPeriodic"
          :plan-cumulative="ganttChartData.actualPlanCumulative"
          label="ACTUAL"
          :week-width="weekWidth"
        />
      </v-container>
    </v-card>
  </v-container>
</template>

<script>
import { mapGetters } from 'vuex'

import ganttChartMixin from '../mixins/ganttChart'

import SCurve from './SCurve.vue'
import GanttChartBOQExportButton from './buttons/GanttChartBOQExportButton.vue'
import GanttChartBOQPeriodicAndCumulative from './GanttChartBOQPeriodicAndCumulative.vue'
import { dragscroll } from 'vue-dragscroll'
import { formatNumberWithCommas } from '../../../utils/helpers'

export default {
  name: 'GanttChartBOQ',
  directives: {
    dragscroll
  },
  components: {
    SCurve,
    GanttChartBOQExportButton,
    GanttChartBOQPeriodicAndCumulative
  },
  mixins: [
    ganttChartMixin
  ],
  data: () => ({
    activities: [],
    ganttChartValue: 'Expected',
    ganttChartData: {
      headers: [],
      activities: [],
      planPeriodic: [],
      planCumulative: [],
      actualPlanPeriodic: [],
      actualPlanCumulative: []
    },
    combinedActivities: [],
    monthsInAYear: 12,
    monthWidth: 200,
    chartWidth: 0,
    weekWidth: 50,
    weekHeight: 0,
    sCurve: {
      height: 0,
      width: 0
    },
    cursor: 'default'
  }),
  computed: {
    ...mapGetters('lineItemBudget', {
      lineItemBudgetArray: 'getInfraLineItemBudgetArray',
      actualExpensesArray: 'getInfraActualExpensesArray'
    }),
    ...mapGetters('project', {
      hasExpectedProjectDates: 'getHasExpectedProjectDates',
      projectState: 'getAllState'
    }),
    id () {
      return this.$route.params.id
    },
    isExpected () {
      return this.ganttChartValue === 'Expected'
    },
    isExpectedAndActual () {
      return this.ganttChartValue === 'Expected and Actual'
    },
    displayBudgetArray () {
      return this.isExpected ? this.lineItemBudgetArray : this.actualExpensesArray
    },
    ganttChartItems () {
      const noActualExpenses = !this.actualExpensesArray
      return [
        { value: 'Expected' },
        { value: 'Actual', disabled: noActualExpenses },
        { value: 'Expected and Actual', disabled: noActualExpenses }
      ]
    }
  },
  created () {
    if (this.actualExpensesArray) {
      this.displayOneTimeline('Actual')
    }
    this.displayOneTimeline('Expected')
  },
  methods: {
    formatNumberWithCommas,
    mouseEventHandler ({ type, target: { parentElement } }) {
      const isActivityLabels = parentElement.id === 'activity-labels'
      if (type === 'mouseup' || isActivityLabels) {
        this.cursor = 'default'
        return
      }
      this.cursor = 'grabbing'
    },
    displayOneTimeline (ganttChartValue) {
      // Displays the Expected OR the Actual Timeline
      this.addDatesInRowHeaders(ganttChartValue)
      this.getColumnHeaders(ganttChartValue)
      this.addWeightEquivalentAndPlanPeriodic(ganttChartValue)
      this.arrangeGanttChartData(ganttChartValue)
      this.getPlanPeriodicAndPlanCumulative()

      this.$nextTick(function () {
        this.displaySCurve()
        this.getCharDimensions()
      })
    },
    combineExpectedAndActual () {
      // Parsed to avoid mutation
      const infraExpected = JSON.parse(JSON.stringify(this.lineItemBudgetArray))
      const infraActual = JSON.parse(JSON.stringify(this.actualExpensesArray))

      /**
       * insert a default itemType object to infraExpected array
       * if the itemType is not in the infraActual array
       */
      const expectedItemTypes = infraExpected.map(({ itemType }) => itemType)
      const actualItemTypes = infraActual.map(({ itemType }) => itemType)

      actualItemTypes.forEach((itemType, index) => {
        // fill blank item if there is no itemType used in expected
        if (!expectedItemTypes.includes(itemType)) {
          infraExpected.splice(index, 0, {
            _id: `${index}noItemType`,
            itemType: itemType,
            items: [],
            subTotal: 0,
            expectedStartDate: null,
            expectedCompletionDate: null,
            weightEquivalent: 0
          })
        }
      })

      expectedItemTypes.forEach((itemType, index) => {
        // fill blank item if there is no itemType used in actual
        if (!actualItemTypes.includes(itemType)) {
          infraActual.splice(index, 0, {
            _id: `${index}noItemType`,
            itemType: itemType,
            items: [],
            subTotal: 0,
            actualStartDate: null,
            actualCompletionDate: null,
            weightEquivalent: 0
          })
        }
      })

      const allActivities = infraExpected.map(activity => {
        const itemFromActual = infraActual.find(
          ({ itemType }) => itemType === activity.itemType
        )
        activity.items.forEach((item, index) => {
          const hasActual = itemFromActual.items.find(actual => actual.name === item.name)
          if (!hasActual) {
            const start = index + 1
            itemFromActual.items.splice(start, 0, {
              name: item.name,
              planPeriodicArray: [],
              _id: `${item.name}${index}`
            })
          }
        })

        const combinedActivities = {
          _id: activity._id,
          itemType: activity.itemType,
          subTotal: activity.subTotal,
          actualStartDate: infraActual.find(({ itemType }) => itemType === activity.itemType).actualStartDate,
          actualCompletionDate: infraActual.find(({ itemType }) => itemType === activity.itemType).actualCompletionDate,
          expectedStartDate: activity.expectedStartDate,
          expectedCompletionDate: activity.expectedCompletionDate,
          weightEquivalent: activity.weightEquivalent,
          items: itemFromActual.items.map((item, index) => {
            const expected = activity.items.find(({ name }) => name === item.name) ||
             { name: item.name, planPeriodicArray: [], _id: `${item.name}${index}` }
            const actual = item
            expected.type = 'expected'
            actual.type = 'actual'
            return [
              expected,
              actual
            ]
          }).flat()
        }

        return combinedActivities
      })

      this.combinedActivities = allActivities

      this.$nextTick(function () {
        this.displaySCurve()
      })
    },
    displaySCurve () {
      const el = this.$refs['container-activities']
      this.sCurve.height = el && el.clientHeight
      this.sCurve.width = this.ganttChartData.headers.length * this.monthWidth

      this.$store.commit({
        type: 'lineItemBudget/set',
        showSCurve: true
      })
    },
    getCharDimensions () {
      if (this.$refs['gantt-chart-container']) {
        const {
          clientHeight,
          firstElementChild: { firstChild: activityHeader }
        } = this.$refs['gantt-chart-container']
        const monthsWidth = this.ganttChartData.headers.length * this.monthWidth
        const remainingSpace = 10
        const activityHeaderWidth = activityHeader.clientWidth + remainingSpace
        this.weekHeight = `${clientHeight}px`
        this.chartWidth = `${monthsWidth + activityHeaderWidth}px`
      }
    },
    disableActivityTooltip (name) {
      // Get the index of name parameter
      const activityIndex = this.$refs['activity-label-name'] &&
      this.$refs['activity-label-name'].findIndex(val => val.innerText === name)
      if (activityIndex > -1) {
        const scrollWidth = this.$refs['activity-label-name'][`${activityIndex}`].scrollWidth
        const clientWidth = this.$refs['activity-label-name'][`${activityIndex}`].clientWidth
        if (clientWidth && scrollWidth) {
          return !(scrollWidth > clientWidth)
        }
      }
    },
    addDatesInRowHeaders (ganttChartValue) {
      const isExpected = ganttChartValue === 'Expected'
      const displayBudgetArray = isExpected ? this.lineItemBudgetArray : this.actualExpensesArray
      const rowHeaderDates = displayBudgetArray.map(budget => {
        const { items, _id } = budget
        const expectedDates = isExpected ? this.getStartAndCompletionDates('expected', items) : {}
        const actualDates = isExpected ? {} : this.getStartAndCompletionDates('actual', items)

        return {
          expectedStartDate: expectedDates.startDate,
          expectedCompletionDate: expectedDates.completionDate,
          actualStartDate: actualDates.startDate,
          actualCompletionDate: actualDates.completionDate,
          _id
        }
      })

      this.$store.commit({
        type: 'lineItemBudget/ADD_DATES_TO_INFRA_ARRAY',
        arrayName: isExpected ? 'infraLineItemBudgetArray' : 'infraActualExpensesArray',
        rowHeaderDates
      })
    },
    sortDates (dateArr = [], dateName, fieldName = 'StartDate') {
      dateArr.sort((a, b) => {
        const aStartDate = a[`${dateName}${fieldName}`].toLowerCase()
        const bStartDate = b[`${dateName}${fieldName}`].toLowerCase()

        if (aStartDate < bStartDate) {
          return -1
        } else if (aStartDate > bStartDate) {
          return 1
        } else {
          return 0
        }
      })
    },
    getStartAndCompletionDates (dateName, items) {
      const itemsWithStartDate = items.filter(item => item[`${dateName}StartDate`])
      this.sortDates(itemsWithStartDate, dateName)

      const hasItems = itemsWithStartDate.length > 0

      const completionDates = [...itemsWithStartDate]
      this.sortDates(completionDates, dateName, 'CompletionDate')

      return {
        startDate: hasItems ? itemsWithStartDate[0][`${dateName}StartDate`] : null,
        completionDate: hasItems
          ? completionDates[`${completionDates.length - 1}`][`${dateName}CompletionDate`]
          : null
      }
    },
    getProjectStartOrCompletionDates (dateName, isStartDate = false) {
      const date = isStartDate ? 'StartDate' : 'CompletionDate'
      return this.projectState ? this.projectState[`${dateName}${date}`] : ''
    },
    getColumnHeaders (ganttChartValue) {
      const isExpected = ganttChartValue === 'Expected'
      const dateName = isExpected ? 'expected' : 'actual'
      const displayBudgetArray = isExpected ? this.lineItemBudgetArray : this.actualExpensesArray

      let additionalBudgetArrayStart = []
      let additionalBudgetArrayCompletion = []
      // Get the start and completion dates in lineItemBudgetArray if isExpectedAndActual
      if (this.isExpectedAndActual) {
        additionalBudgetArrayStart = this.getLineItemBudgetDates('expected', 'StartDate')
        additionalBudgetArrayCompletion = this.getLineItemBudgetDates('expected', 'CompletionDate')
      }

      // Get all start dates of the itemTypes
      let startDates = displayBudgetArray.filter(budget => budget[`${dateName}StartDate`])
      startDates = startDates.map(val => val[`${dateName}StartDate`])
      // Add the project start dates
      startDates.unshift(this.getProjectStartOrCompletionDates(dateName, 'StartDate'))
      startDates = startDates.filter(date => date)

      // Get all completion dates of the itemTypes
      let completionDates = displayBudgetArray.filter(budget => budget[`${dateName}CompletionDate`])
      completionDates = completionDates.map(val => val[`${dateName}CompletionDate`])
      // Add the project completion date
      completionDates.unshift(this.getProjectStartOrCompletionDates(dateName, 'CompletionDate'))
      completionDates = completionDates.filter(date => date)

      const combinedDates = [
        ...startDates,
        ...completionDates,
        ...additionalBudgetArrayStart,
        ...additionalBudgetArrayCompletion
      ]
      combinedDates.sort()
      const headers = []
      const months = this.$_ganttChart_getMonths()

      if (combinedDates.length > 0) {
        let firstColumnHeader = combinedDates[0]
        firstColumnHeader = firstColumnHeader.split('-')

        let lastColumnHeader = combinedDates[`${combinedDates.length - 1}`]
        lastColumnHeader = lastColumnHeader.split('-')

        const yearDifference = parseInt(lastColumnHeader[0]) - parseInt(firstColumnHeader[0]) - 1

        const startYearMonths = (this.monthsInAYear - parseInt(firstColumnHeader[1])) + 1
        const lastYearMonths = parseInt(lastColumnHeader[1])
        const sumOfMonths = (yearDifference * this.monthsInAYear) + (startYearMonths + lastYearMonths)

        const foundIndexFirstColumn = months.findIndex(({ number }) => {
          return number === firstColumnHeader[1]
        })
        const currentYear = parseInt(firstColumnHeader[0])

        for (let i = 0; i < sumOfMonths; i++) {
          let monthValue = {}

          // Year is the same as the first column header year
          if (foundIndexFirstColumn + i <= (this.monthsInAYear - 1)) {
            monthValue = {
              ...months[`${foundIndexFirstColumn + i}`],
              year: currentYear
            }
          } else {
            // Year is NOT the same as the first column header year
            const index = foundIndexFirstColumn + i - this.monthsInAYear
            monthValue = {
              ...months[`${index % this.monthsInAYear}`],
              year: currentYear + parseInt(index / this.monthsInAYear) + 1
            }
          }

          headers.push(monthValue)
        }
      }

      this.ganttChartData.headers = headers
      this.$store.commit('lineItemBudget/set', { infraGanttChartHeaders: headers })
    },
    getLineItemBudgetDates (name, dateType) {
      let additionalBudget = []
      additionalBudget = this.lineItemBudgetArray.filter(budget => budget[`${name}${dateType}`])
      additionalBudget = additionalBudget.map(val => val[`${name}${dateType}`])
      additionalBudget.unshift(this.getProjectStartOrCompletionDates(name, dateType))
      additionalBudget = additionalBudget.filter(date => date)
      return additionalBudget
    },
    addWeightEquivalentAndPlanPeriodic (ganttChartValue) {
      const labelContainer = {
        Expected: {
          arrayName: 'infraLineItemBudgetArray',
          dateName: 'expected'
        },
        Actual: {
          arrayName: 'infraActualExpensesArray',
          dateName: 'actual'
        },
        'Expected and Actual': {
          arrayName: ['infraLineItemBudgetArray', 'infraActualExpensesArray'],
          dateName: ['expected', 'actual']
        }
      }
      const grandTotalAmount = this.lineItemBudgetArray.reduce((acc, val) => {
        return acc + val.subTotal
      }, 0)

      this.$store.commit({
        type: 'lineItemBudget/ADD_WEIGHT_EQUIVALENT_AND_PLAN_PERIODIC',
        grandTotalAmount: grandTotalAmount,
        arrayName: labelContainer[`${ganttChartValue}`].arrayName,
        headers: this.ganttChartData.headers,
        monthWidth: this.monthWidth,
        weekWidth: this.weekWidth,
        dateName: labelContainer[`${ganttChartValue}`].dateName
      })
    },
    arrangeGanttChartData (ganttChartValue) {
      const isExpected = ganttChartValue === 'Expected'
      const isCombined = ganttChartValue === 'Expected and Actual'
      let displayBudgetArray = isExpected ? this.lineItemBudgetArray : this.actualExpensesArray

      if (isCombined) {
        this.combineExpectedAndActual()
        displayBudgetArray = this.combinedActivities
      }

      const reduce = displayBudgetArray.reduce((acc, val) => {
        acc.push({
          ...val,
          isHeader: true
        })

        acc = [
          ...acc,
          ...val.items
        ]
        return acc
      }, [])
      this.ganttChartData.activities = reduce
    },
    getPlanPeriodicAndPlanCumulative () {
      const headersWeekLength = this.ganttChartData.headers.length * 4
      const activities = this.ganttChartData.activities.filter(({ isHeader }) => !isHeader)

      const periodic = []
      const cumulative = []
      const actualPeriodic = []
      const actualCumulative = []

      for (let i = 0; i < headersWeekLength; i++) {
        const lastSum = cumulative[`${i - 1}`] || 0
        const lastSumActual = actualCumulative[`${i - 1}`] || 0
        const sum = activities.reduce((acc, val) => {
          let periodicValue = val.planPeriodicArray[`${i}`] || 0
          periodicValue = parseFloat(periodicValue.toFixed(2))
          // combined expected and actual items
          if (this.isExpectedAndActual && val.type === 'expected') {
            acc.expected += periodicValue
          } else if (this.isExpectedAndActual && val.type === 'actual') {
            acc.actual += periodicValue
          } else {
            // normal view
            acc += periodicValue
          }

          return acc
          // change reduce default value depending on what view is selected
        }, this.isExpectedAndActual ? { expected: 0, actual: 0 } : 0)

        if (this.isExpectedAndActual) {
          periodic.push(sum.expected)
          cumulative.push(sum.expected + lastSum)
          actualPeriodic.push(sum.actual)
          actualCumulative.push(sum.actual + lastSumActual)
        } else {
          periodic.push(sum)
          cumulative.push(sum + lastSum)
        }
      }

      this.ganttChartData.planPeriodic = periodic
      this.ganttChartData.planCumulative = cumulative
      this.ganttChartData.actualPlanPeriodic = actualPeriodic
      this.ganttChartData.actualPlanCumulative = actualCumulative
    },
    onGanttChartChange ($event) {
      this.ganttChartValue = $event
      this.displayOneTimeline($event)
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

  .border-right-gray {
    border-right: 1.5px solid #ECEDF3;
  }

  .border-left-gray {
    border-left: 1.5px solid #ECEDF3;
  }

  .activity__header {
    background-color: #e9ebf1;
    font-weight: bold;
  }

  .activity-label-name {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .tooltip-box {
    min-width: 100px;
    max-width: 300px;
    word-wrap: break-word;
  }

  .width-550 {
    min-width: 800px;
    max-width: 800px;
  }
</style>
