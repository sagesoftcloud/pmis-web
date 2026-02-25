<!--
- File name: ExportActualExpensesBtn.vue
-
- Program description:
- This button component lets you download the
- table of actual expenses in either
- PDF or CSV file format
-->

<template>
  <v-menu offset-y>
    <template v-slot:activator="{ on, attrs }">
      <v-btn
        color="primary"
        class="white--text text-capitalize ml-3"
        :disabled="isActualExpensesEmpty"
        v-bind="attrs"
        v-on="on"
      >
        Export Expenses
      </v-btn>
    </template>
    <v-list>
      <v-list-item
        link
        @click="onExportPdf"
      >
        <v-list-item-title>
          Export to PDF
        </v-list-item-title>
      </v-list-item>
      <v-list-item
        link
        @click="onExportCsv"
      >
        <v-list-item-title>
          Export to CSV
        </v-list-item-title>
      </v-list-item>
    </v-list>
  </v-menu>
</template>

<script>
import JSPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { mapGetters } from 'vuex'
import { mapFields } from 'vuex-map-fields'
import { monthName, formatNumberWithCommas, toPercentage } from '@/utils/helpers'
import { downloadCsv } from '../../../Reports/reportHelper'

export default {
  name: 'ExportActualExpensesBtn',
  props: {
    budgetArray: {
      type: Array,
      default: () => []
    }
  },
  data: () => ({
    totalValues: [
      { name: 'grandTotal', valToReduce: 'total' },
      { name: 'weightTotal', valToReduce: 'weight' },
      { name: 'actualAccompTotal', valToReduce: 'actualAccomp' },
      { name: 'accompAmountTotal', valToReduce: 'accompAmount' }
    ]
  }),
  computed: {
    ...mapGetters('project', {
      project: 'getAllState'
    }),
    ...mapFields('lineItemBudget', {
      lineItemBudgetArray: 'lineItemBudgetArray',
      isLineItemBudget: 'isLineItemBudget',
      isBOQ: 'isBOQ'
    }),
    isActualExpensesEmpty () {
      return this.budgetArray.length <= 0
    },
    tableHeaders () {
      const defaultHeaders = [
        'Item Name',
        'Quantity',
        'Unit',
        'Amount',
        'Total'
      ]

      if (this.isBOQ) {
        defaultHeaders.push(
          'Actual Start Date',
          'Actual Completion Date'
        )
      }
      const infraHeaders = [
        'Weight Equivalent / Actual Accomp %',
        'Previous Accomp %',
        'This Period %',
        'Accomp to Date %',
        'Accomplishment Amount'
      ]
      return this.isBOQ ? [...defaultHeaders, ...infraHeaders] : defaultHeaders
    },
    docHeaders () {
      return [
        ['STATEMENT OF WORK ACCOMPLISHMENT'],
        [`${this.project.title}`],
        [`${this.currentDate}`]
      ]
    },
    grandTotalAmount () {
      return this.lineItemBudgetArray.reduce((acc, val) => {
        if (!val.isHeader) {
          const amount = this.isBOQ ? val.quantity * val.amount : (val.otherFund + val.pshsFund)
          acc += amount
        }
        return acc
      }, 0)
    },
    totalsRow () {
      const styles = {
        textColor: 'black',
        lineWidth: {
          top: 0.1
        },
        lineColor: 'black',
        fontSize: 8,
        cellPadding: 5,
        fontStyle: 'bold',
        halign: 'center'
      }

      const totalsArr = [
        { content: 'TOTAL:', idx: this.isBOQ ? 2 : 3 },
        { content: formatNumberWithCommas(this.totals.grandTotal, true), idx: 4 },
        { content: `${toPercentage(this.totals.weightTotal)} / ${toPercentage(this.totals.actualAccompTotal)}`, idx: 7 },
        { content: formatNumberWithCommas(this.totals.accompAmountTotal, true), idx: 11 }
      ]

      const rowLength = this.tableHeaders.length
      return new Array(rowLength).fill('').map((item, idx) => {
        const foundItem = totalsArr.find(totalItem => totalItem.idx === idx)
        return {
          content: foundItem ? foundItem.content : '',
          styles
        }
      })
    },
    tableData () {
      const boqItems = this.budgetArray.map(item => {
        const { quantity, previousQuantity = 0, actualExpenses, itemName } = item
        const total = this.isBOQ ? quantity * actualExpenses : actualExpenses
        const actualItem = this.lineItemBudgetArray.find(item => item.itemName === itemName)
        const weight = actualItem ? (total / this.grandTotalAmount) : 0
        const accompToDate = actualItem ? (quantity / actualItem.quantity) : 1
        const accompAmount = accompToDate * total
        const actualAccomp = accompToDate * (total / this.grandTotalAmount)
        const previousAccomp = actualItem ? (previousQuantity / actualItem.quantity) : 0
        const thisPeriodPercent = actualItem ? accompToDate - previousAccomp : 1

        return {
          ...item,
          weightFormatted: `${(weight > 0) ? toPercentage(weight) : 'N/A'} / ${toPercentage(actualAccomp)}`,
          accompToDate,
          weight,
          accompAmount,
          actualAccomp,
          previousAccomp,
          thisPeriodPercent,
          total
        }
      })

      const tableItems = this.isBOQ ? boqItems : this.budgetArray
      const sortedTableItems = tableItems.sort((item1, item2) => item1.itemType.name.localeCompare(item2.itemType.name))
      return sortedTableItems
    },
    currentDate () {
      return this.formatDate(new Date())
    },
    totals () {
      const reduceTotal = val => this.tableData.reduce((acc, current) => acc + current[`${val}`], 0)
      return this.totalValues.reduce((acc, item) => {
        acc[item.name] = reduceTotal(item.valToReduce)
        return acc
      }, {})
    }
  },
  methods: {
    onExportCsv () {
      // downloads the actual expenses table in CSV format
      const fileName = `[PSHS_PMIS]Actual_Expenses_${this.project.title}_as_of_${this.currentDate}`
      const contents = (data) => {
        if (data.isTotalRow) {
          return [data.text, data.total]
        }

        const defaultData = [
          data.itemName || 'N/A',
          data.quantity || 'N/A',
          data.unit || 'N/A',
          data.actualExpenses || 'N/A',
          data.total || 'N/A'
        ]

        if (this.isBOQ) {
          defaultData.push(
            data.expectedStartDate || 'N/A',
            data.expectedCompletionDate || 'N/A'
          )
        }

        const infraData = [
          data.weightFormatted || '0% / 0%',
          data.previousAccomp ? toPercentage(data.previousAccomp) : '0%',
          data.thisPeriodPercent ? toPercentage(data.thisPeriodPercent) : '0%',
          data.accompToDate ? toPercentage(data.accompToDate) : '0%',
          data.accompAmount || 0
        ]

        return this.isBOQ ? [...defaultData, ...infraData] : defaultData
      }
      const headers = [...this.docHeaders, this.tableHeaders]
      const options = {
        fileName,
        headers,
        contents
      }
      downloadCsv(this.computedTableData(), options)
    },
    computedTableData () {
      const total = this.tableData.reduce((acc, curr) => {
        acc += isNaN(curr.total) ? 0 : parseFloat(curr.total)
        return acc
      }, 0)
      const totalRow = { text: 'Total', total: total, isTotalRow: true }
      return [...this.tableData, totalRow]
    },
    onExportPdf () {
      // downloads the actual expenses table in CSV format
      const doc = new JSPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: [216, 343],
        putOnlyUsedFonts: false,
        pageSplit: true
      })

      const totalPagesExp = '{total_pages_count_string}'
      const addPageNumber = this.addPageNumber

      this.setHeader(doc)

      this.setActualExpensesTable(doc, addPageNumber, totalPagesExp)

      if (this.isBOQ) {
        this.setSignatories(doc, addPageNumber, totalPagesExp)
      }

      if (typeof doc.putTotalPages === 'function') {
        doc.putTotalPages(totalPagesExp)
      }

      const fileName = `[PSHS_PMIS]Actual_Expenses_${this.project.title}_as_of_${this.currentDate}.pdf`
      doc.save(fileName)
    },
    setHeader (doc) {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.text('STATEMENT OF WORK ACCOMPLISHMENT', 10, 13)
      doc.text(`${this.project.title}`, 10, 17)
      doc.text(`${this.currentDate}`, 10, 21)
    },
    setActualExpensesTable (doc, addPageNumber, totalPagesExp) {
      // Arranges the expenses table for rendering
      const defaultHeadStyles = {
        lineWidth: 0.1,
        fillColor: 'white',
        lineColor: 'black',
        textColor: 'black',
        cellPadding: { top: 3, left: 1, right: 1, bottom: 3 },
        overflow: 'linebreak',
        fontSize: 7,
        fontStyle: 'bold',
        valign: 'middle',
        halign: 'center',
        margin: {
          top: 0,
          left: 10,
          right: 10,
          bottom: 0
        }
      }

      const head = [
        this.tableHeaders.map(content => {
          const styles = { ...defaultHeadStyles }

          const headerContainer = {
            'Actual Start Date': 26,
            'Actual Completion Date': 26,
            'Item Name': 40
          }

          styles.cellWidth = headerContainer[`${content}`] || 'auto'

          return {
            content,
            styles
          }
        })
      ]

      const defaultColumns = ['itemName', 'quantity', 'unit', 'actualExpenses', 'total', 'expectedStartDate', 'expectedCompletionDate']
      const inFraColumns = ['weightFormatted', 'previousAccomp', 'thisPeriodPercent', 'accompToDate', 'accompAmount']
      const columns = this.isBOQ ? [...defaultColumns, ...inFraColumns] : defaultColumns

      const body = this.arrangeData(this.tableData, columns, 'actual expenses')
      body.push(this.totalsRow)

      autoTable(doc, {
        head,
        body,
        margin: {
          top: 30,
          left: 10,
          right: 10,
          bottom: 0
        },
        theme: 'grid',
        didDrawPage: function (data) {
          addPageNumber(doc, totalPagesExp)
        }
      })
    },
    setSignatories (doc, addPageNumber, totalPagesExp) {
      // renders a row of signatories below the table
      const ownerProjectEngineer = this.project.createdBy ? this.project.createdBy.name : ''
      const { campus: { fadChief, director } } = this.project
      const styles = {
        textColor: 'black',
        fontSize: 8,
        cellPadding: { top: 0, bottom: 0.5, left: 0, right: 0 }
      }
      const columnStyles = {
        0: 150,
        1: 150,
        2: 150
      }
      const emptyRow = [{ content: '', styles, colSpan: 3 }]
      const body = [
        [{ content: 'Prepared By:', styles, colSpan: 1 }, { content: 'Approved By:', styles, colSpan: 1 }, { content: 'Noted By:', styles, colSpan: 1 }],
        emptyRow,
        emptyRow,
        [{ content: ownerProjectEngineer, styles: { ...styles, fontStyle: 'bold' }, colSpan: 1 }, { content: fadChief || '', styles: { ...styles, fontStyle: 'bold' }, colSpan: 1 }, { content: director || '', styles: { ...styles, fontStyle: 'bold' }, colSpan: 1 }],
        [{ content: 'Project Engineer', styles, colSpan: 1 }, { content: 'FAD Chief', styles, colSpan: 1 }, { content: 'Executive Director', styles, colSpan: 1 }]
      ]
      autoTable(doc, {
        body,
        margin: {
          top: 30,
          left: 10,
          right: 10,
          bottom: 0
        },
        columnStyles,
        theme: 'plain',
        didDrawPage: function (data) {
          addPageNumber(doc, totalPagesExp)
        }
      })
    },
    arrangeData (data, columns, table) {
      // arranges an array of objects into table form, while formatting numeric, percentage, and date values
      const rightAlignedColumns = []
      const leftAlignColumns = []
      const isActualExpenses = table === 'actual expenses'
      const numericFields = ['quantity', 'actualExpenses', 'total', 'accompAmount']
      const fieldsWithPercentage = ['accompToDate', 'thisPeriodPercent', 'previousAccomp']
      const dateFields = ['expectedStartDate', 'expectedCompletionDate']
      const defaultValueZero = []
      return data.map((item) => {
        return columns.map((column) => {
          let content = null

          if (!item[`${column}`]) {
            if (defaultValueZero.includes(column)) {
              content = '0'
            } else {
              content = ''
            }
          } else
          if (numericFields.includes(column)) {
            content = formatNumberWithCommas(item[`${column}`], true)
          } else
          if (dateFields.includes(column)) {
            content = this.formatDate(item[`${column}`])
          } else {
            content = item[`${column}`]
          }

          if (item[`${column}`] !== '' && fieldsWithPercentage.includes(column)) {
            content = toPercentage(item[`${column}`])
          }

          const halign = isActualExpenses && column === 'remarks' ? 'center'
            : rightAlignedColumns.includes(column) ? 'right'
              : leftAlignColumns.includes(column) ? 'left'
                : 'center'
          const styles = { lineWidth: 0.1, lineColor: 'black', textColor: 'black', fontSize: 7, cellPadding: 1, halign }
          return { content, styles }
        })
      })
    },
    formatDate (date) {
      const d = new Date(date)
      return `${d.getDate()}-${monthName(d.getMonth()).slice(0, 3)}-${d.getFullYear()}`
    },
    addPageNumber (doc, totalPagesExp) {
      // adds a page number at the bottom right of the page
      let str = 'Page ' + doc.internal.getNumberOfPages()
      if (typeof doc.putTotalPages === 'function') {
        str = str + ' of ' + totalPagesExp
      }
      doc.setFontSize(8)
      const pageSize = doc.internal.pageSize
      const pageWidth = pageSize.getWidth()
      const pageHeight = pageSize.height ? pageSize.height : pageSize.getHeight()
      doc.text(str, pageWidth + 30, pageHeight - 5, { align: 'right' })
    }
  }
}
</script>
