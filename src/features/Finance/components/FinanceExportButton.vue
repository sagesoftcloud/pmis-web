<!--
- File name: FinanceExportButton.vue
-
- Program description:
- This component allows users
- to export the Finance data
- as an Excel spreadsheet
-->

<template>
  <v-menu offset-y>
    <template v-slot:activator="{ on, attrs }">
      <v-btn
        class="mt-4 mx-2"
        color="#4C5F7A"
        dark
        fab
        small
        v-bind="attrs"
        v-on="on"
      >
        <v-icon>
          mdi-table-arrow-right
        </v-icon>
      </v-btn>
    </template>
    <v-list>
      <v-list-item
        v-for="(type, index) in exportOptions"
        :key="index"
        link
        @click="tableType = type; onExport()"
      >
        <v-list-item-title>
          {{ `Export ${capitalize(type)} Table` }}
        </v-list-item-title>
      </v-list-item>
    </v-list>
  </v-menu>
</template>

<script>
import { mapFields } from 'vuex-map-fields'
import { utils, writeFile } from 'xlsx-js-style'
import { toDateString, capitalize, formatNumberWithCommas } from '@/utils/helpers'

export default {
  name: 'FinanceExportButton',
  data: () => ({
    borderStyle: {
      top: { style: 'thin' },
      bottom: { style: 'thin' },
      left: { style: 'thin' },
      right: { style: 'thin' }
    },
    tableType: 'disbursement',
    exportOptions: [
      'all',
      'obligation',
      'disbursement',
      'payment'
    ]
  }),
  computed: {
    ...mapFields('finance', [
      'obligateArray',
      'projectName',
      'projectType',
      'projectStatus',
      'status',
      'campus',
      'approvedProposedBudget',
      'actualDisbursementTotal',
      'unpaidObligationTotal',
      'obligatedAmount',
      'remainingBudget',
      'lineItemBudget'
    ]),
    itemTypeRows () {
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
      const result = [
        [{ v: 'Item Type: ', t: 's', s: { font: { bold: true } } }, { v: 'Total', t: 's', s: { font: { bold: true } } }],
        ...this.lineItemBudget.map(({ itemType, subTotal }) => [{ v: itemType, t: 's', s: { font: { bold: true } } }, { v: formatNumberWithCommas(subTotal), t: 's' }])
      ]
      return result
    },
    financeDataAoa () {
      const data = [
        { label: 'Project Name', value: this.projectName },
        { label: 'Project Type', value: this.projectType },
        { label: 'Campus', value: this.campus },
        { label: 'Project Status', value: this.projectStatus },
        { label: 'Finance Status', value: this.status },
        { label: 'Approved Proposed Budget', value: formatNumberWithCommas(this.approvedProposedBudget) },
        { label: 'Obligated Amount', value: formatNumberWithCommas(this.obligatedAmount) },
        { label: 'Actual Disbursement', value: formatNumberWithCommas(this.actualDisbursementTotal) },
        { label: 'Unpaid Obligation', value: formatNumberWithCommas(this.unpaidObligationTotal) }
      ]

      return data.map(({ label, value }) => [{ v: label, t: 's', s: { font: { bold: true } } }, { v: value, t: 's' }])
    },
    obligateDataAoa () {
      // Set obligate data headers
      const obligateDataHeadersOptions = {
        obligation: [
          'Quantity',
          'Unit',
          'Supplier',
          'Obligation Date',
          'OR #',
          'Obligation Amount',
          'Particulars',
          'Payee'
        ],
        disbursement: [
          'Gross',
          'Unpaid Obligation',
          'DV #',
          'Taxable/Non-Taxable',
          'Taxable Amount',
          'VAT',
          'CVAT',
          'PCT Tax Rate',
          'PCT Amount',
          'Tax Rate',
          'EWT',
          'Tax Amount',
          'LD/Other Deduction',
          'Net Amount'
        ],
        payment: [
          'Gross Amount Paid',
          'Net Amount Paid',
          'Date',
          'Check ADA Number'
        ]
      }

      const commonHeaders = {
        obligation: ['Item Category', 'Name'],
        disbursement: ['Item Category', 'Name', 'OR #', 'Particulars', 'Payee'],
        payment: ['Name', 'Particulars', 'Payee', 'OR #', 'DV #']
      }

      let headers = this.tableType === 'all' ? [
        ...commonHeaders.obligation,
        ...obligateDataHeadersOptions.obligation,
        ...obligateDataHeadersOptions.disbursement,
        ...obligateDataHeadersOptions.payment
      ] : [
        ...commonHeaders[`${this.tableType}`],
        ...obligateDataHeadersOptions[`${this.tableType}`]
      ]

      headers = headers.map(item => ({ v: item, t: 's', s: { border: this.borderStyle, font: { bold: true } } }))

      // Set obligate data
      const obligateData = this.obligateArray.map(obj => {
        const data = {
          obligation: [
            formatNumberWithCommas(obj.quantity),
            obj.unit,
            obj.supplier,
            obj.obligationDate,
            obj.ORNumber,
            formatNumberWithCommas(obj.obligatedAmount),
            obj.particulars,
            obj.payee
          ],
          disbursement: [
            formatNumberWithCommas(obj.gross),
            formatNumberWithCommas(obj.unpaidObligation),
            obj.DVNumber,
            obj.isTaxable ? 'Taxable' : 'Non-Taxable',
            formatNumberWithCommas(obj.taxableAmount),
            obj.isTaxable ? (obj.isVatable ? 'VAT' : 'Non-VAT') : '---',
            obj.isTaxable ? formatNumberWithCommas(obj.cvat) : '---',
            obj.isTaxable ? `${obj.pcvTaxPercentage}%` : '---',
            obj.isTaxable ? formatNumberWithCommas(obj.pcv) : '---',
            obj.isTaxable ? `${obj.taxPercentage}%` : '---',
            obj.isTaxable ? formatNumberWithCommas(obj.ewt) : '---',
            obj.isTaxable ? formatNumberWithCommas(obj.taxAmount) : '---',
            formatNumberWithCommas(obj.LDOtherDeduction),
            formatNumberWithCommas(obj.netAmount)
          ],
          payment: [
            formatNumberWithCommas(obj.gross),
            formatNumberWithCommas(obj.netAmount),
            obj.date,
            obj.checkOrADANumber
          ]
        }

        const commonData = {
          obligation: [`${obj.itemCategory} (${obj.itemType})`, obj.name],
          disbursement: [`${obj.itemCategory} (${obj.itemType})`, obj.name, obj.ORNumber, obj.particulars, obj.payee],
          payment: [obj.name, obj.particulars, obj.payee, obj.ORNumber, obj.DVNumber]
        }

        return this.tableType === 'all' ? [
          ...commonData.obligation,
          ...data.obligation,
          ...data.disbursement,
          ...data.payment
        ] : [
          ...commonData[`${this.tableType}`],
          ...data[`${this.tableType}`]
        ]
      })

      return [headers, ...obligateData]
    },
    orNumbers () {
      const orNumbers = this.obligateArray.map(({ ORNumber }) => ORNumber)
      return [...new Set(orNumbers)]
    },
    dvNumbers () {
      const dvNumbers = this.obligateArray.map(({ DVNumber }) => DVNumber)
      return [...new Set(dvNumbers)]
    }
  },
  methods: {
    toDateString,
    capitalize,
    formatNumberWithCommas,
    combineArrays (...arrays) {
      const result = []

      const maxRows = arrays.reduce((max, array) => Math.max(max, array.length), 0)

      for (let i = 0; i < maxRows; i++) {
        const row = []

        for (const array of arrays) {
          if (i < array.length) {
            row.push(...array[`${i}`])
          } else {
            const emptyElements = Array(array[0].length).fill('')
            row.push(...emptyElements)
          }
        }

        result.push(row)
      }

      return result
    },
    onExport () {
      // check if has incomplete data based on selected table type
      const hasIncompleteData = this.checkIncompleteData(this.obligateDataAoa)
      if (hasIncompleteData) {
        this.$store.commit({
          type: 'confirmationDialog/SET_STATE',
          isSuccess: false,
          title: 'Data is incomplete',
          proceedButtonName: 'Proceed',
          cancelButtonName: 'Cancel',
          show: true,
          callback: () => {
            this.downloadExport()
          }
        })
      } else {
        this.downloadExport()
      }
    },
    downloadExport () {
      // Create New Workbook
      const workbook = utils.book_new()
      const arrangedData = this.arrangeData(this.obligateDataAoa)

      // Set finance data, and item types as initial content of the sheets
      const worksheet = utils.aoa_to_sheet(this.combineArrays(this.financeDataAoa, this.itemTypeRows))

      // Set the number of rows of the topmost table
      const topTableRowsLength = Math.max(this.financeDataAoa.length, this.itemTypeRows.length)

      // Set the total row column indexes
      const rowIndexes = arrangedData.map((item, index) => {
        if (item[1].v && (item[1].v.includes('Total:') || item[4].v.includes('DV Amount:'))) {
          return index
        }
      }).filter(index => index >= 0)

      // Set the char code of the leftmost column (uppercase A is 65)
      const firstColumnCode = 65
      const mergeRanges = [
        utils.decode_range(`${String.fromCharCode(firstColumnCode)}${topTableRowsLength + 1}:${String.fromCharCode(firstColumnCode + (arrangedData[0].length - 1))}${topTableRowsLength + 1}`)
      ]

      // Add the table label to the worksheet
      const isPayment = this.tableType === 'payment'
      for (const rowIndex of rowIndexes) {
        if (!isPayment) {
          const isDisbursement = this.tableType === 'disbursement'
          const secondColumnCode = isDisbursement ? 68 : 66
          const toRemoveColumnNumber = isDisbursement ? 4 : 2
          mergeRanges.push(utils.decode_range(`${String.fromCharCode(secondColumnCode)}${topTableRowsLength + rowIndex + 2}:${String.fromCharCode(secondColumnCode + (arrangedData[0].length - toRemoveColumnNumber))}${topTableRowsLength + rowIndex + 2}`))
        }
      }

      if (!worksheet['!merges']) worksheet['!merges'] = []
      worksheet['!merges'].push(...mergeRanges)

      mergeRanges.forEach((range, index) => {
        const { s, e } = range

        for (let row = s.r; row <= e.r; row++) {
          for (let col = s.c; col <= e.c; col++) {
            const cellRef = utils.encode_cell({ r: row, c: col })

            if (!worksheet[`${cellRef}`]) {
              worksheet[`${cellRef}`] = {}
            }

            worksheet[`${cellRef}`] = { v: this.capitalize(this.tableType), t: 's', s: { border: !index && this.borderStyle, font: { bold: true } } }
          }
        }
      })

      // Add the obligate data to the worksheet
      utils.sheet_add_aoa(worksheet, arrangedData, { origin: `A${topTableRowsLength + 2}` })

      // Set the height and width of cells
      worksheet['!cols'] = [...Array(2).fill({ wch: 30 }), ...Array(24).fill({ wch: 20 })]
      worksheet['!rows'] = Array(topTableRowsLength + 2).fill({ hpt: 22 })

      utils.book_append_sheet(workbook, worksheet, 'finance')

      writeFile(workbook, `[PSHS_PMIS]_${this.projectName}_Data_as_of_${this.toDateString(new Date())}.xlsx`)
    },
    arrangeData (data) {
      switch (this.tableType) {
        case 'all':
          return data
        case 'obligation':
          return this.arrangeObligateData(data)
        case 'disbursement':
          return this.arrangeDisbursementData(data)
        case 'payment':
          return this.arrangePaymentData(data)
        default:
          return data
      }
    },
    arrangeObligateData (data) {
      const obligateData = [...data]
      const arrangedData = []
      const orNumberIndex = 6
      const obligatedAmountIndex = 7

      // separate header
      let header = obligateData.splice(0, 1)
      header = this.removeColumn(header[0], [orNumberIndex])

      // arrange and compute subtotal
      for (const orNumber of this.orNumbers) {
        let filteredObligateData = obligateData.filter(item => item[`${orNumberIndex}`] === orNumber)
        const obligatedAmountSubTotal = this.computeSubtotal(filteredObligateData, obligatedAmountIndex)
        // remove column
        filteredObligateData = filteredObligateData.map((item) => {
          return this.removeColumn(item, [orNumberIndex])
        })
        // compute subtotal
        arrangedData.push([
          { v: `ORS# ${orNumber}`, s: { font: { bold: true }, fill: { fgColor: { rgb: 'E8E9EB' } } } },
          { v: `Total:  ${formatNumberWithCommas(obligatedAmountSubTotal)}`, s: { font: { bold: true }, fill: { fgColor: { rgb: 'E8E9EB' } } } }
        ], ...filteredObligateData)
      }

      // remove column
      return [header, ...arrangedData]
    },
    arrangeDisbursementData (data) {
      const disbursementData = [...data]
      const arrangedData = []
      const orNumberIndex = 2
      const grossIndex = 5
      const dvNumberIndex = 7
      const dvAmountIndex = 8
      const netAmountIndex = 18

      // separate header
      let header = disbursementData.splice(0, 1)
      header = this.removeColumn(header[0], [dvNumberIndex, dvAmountIndex])

      // arrange and compute subtotal
      for (const orNumber of this.orNumbers) {
        let filteredDisbursementData = disbursementData.filter(item => item[`${orNumberIndex}`] === orNumber)
        // compute subtotal
        const grossSubTotal = this.computeSubtotal(filteredDisbursementData, grossIndex)
        const netAmountSubTotal = this.computeSubtotal(filteredDisbursementData, netAmountIndex)
        const dvNumber = filteredDisbursementData[0][`${dvNumberIndex}`]

        // remove column
        filteredDisbursementData = filteredDisbursementData.map((item) => {
          return this.removeColumn(item, [dvNumberIndex, dvAmountIndex])
        })

        const emptyCell = { v: '', s: { font: { bold: true }, fill: { fgColor: { rgb: 'E8E9EB' } } } }
        arrangedData.push([
          { v: `ORS# ${orNumber}`, s: { font: { bold: true }, fill: { fgColor: { rgb: 'E8E9EB' } } } },
          emptyCell,
          emptyCell,
          emptyCell,
          emptyCell,
          { v: `Gross DV Amount:  ${formatNumberWithCommas(grossSubTotal)}`, s: { font: { bold: true }, fill: { fgColor: { rgb: 'E8E9EB' } } } },
          emptyCell,
          { v: `DV# ${dvNumber}`, s: { font: { bold: true }, fill: { fgColor: { rgb: 'E8E9EB' } } } },
          emptyCell,
          emptyCell,
          emptyCell,
          emptyCell,
          emptyCell,
          emptyCell,
          emptyCell,
          emptyCell,
          { v: `Net DV Amount:  ${formatNumberWithCommas(netAmountSubTotal)}`, s: { font: { bold: true }, fill: { fgColor: { rgb: 'E8E9EB' } } } }
        ], ...filteredDisbursementData)
      }

      return [header, ...arrangedData]
    },
    arrangePaymentData (data) {
      const paymentData = [...data]
      const orNumberIndex = 3
      const dvNumberIndex = 4
      const grossAmountIndex = 5
      const netAmountIndex = 6
      const dateIndex = 7
      const checkAdaIndex = 8
      const arrangedData = []

      // separate header
      let header = paymentData.splice(0, 1)
      header = this.removeColumn(header[0], [orNumberIndex, dvNumberIndex])

      // arrange and compute subtotal by dv number
      for (const dvNumber of this.dvNumbers) {
        const filteredDataByDvNumber = paymentData.filter(item => item[`${dvNumberIndex}`] === dvNumber)

        // compute subtotal
        const subTotalByDvNumberGross = this.computeSubtotal(filteredDataByDvNumber, grossAmountIndex)
        const subTotalByDvNumberNetAmount = this.computeSubtotal(filteredDataByDvNumber, netAmountIndex)
        const date = filteredDataByDvNumber[0][`${dateIndex}`]
        const checkAda = filteredDataByDvNumber[0][`${checkAdaIndex}`]
        const emptyCell = { v: '', s: { font: { bold: true }, fill: { fgColor: { rgb: 'D3D3D3' } } } }
        arrangedData.push([
          { v: `DV# ${dvNumber}`, s: { font: { bold: true }, fill: { fgColor: { rgb: 'D3D3D3' } } } },
          emptyCell,
          emptyCell,
          { v: `Total:  ${formatNumberWithCommas(subTotalByDvNumberGross)}`, s: { font: { bold: true }, fill: { fgColor: { rgb: 'D3D3D3' } } } },
          { v: `Total:  ${formatNumberWithCommas(subTotalByDvNumberNetAmount)}`, s: { font: { bold: true }, fill: { fgColor: { rgb: 'D3D3D3' } } } },
          { v: date, s: { font: { bold: true }, fill: { fgColor: { rgb: 'D3D3D3' } } } },
          { v: checkAda, s: { font: { bold: true }, fill: { fgColor: { rgb: 'D3D3D3' } } } }
        ])

        // arrange and compute subtotal by or number number
        let orNumbers = filteredDataByDvNumber.map(item => item[`${orNumberIndex}`])
        orNumbers = [...new Set(orNumbers)]

        for (const orNumber of orNumbers) {
          let filteredDataByOrNumber = filteredDataByDvNumber.filter(item => item[`${orNumberIndex}`] === orNumber)

          // compute subtotal
          const subTotalByOrGross = this.computeSubtotal(filteredDataByOrNumber, grossAmountIndex)
          const subTotalByOrNetAmount = this.computeSubtotal(filteredDataByOrNumber, netAmountIndex)

          // remove column
          filteredDataByOrNumber = filteredDataByOrNumber.map((item) => {
            return this.removeColumn(item, [orNumberIndex, dvNumberIndex, dateIndex, checkAdaIndex])
          })

          const emptyCell = { v: '', s: { font: { bold: true }, fill: { fgColor: { rgb: 'E8E9EB' } } } }
          arrangedData.push([
            { v: `ORS# ${orNumber}`, s: { font: { bold: true }, fill: { fgColor: { rgb: 'E8E9EB' } } } },
            emptyCell,
            emptyCell,
            { v: `Total:  ${formatNumberWithCommas(subTotalByOrGross)}`, s: { font: { bold: true }, fill: { fgColor: { rgb: 'E8E9EB' } } } },
            { v: `Total:  ${formatNumberWithCommas(subTotalByOrNetAmount)}`, s: { font: { bold: true }, fill: { fgColor: { rgb: 'E8E9EB' } } } },
            emptyCell,
            emptyCell
          ], ...filteredDataByOrNumber)
        }
      }

      // remove column
      return [header, ...arrangedData]
    },
    computeSubtotal (data, index) {
      return data.reduce((acc, curr) => {
        const toComputeValue = parseFloat(curr[`${index}`].replace(/,/g, ''))
        return acc + toComputeValue
      }, 0)
    },
    removeColumn (data, indexes) {
      return data.filter((item, index) => !indexes.includes(index))
    },
    checkIncompleteData (data) {
      if (data.length === 1) {
        return true
      }

      const isForCashier = this.status === 'For Cashier'
      let hasIncompleteData = false

      if (isForCashier && ['all', 'payment'].includes(this.tableType)) {
        hasIncompleteData = true
      }
      if (!hasIncompleteData && ['all', 'disbursement'].includes(this.tableType)) {
        const columnIndex = {
          all: {
            gross: 10,
            dvNumber: 12
          },
          disbursement: {
            gross: 4,
            dvNumber: 6
          }
        }
        hasIncompleteData = data.some(item => parseFloat(item[`${columnIndex[`${this.tableType}`].gross}`]) <= 0.00 || item[`${columnIndex[`${this.tableType}`].DVNumber}`] === '---')
      }

      return hasIncompleteData
    }
  }
}
</script>
