<!--
- File name: GanttChartExportButton.vue
-
- Program description:
- This component allows users
- to export the Gantt chart
- in PDF form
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
        @click="onExport()"
        v-on="on"
      >
        <v-icon>
          mdi-table-arrow-right
        </v-icon>
      </v-btn>
    </template>
    <span>
      Export {{ ganttChartValue.toLowerCase() }} Timeline
    </span>
  </v-tooltip>
</template>

<script>
import { mapGetters } from 'vuex'
import JSPDF from 'jspdf'
import moment from 'moment'
import ganttChartMixin from '../../mixins/ganttChart'
import { toDateString } from '@/utils/helpers'

export default {
  name: 'GanttChartExportButton',
  mixins: [
    ganttChartMixin
  ],
  data: () => ({
    lastDayOfWeek3: 21,
    weeksInAMonth: 4,
    defaultStyles: {
      fillColor: 'white',
      fontSize: 7
    },
    defaultLineWidth: 0.2

  }),
  computed: {
    ...mapGetters('project', {
      ganttChartData: 'getGanttChartData',
      ganttChartValue: 'getGanttChartValue',
      projectTitle: 'getProjectTitle'
    }),
    isChartExpectedAndActual () {
      return this.ganttChartValue === 'Expected and Actual'
    },
    fileName () {
      const fileName = `[PSHS_PMIS]_${this.ganttChartValue} Gantt Chart_${this.projectTitle}_as_of_${this.toDateString(new Date())}`
      return fileName
    }
  },
  methods: {
    toDateString,
    onExport () {
      if (this.isChartExpectedAndActual) {
        this.onExportGanttChartActualExpected()
      } else {
        this.onExportGanttChart()
      }
    },
    onExportGanttChart () {
      const headers = this.getHeaders()
      const secondHeaders = this.getSecondHeaders()

      const newBody = this.getBody()
      const autoTableData = this.getAutoTableData(headers, newBody)
      this.generateAutoTables(headers, secondHeaders, autoTableData)
    },
    generateAutoTables (headers, secondHeaders, autoTables) {
      const marginValue = 12.7
      const doc = new JSPDF({ orientation: 'l', unit: 'mm' })

      let finalY = marginValue

      for (const autoTable of autoTables) {
        const head = headers.filter((val, index) => (
          index === autoTable.firstMonthIndex ||
          index === autoTable.secondMonthIndex ||
          index === 0
        ))
        const secondHead = secondHeaders.filter((val, index) => {
          const secondMonthMonth = autoTable.secondMonth && autoTable.secondMonth.month
          const secondMonthYear = autoTable.secondMonth && autoTable.secondMonth.year

          return (
            [0, 1, 2].includes(index) ||
            ((
              val.month === autoTable.firstMonth.month &&
              val.year === autoTable.firstMonth.year
            ) ||
            (
              val.month === secondMonthMonth &&
              val.year === secondMonthYear
            ))
          )
        })

        doc.autoTable({
          head: [
            head,
            secondHead
          ],
          body: autoTable.body,
          margin: {
            top: marginValue,
            right: marginValue,
            bottom: marginValue,
            left: marginValue
          },
          tableLineWidth: this.defaultLineWidth,
          pageBreak: 'avoid',
          rowPageBreak: 'avoid',
          startY: finalY,
          didParseCell: (data) => {
            if (data.column.dataKey === 3 && data.section === 'body') {
              data.cell.styles = {
                ...data.cell.styles,
                lineWidth: {
                  left: this.defaultLineWidth
                }
              }
            }
          }
        })

        finalY = doc.lastAutoTable.finalY + marginValue
      }

      doc.save(this.fileName)
    },
    getAutoTableData (headers, body) {
      const numberOfAutotables = Math.ceil((headers.length - 1) / 2)
      const autoTables = []
      let currentHeaderIndex = 1

      // Separate the headers into two groups
      for (let i = 1; i <= numberOfAutotables; i++) {
        const isNoHeader = headers[`${currentHeaderIndex + 1}`] === undefined
        const firstMonth = headers[`${currentHeaderIndex}`]
        const secondMonth = headers[`${currentHeaderIndex + 1}`]

        autoTables.push({
          firstMonth: {
            headerColSpan: firstMonth.colSpan,
            month: firstMonth.month,
            year: firstMonth.year
          },
          firstMonthIndex: currentHeaderIndex,
          secondMonthIndex: currentHeaderIndex + 1,
          secondMonth: isNoHeader ? null : {
            headerColSpan: secondMonth.colSpan,
            month: secondMonth.month,
            year: secondMonth.year
          }
        })

        currentHeaderIndex += 2
      }

      for (let i = 0; i < numberOfAutotables; i++) {
        const { firstMonth, secondMonth } = autoTables[`${i}`]

        // Sets the project title
        // Sets the start date or expected date
        // Sets the completion date or actual date
        const autoTableBody = []

        for (const bod of body) {
          const bodyRow = [bod[0], bod[1], bod[2]]
          const getBody = (header) => {
            return bod.filter(({ month, year }) => month === header.month && year === header.year)
          }
          const firstMonthBody = getBody(firstMonth)
          const secondMonthBody = secondMonth ? getBody(secondMonth) : []

          bodyRow.push(
            ...firstMonthBody,
            ...secondMonthBody
          )

          autoTableBody.push(bodyRow)
        }

        autoTables[`${i}`].body = autoTableBody
      }

      return autoTables
    },
    getHeaders () {
      const headers = this.ganttChartData.headers || []
      const newHeaders = headers.reduce((acc, val) => {
        acc.push({
          content: `${val.month} ${val.year}`,
          colSpan: val.days,
          styles: {
            halign: 'center',
            fillColor: '#F8F0F2',
            textColor: 'black',
            lineWidth: this.defaultLineWidth
          },
          ...val
        })

        return acc
      }, [])

      newHeaders.unshift({
        content: this.projectTitle,
        colSpan: 3,
        styles: {
          fillColor: 'white',
          textColor: 'black',
          lineWidth: this.defaultLineWidth
        }
      })

      return newHeaders
    },
    getSecondHeaders () {
      const headers = this.ganttChartData.headers || []
      const styles = {
        ...this.defaultStyles,
        textColor: 'black'
      }
      const secondHeaders = headers.reduce((acc, val) => {
        for (let i = 0; i < 4; i++) {
          acc.push(
            {
              content: `Week ${i + 1}`,
              colSpan: i === 3 ? val.days - this.lastDayOfWeek3 : 7,
              styles: {
                ...styles,
                halign: 'center',
                lineWidth: {
                  left: this.defaultLineWidth,
                  right: this.defaultLineWidth
                }
              },
              ...val
            }
          )
        }
        return acc
      }, [])

      secondHeaders.unshift(
        {
          content: 'Task Name',
          colSpan: 1,
          styles: {
            ...styles,
            fillColor: '#e9ebf1',
            lineWidth: {
              left: this.defaultLineWidth
            }
          }
        },
        {
          content: 'Start Date',
          colSpan: 1,
          styles: {
            ...styles,
            fillColor: '#e9ebf1'
          }
        },
        {
          content: 'Completion Date',
          colSpan: 1,
          styles: {
            ...styles,
            fillColor: '#e9ebf1'
          }
        }
      )

      return secondHeaders
    },
    getBody () {
      const tasks = this.ganttChartData.tasks || []
      const headers = this.ganttChartData.headers || []
      const weekWidth = 50 // Based on GanttChart component data.weekWidth
      const body = []

      for (const task of tasks) {
        const taskRow = [
          {
            content: task.title,
            colSpan: 1,
            styles: this.defaultStyles
          },
          {
            content: task.startDate || '',
            colSpan: 1,
            styles: this.defaultStyles
          },
          {
            content: task.completionDate || '',
            colSpan: 1,
            styles: this.defaultStyles
          }
        ]
        let remainingOffset = task.offsetStart
        let remainingValue = task.value

        for (const header of headers) {
          for (let i = 1; i <= this.weeksInAMonth; i++) {
            const colSpan = i === 4 ? header.days - this.lastDayOfWeek3 : 7
            const minColumn = 4
            const oneColSpanWidth = weekWidth / colSpan

            for (let col = 1; col <= colSpan; col++) {
              const isOffset = remainingOffset > minColumn
              let fillColor = 'white'
              let lineWidth = {
                left: 0,
                right: 0
              }

              if (isOffset) {
                remainingOffset -= oneColSpanWidth

                if (col === 1 || col === colSpan) {
                  lineWidth = {
                    left: col === 1 ? this.defaultLineWidth : 0,
                    right: col === 1 ? 0 : this.defaultLineWidth
                  }
                }
              } else if (
                (remainingOffset !== 0 && remainingOffset < minColumn) ||
                remainingValue > minColumn
              ) {
                remainingOffset = 0
                fillColor = task.backgroundColor

                if (col === 1 || col === colSpan) {
                  if (col === 1) {
                    lineWidth = {
                      left: remainingValue === task.value ? this.defaultLineWidth : 0,
                      right: 0
                    }
                  } else {
                    lineWidth = {
                      left: 0,
                      right: remainingValue < 4 ? this.defaultLineWidth : 0
                    }
                  }
                }

                remainingValue -= oneColSpanWidth
              } else {
                remainingOffset = 0
                remainingValue = 0

                if (col === 1 || col === colSpan) {
                  lineWidth = {
                    left: col === 1 ? this.defaultLineWidth : 0,
                    right: col === 1 ? 0 : this.defaultLineWidth
                  }
                }
              }

              taskRow.push({
                content: '',
                colSpan: 1,
                styles: {
                  ...this.defaultStyles,
                  fillColor,
                  lineWidth
                },
                ...header
              })
            }
          }
        }

        body.push(taskRow)
      }

      return body
    },
    // Export for gantt chart expected and actual
    onExportGanttChartActualExpected () {
      const doc = new JSPDF({ orientation: 'l', unit: 'mm' })
      const marginValue = 12.7

      const headersAndSubHeaders = this.getHeadersData()
      for (const { headers, subHeaders } of headersAndSubHeaders) {
        const body = this.getBodyData(headers, subHeaders)
        const { tableWidth, columnStyles } = this.getColumnStyle(subHeaders)
        doc.autoTable({
          head: [
            headers,
            subHeaders
          ],
          body,
          margin: {
            top: marginValue,
            right: marginValue,
            bottom: marginValue,
            left: marginValue
          },
          columnStyles,
          tableLineWidth: this.defaultLineWidth,
          tableWidth,
          horizontalPageBreak: true,
          horizontalPageBreakRepeat: 0
        })
      }

      doc.save(this.fileName)
    },
    getHeadersData () {
      const headers = []
      let headerPerTable = {
        headers: [],
        subHeaders: []
      }
      const chartDataHeaders = this.ganttChartData.headers
      let index = 0

      for (const header of chartDataHeaders) {
        const isLastHeader = index === chartDataHeaders.length - 1
        const isHeaderCountEven = (index + 1) % 2 === 0
        const { month, year, days } = header

        const lineWidth = {
          bottom: this.defaultLineWidth,
          right: this.defaultLineWidth
        }
        const styles = {
          lineWidth,
          halign: 'center',
          valign: 'middle',
          textColor: 'black',
          fontSize: 12
        }

        const headerTitlePerTable = {
          content: this.projectTitle,
          colSpan: 3,
          styles: {
            ...styles,
            fillColor: 'white'
          }
        }

        if (!isHeaderCountEven) {
          headerPerTable.headers.push(headerTitlePerTable)
        }

        const content = `${month} ${year}`
        const headerData = {
          content,
          colSpan: days,
          styles: {
            ...styles,
            fillColor: '#F8F0F2'
          }
        }
        headerPerTable.headers.push(headerData)

        if (isHeaderCountEven || isLastHeader) {
          headerPerTable.subHeaders = this.getSubHeadersData(headerPerTable.headers)
          headers.push(headerPerTable)
          headerPerTable = {
            headers: [],
            subHeaders: []
          }
        }

        index++
      }

      return headers
    },
    getSubHeadersData (headers) {
      let styles = { halign: 'center', fillColor: '#e9ebf1', textColor: 'black', fontSize: 7 }
      const lineWidth = { right: this.defaultLineWidth }
      const subHeaders = [
        { content: 'Task Name', colSpan: 1, styles },
        { content: 'Expected Date', colSpan: 1, styles },
        { content: 'Actual Date', colSpan: 1, styles: { ...styles, lineWidth } }
      ]

      styles = { ...styles, fillColor: 'white', lineWidth }
      for (const { colSpan } of headers.slice(1)) {
        const days = colSpan
        const numberOfDaysPerWeek = 7
        const numberOfDaysLastWeekOfAMonth = days - (numberOfDaysPerWeek * 3)
        subHeaders.push(
          { content: 'Week 1', colSpan: numberOfDaysPerWeek, styles },
          { content: 'Week 2', colSpan: numberOfDaysPerWeek, styles },
          { content: 'Week 3', colSpan: numberOfDaysPerWeek, styles },
          { content: 'Week 4', colSpan: numberOfDaysLastWeekOfAMonth, styles }
        )
      }

      return subHeaders
    },
    getBodyData (headers, subHeaders) {
      const body = []
      const { tasks } = this.ganttChartData

      for (const task of tasks) {
        const rowData = this.getRowData(task, headers, subHeaders)
        body.push(rowData)
      }

      return body
    },
    getRowData (task, headers) {
      const {
        actualStartDate,
        actualCompletionDate,
        expectedStartDate,
        expectedCompletionDate
      } = task

      const expectedDate = `${expectedStartDate || ''} ${expectedCompletionDate || ''}`
      const actualDate = `${actualStartDate || ''} ${actualCompletionDate || ''}`
      const styles = { fillColor: 'white', fontSize: 7 }
      const lineWidth = { right: this.defaultLineWidth }

      const rowData = [
        { content: task.title, colSpan: 1, styles },
        { content: expectedDate, colSpan: 1, styles },
        { content: actualDate, colSpan: 1, styles: { ...styles, lineWidth } }
      ]

      const dates = headers.slice(1)

      for (const date of dates) {
        let month = date.content.split(' ')[0]
        month = this.getMonthNumber(month)
        const year = date.content.split(' ')[1]
        const days = date.colSpan

        for (let i = 1; i <= days; i++) {
          const day = moment(`${year}-${month}-${i.toString().padStart(2, 0)}`)
          const isUnderExpected = day.isBetween(expectedStartDate, expectedCompletionDate || moment(new Date()), undefined, '[]')
          const isUnderActual = day.isBetween(actualStartDate, actualCompletionDate || moment(new Date()), undefined, '[]')

          const color = {
            combined: '#e3c9f2',
            expected: '#DAECFF',
            actual: '#CAF4EF',
            overdue: '#FFC6C6'
          }
          const lineWidth = { right: this.defaultLineWidth }

          let data
          if (isUnderExpected && isUnderActual) {
            data = { content: '', colSpan: 1, styles: { fillColor: color.combined } }
          } else
          if (isUnderExpected) {
            data = { content: '', colSpan: 1, styles: { fillColor: color.expected } }
          } else
          if (isUnderActual) {
            const isOverDue = day.isAfter(expectedCompletionDate || moment(new Date()))
            if (isOverDue) {
              data = { content: '', colSpan: 1, styles: { fillColor: color.overdue } }
            } else {
              data = { content: '', colSpan: 1, styles: { fillColor: color.actual } }
            }
          } else {
            data = { content: '', colSpan: 1, styles: { fillColor: 'white' } }
          }

          const isLastDayOfMonth = i === days
          const isLastDayOfWeek = i <= 21 && i % 7 === 0
          if (isLastDayOfMonth || isLastDayOfWeek) {
            if (data.styles.fillColor === 'white') {
              data.styles.lineWidth = lineWidth
            }
          }

          rowData.push(data)
        }
      }

      return rowData
    },
    getMonthNumber (month) {
      const months = this.$_ganttChart_getMonths()
      const { number } = months.find(monthItem => monthItem.name === month)

      return number
    },
    getColumnStyle (subHeaders) {
      const columnStyles = []
      let totalCellWidth = 0

      for (let subHeaderIndex = 0; subHeaderIndex < subHeaders.length; subHeaderIndex++) {
        const { content, colSpan } = subHeaders[`${subHeaderIndex}`]

        for (let colSpanIndex = 0; colSpanIndex < colSpan; colSpanIndex++) {
          const isTitle = ['Task Name', 'Expected Date', 'Actual Date'].includes(content)
          const cellWidth = isTitle ? 25 : 3.1
          columnStyles.push({ cellWidth })
          totalCellWidth += cellWidth
        }
      }

      return {
        columnStyles,
        tableWidth: totalCellWidth
      }
    }
  }
}
</script>
