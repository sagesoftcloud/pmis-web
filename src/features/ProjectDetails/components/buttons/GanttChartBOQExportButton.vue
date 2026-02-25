<!--
- File name: GanttChartBOQExportButton.vue
-
- Program description:
- This component allows users
- to export the Gantt chart
- for infrastructure projects in PDF form
-->

<template>
  <v-tooltip bottom>
    <template v-slot:activator="{ on, attrs }">
      <v-btn
        class="mt-4 mx-2"
        color="#4C5F7A"
        dark
        fab
        small
        v-bind="attrs"
        @click="exportGanttChart"
        v-on="on"
      >
        <v-icon>
          mdi-table-arrow-right
        </v-icon>
      </v-btn>
    </template>
    <span>
      Export {{ ganttChartValue.toLowerCase() }} timeline
    </span>
  </v-tooltip>
</template>

<script>
import { mapGetters } from 'vuex'
import { utils, writeFile } from 'xlsx-js-style'
import { toDateString, capitalize } from '@/utils/helpers'

export default {
  name: 'GanttChartBOQExportButton',
  props: {
    ganttChartData: {
      type: Object,
      default: null
    },
    ganttChartValue: {
      type: String,
      default: null
    }
  },
  computed: {
    ...mapGetters('project', {
      projectState: 'getAllState'
    })
  },
  methods: {
    toDateString,
    capitalize,
    exportGanttChart () {
      /**
       * For cell objects
       * sheet.js variables
       * v = raw value
       * t = for type : s for text
       * s = for style
       *
       * For cell ranges
        * s = START
        * e = END
        * r = ROW
        * c = COLUMN
       */

      // Set variables
      const {
        activities: ganttChartActivities, headers: ganttChartHeaders,
        planCumulative: ganttChartPlanCumulative, planPeriodic: ganttChartPlanPeriodic,
        actualPlanCumulative: actualGanttChartPlanCumulative, actualPlanPeriodic: actualGanttChartPlanPeriodic
      } = this.ganttChartData

      const {
        title, expectedStartDate, expectedCompletionDate,
        actualStartDate, actualCompletionDate
      } = this.projectState

      // HEADERS
      const monthHeaders = []
      ganttChartHeaders.forEach(({ name, year }) => {
        monthHeaders.push(
          {
            v: `${name} ${year}`,
            t: 's',
            s: {
              font: { bold: true },
              alignment: {
                horizontal: 'center'
              }
            }
          },
          '', '', ''
        )
      })

      // Set Merged cells  properties for month headers
      const mergeMonths = []
      let initialColumn = 5
      const monthColumns = 4
      const additionalColumns = 3
      for (let i = 0; i < ganttChartHeaders.length; i++) {
        mergeMonths.push({
          s: { r: 0, c: initialColumn },
          e: { r: 0, c: initialColumn + additionalColumns }
        })
        initialColumn += monthColumns
      }

      const expectedStartDateStr = `\nStart Date: ${expectedStartDate}`
      const expectedCompletionDateStr = `\nExpected Completion Date: ${expectedCompletionDate}`
      const expectedStartAndCompletionDate = `${title}${expectedStartDateStr}${expectedCompletionDateStr}`

      const actualStartDateStr = `Actual Start Date: ${actualStartDate}`
      const actualCompletionDateStr = `\nActual Completion Date: ${actualCompletionDate}`
      const actualStartAndCompletionDate = `${actualStartDateStr}${actualCompletionDateStr}`

      // Array of arrays to sheet's A1
      // This is the initial content of the sheet
      const headerSpacer = ['', '', '']
      const worksheet = utils.aoa_to_sheet([[
        {
          v: expectedStartAndCompletionDate,
          t: 's',
          s: { alignment: { wrapText: true } }
        },
        {
          v: actualStartAndCompletionDate,
          t: 's',
          s: { alignment: { wrapText: true } }
        },
        ...headerSpacer,
        ...monthHeaders
      ]], { origin: 'A1' })

      // Add merged cell properties after worksheet creation
      if (!worksheet['!merges']) {
        worksheet['!merges'] = []
        worksheet['!merges'].push(...mergeMonths)
      }
      // Set column widths
      worksheet['!cols'] = [
        { wch: 40 }, // column 1
        { wch: 40 }, // column 2
        { wch: 40 }, // column 3
        { wch: 40 }, // column 4
        { wch: 15 }, // column 5
        { wch: 20 } // column 6
      ]
      // Set row height
      worksheet['!rows'] = [
        { hpt: 50 }, // row 1
        { hpt: 30 } //  row 2
      ]

      // Array of arrays to sheet's A2
      // add week headers eg. Week 1, Week 2, Week 3, Week 4
      const weekHeaders = []
      for (let i = 0; i < ganttChartHeaders.length; i++) {
        for (let i = 0; i < 4; i++) {
          weekHeaders.push(`Week ${i + 1}`)
        }
      }
      const formatChartHeaders = (value) => {
        const borderStyle = {
          style: 'thin',
          color: { rgb: '000000' }
        }
        return {
          v: value,
          t: 's',
          s: {
            border: {
              right: borderStyle,
              left: borderStyle,
              top: borderStyle,
              bottom: borderStyle
            }
          }
        }
      }
      const chartHeadersAoa = [
        [
          'Item Type',
          'Item Name',
          'Start Date',
          'Completion Date',
          'Weight Equivalent',
          'Total',
          ...weekHeaders]
          .map(val => formatChartHeaders(val))
      ]

      // BODY
      const getActivityValues = ({ planPeriodicArray, type = '' }) => {
        const ganttChartBarColors = {
          Expected: {
            background: 'CAF4EF',
            border: '548E87'
          },
          Actual: {
            background: 'DAECFF',
            border: '639CD9'
          }
        }
        const borderStyle = {
          style: 'thin',
          color: {
            rgb: this.ganttChartValue !== 'Expected and Actual'
              ? ganttChartBarColors[this.ganttChartValue].border
              : type && ganttChartBarColors[`${capitalize(type)}`].border
          }
        }
        return planPeriodicArray.reduce((acc, curr, index) => {
          acc[`${index + 1} week item`] = curr > 0 ? {
            v: curr / 100,
            t: 'n',
            z: '0.00%',
            s: {
              fill: {
                fgColor: {
                  rgb: this.ganttChartValue !== 'Expected and Actual'
                    ? ganttChartBarColors[this.ganttChartValue].background
                    : ganttChartBarColors[`${capitalize(type)}`].background
                }
              },
              border: {
                right: borderStyle,
                left: borderStyle,
                top: borderStyle,
                bottom: borderStyle
              }
            }
          } : ''
          return acc
        }, {})
      }

      // Arrange data for xlsx sheet
      const ganttChartDataArray = [...ganttChartActivities].filter(value => !value.isHeader).map((value) => {
        const expectedOrActualStartDate = (value.expectedStartDate || value.actualStartDate)
        const expectedOrActualCompletionDate = (value.expectedCompletionDate || value.actualCompletionDate)
        return {
          'Item Type': this.ganttChartValue !== 'Expected and Actual' ? value.itemType
            : value.type === 'expected' ? value.itemType : '',
          'Item Name': this.ganttChartValue !== 'Expected and Actual' ? value.name
            : value.type === 'expected' ? value.name : '',
          'Start Date': expectedOrActualStartDate,
          'Completion Date': expectedOrActualCompletionDate,
          'Weight Equivalent': value.weightEquivalent ? `${value.weightEquivalent}%` : '',
          Total: value.total,
          ...getActivityValues(!value.isHeader
            ? { planPeriodicArray: value.planPeriodicArray, type: value.type || '' }
            : { planPeriodicArray: [], type: '' })
        }
      })

      // Arrange Plan Periodic and Plan Cumulative
      const formatPeriodicAndCumulative = (toFormat) => toFormat.map(value => (
        {
          v: value / 100,
          t: 'n',
          z: '0.00%'
        }
      ))
      // const formatPeriodicAndCumulative = (toFormat) => toFormat.map(value => `${value.toFixed(2)}%`)
      const periodicCumulativeSpacers = ['', '', '', '', '']
      const periodicAndCumulativeAoa = [
        [
          ...periodicCumulativeSpacers,
          'PLAN PERIODIC',
          ...formatPeriodicAndCumulative(ganttChartPlanPeriodic)
        ],
        [
          ...periodicCumulativeSpacers,
          'PLAN CUMULATIVE',
          ...formatPeriodicAndCumulative(ganttChartPlanCumulative)
        ]
      ]
      if (this.ganttChartValue === 'Expected and Actual') {
        periodicAndCumulativeAoa.push(
          [],
          [
            ...periodicCumulativeSpacers,
            'ACTUAL PLAN PERIODIC',
            ...formatPeriodicAndCumulative(actualGanttChartPlanPeriodic)
          ],
          [
            ...periodicCumulativeSpacers,
            'ACTUAL PLAN CUMULATIVE',
            ...formatPeriodicAndCumulative(actualGanttChartPlanCumulative)
          ]
        )
      }

      // Add second headers below the initial content
      utils.sheet_add_aoa(worksheet, chartHeadersAoa, { origin: 'A2' })
      // Add Json data to the third row
      utils.sheet_add_json(worksheet, ganttChartDataArray, { origin: 'A3', skipHeader: true })
      // Add Plan Periodic and plan cumulative to the bottom of the chart
      utils.sheet_add_aoa(worksheet, periodicAndCumulativeAoa, { origin: -1 })

      // Create New Workbook
      const workBook = utils.book_new()
      // Add worksheet to workbook
      utils.book_append_sheet(workBook, worksheet, `${this.ganttChartValue}_Timeline`)
      // Export to excel file
      const fileName = `[PSHS_PMIS]_${title}_${this.ganttChartValue}_Timeline_as_of_${this.toDateString(new Date())}`
      writeFile(workBook, `${fileName}.xlsx`)
    }
  }
}
</script>
