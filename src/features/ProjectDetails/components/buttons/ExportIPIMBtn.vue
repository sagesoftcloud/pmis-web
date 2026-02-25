<!--
- File name: ExportIPIMBtn.vue
-
- Program description:
- This button component lets you download the
- IPIM form in PDF file format
-->

<template>
  <v-btn
    class="primary"
    dark
    text
    :disabled="!project.budgetOfficer"
    @click="onExportIPIM"
  >
    Generate PSHS-IPIM Form
  </v-btn>
</template>

<script>
import JSPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { mapGetters } from 'vuex'
import { monthName, formatNumberWithCommas } from '@/utils/helpers'
import moment from 'moment'
import ipimReportMixin from '../../mixins/ipimReport'

export default {
  name: 'ExportIPIMBtn',
  mixins: [ipimReportMixin],
  computed: {
    ...mapGetters('project', {
      project: 'getAllState'
    }),
    ...mapGetters('lineItemBudget', {
      lineItemBudget: 'getAllState'
    }),
    ...mapGetters('monthlyReport', {
      monthlyReport: 'getAllState'
    }),
    ...mapGetters('billingInformation', {
      billingInformation: 'getAllState'
    })
  },
  methods: {
    formatNumberWithCommas,
    onExportIPIM () {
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
      this.setProjectInfoTable(doc, addPageNumber, totalPagesExp)
      this.setBillingInfo(doc, addPageNumber, totalPagesExp)

      doc.addPage()
      this.setHeader(doc)
      this.setMonthlyReport(doc, addPageNumber, totalPagesExp)
      this.setSignatories(doc, addPageNumber, totalPagesExp)

      if (typeof doc.putTotalPages === 'function') {
        doc.putTotalPages(totalPagesExp)
      }

      const fileName = `PSHS-IPIM_${this.project.title}_as_of_${this.formatDate(new Date())}.pdf`
      doc.save(fileName)
    },
    setHeader (doc) {
      const img = new Image()
      img.src = this.$metaData.app.logo
      doc.addImage(img, '', 15, 10, 13, 13)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.text('Republic of the Philippines', 30, 13)
      doc.text('Department of Science and Technology', 30, 17)
      doc.text('PHILIPPINE SCIENCE HIGH SCHOOL SYSTEM', 30, 21)
      doc.text('Office of the Excecutive Director', 30, 25)
      doc.setFontSize(11)
      doc.text('PSHS Infrastructure Projects Implementation and Monitoring Form (PSHS-IPIM)', 10, 31)
    },
    setProjectInfoTable (doc, addPageNumber, totalPagesExp) {
      const { campus, title, location, nameOfContractor, contractorProjectEngineer, createdBy, fundingSource, gaaAmount, abc, billingSchedule, expectedStartDate, expectedCompletionDate, dateOfInvitation, bidOpening, dateOfAward, dateOfNoticeToProceed, actualStartDate, actualCompletionDate } = this.project
      const { infraLineItemBudgetArray } = this.lineItemBudget
      const projectCampus = campus ? campus.name : ''
      const projectTitleName = title || ''
      const projectLocation = location || ''
      const projectNameOfContractor = nameOfContractor || ''
      const projectContractProjectEngineer = contractorProjectEngineer || ''
      const projectOwnerProjectEngineer = createdBy ? createdBy.name : ''
      const projectFundingSource = fundingSource || ''
      const projectGaaAmount = gaaAmount ? this.formatNumberWithCommas(gaaAmount, true) : ''
      const projectAbc = abc ? this.formatNumberWithCommas(abc, true) : ''

      let projectBillingSchedule = billingSchedule || ''
      if (projectBillingSchedule && !['Monthly', 'Quarterly', 'Other'].includes(projectBillingSchedule)) {
        projectBillingSchedule = `${projectBillingSchedule}%`
      }

      let projectApprovedContractAmount = infraLineItemBudgetArray.reduce((acc, curr) => {
        acc += curr.subTotal
        return acc
      }, 0)
      projectApprovedContractAmount = projectApprovedContractAmount ? this.formatNumberWithCommas(projectApprovedContractAmount, true) : '0.00'

      const projectExpectedStartDate = expectedStartDate || ''
      const projectCompletionDateOriginal = expectedCompletionDate || ''

      const projectContractDuration = projectExpectedStartDate && projectCompletionDateOriginal
        ? moment(projectCompletionDateOriginal).diff(projectExpectedStartDate, 'days')
        : ''

      const projectDateOfInvitation = dateOfInvitation ? this.formatDate(dateOfInvitation, true) : 'N/A'
      const projectBidOpening = bidOpening ? this.formatDate(bidOpening, true) : 'N/A'
      const projectDateOfAward = dateOfAward ? this.formatDate(dateOfAward, true) : 'N/A'
      const projectDateOfNoticeToProceed = dateOfNoticeToProceed ? this.formatDate(dateOfNoticeToProceed, true) : 'N/A'
      const projectActualStartDate = actualStartDate ? this.formatDate(actualStartDate, true) : '---'
      const projectActualCompletionDate = actualCompletionDate ? this.formatDate(actualCompletionDate, true) : '---'

      let projectTargetCompletionDate = projectContractDuration !== '' && projectDateOfNoticeToProceed !== 'N/A'
        ? moment(dateOfNoticeToProceed, 'YYYY-MM-DD').add(Number(projectContractDuration), 'days') : ''
      if (projectTargetCompletionDate) {
        const date = `${projectTargetCompletionDate.format('YYYY')}-${projectTargetCompletionDate.format('MM')}-${projectTargetCompletionDate.format('DD')}`
        projectTargetCompletionDate = this.formatDate(date, true)
      }

      const columnStyles = {
        0: { cellWidth: 60 },
        1: { cellWidth: 100 },
        2: { cellWidth: 60 },
        3: { cellWidth: 103 }
      }

      const getStyle = (isBold) => {
        return {
          lineWidth: 0.1,
          lineColor: 'black',
          textColor: 'black',
          cellPadding: { top: 1, left: 1, right: 2, bottom: 0 },
          fontSize: 8,
          fontStyle: isBold ? 'bold' : 'normal'
        }
      }

      const arrangeRowData = (arr) => {
        const isSingleRowData = arr.length === 1
        const rowData = []

        for (const { label, value } of arr) {
          rowData.push({ content: label, colSpan: 1, styles: getStyle(true) })
          rowData.push({ content: value, colSpan: isSingleRowData ? 3 : 1, styles: getStyle(false) })
        }
        return rowData
      }

      const tableData = [
        arrangeRowData([{ label: 'Campus', value: projectCampus }]),
        arrangeRowData([{ label: 'Project Title', value: projectTitleName }]),
        arrangeRowData([{ label: 'Project Location', value: projectLocation }]),
        arrangeRowData([{ label: 'Contractor', value: projectNameOfContractor }]),
        arrangeRowData([{ label: 'Contractor\'s Project Engineer', value: projectContractProjectEngineer }]),
        arrangeRowData([{ label: 'PSHS Engineer', value: projectOwnerProjectEngineer }]),
        arrangeRowData([{ label: 'GAA FY', value: projectFundingSource }, { label: 'Date of Invitation to Bid', value: projectDateOfInvitation }]),
        arrangeRowData([{ label: 'GAA Amount', value: projectGaaAmount }, { label: 'Bid Opening', value: projectBidOpening }]),
        arrangeRowData([{ label: 'ABC (PhP)', value: projectAbc }, { label: 'Date of Award', value: projectDateOfAward }]),
        arrangeRowData([{ label: 'Approved Contract Amount (PhP)', value: projectApprovedContractAmount }, { label: 'Notice to Proceed (NTP)', value: projectDateOfNoticeToProceed }]),
        arrangeRowData([{ label: 'Contract Duration (Calendar Days)', value: projectContractDuration }, { label: 'Actual Start Date of Implementation', value: projectActualStartDate }]),
        arrangeRowData([{ label: 'Target Completion Date (as per contract)', value: projectTargetCompletionDate }, { label: 'Actual End Date of Implementation ', value: projectActualCompletionDate }]),
        arrangeRowData([{ label: 'Billing Schedule (as per contract)', value: projectBillingSchedule }])
      ]

      autoTable(doc, {
        body: tableData,
        columnStyles,
        margin: {
          top: 35,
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
    setBillingInfo (doc, addPageNumber, totalPagesExp) {
      const headStyles = {
        lineWidth: 0.1,
        fillColor: 'white',
        lineColor: 'black',
        textColor: 'black',
        cellPadding: { top: 3, left: 1, right: 1, bottom: 3 },
        overflow: 'linebreak',
        fontSize: 7,
        fontStyle: 'bold',
        cellWidth: 23,
        valign: 'middle',
        halign: 'center',
        margin: {
          top: 0,
          left: 10,
          right: 10,
          bottom: 0
        }
      }
      const withCellWidth = (width) => ({ ...headStyles, cellWidth: width })

      const head = [
        [
          { content: 'Billing No.', styles: headStyles },
          { content: 'Date of Billing', styles: withCellWidth(20) },
          { content: 'DV No.', styles: withCellWidth(20) },
          { content: 'Date Paid (as per DV)', styles: withCellWidth(20) },
          { content: 'Check No. / Reference No.', styles: headStyles },
          { content: 'Gross Amount', styles: withCellWidth(20) },
          { content: 'Tax Amount', styles: withCellWidth(20) },
          { content: 'Amount of LDs (if any)', styles: withCellWidth(20) },
          { content: 'Incase of Imposition of LDs reason for delays', styles: headStyles },
          { content: 'Other Deductions', styles: withCellWidth(20) },
          { content: 'Retention', styles: withCellWidth(20) },
          { content: 'Net Amount Paid', styles: withCellWidth(20) },
          { content: 'Cumulative % Completion', styles: withCellWidth(20) },
          { content: 'Accomplishment (description of what is being paid)', styles: withCellWidth(25) },
          { content: 'Remarks/ Others', styles: withCellWidth(29) }
        ]
      ]

      const columns = ['billingNumber', 'dateOfBilling', 'DVNumber', 'datePaid', 'checkOrReferenceNumber', 'grossAmount', 'taxAmount', 'amountOfLD', 'reasonForDelays', 'retention', 'otherDeductions', 'netAmountPaid', 'cumulativeAccomplishment', 'accomplishment', 'remarks']
      const billingInformation = this.billingInformation.billingInformation.map((item) => {
        return {
          ...item,
          billingNumber: item.billingNumber ? `Billing No. ${item.billingNumber}` : 'N/A'
        }
      })
      const body = this.arrangeData(billingInformation, columns, 'billing information')

      // Handle Footer Fields (TOTAL)

      const withTotalFields = () => {
        const withTotal = ['grossAmount', 'taxAmount', 'amountOfLD', 'retention', 'otherDeductions', 'netAmountPaid', 'cumulativeAccomplishment']
        return columns.filter(val => withTotal.includes(val))
      }

      const skippedColumns = ['billingNumber', 'dateOfBilling', 'datePaid', 'checkOrReferenceNumber']

      // Arrange footer values
      const foot = [columns.reduce((acc, curr, index) => {
        if (index === 0 || withTotalFields().includes(curr)) {
          acc.push({
            content: index === 0
              ? 'Total'
              : this.$_sumOfFields(curr),
            styles: { halign: curr === 'cumulativeAccomplishment' ? 'center' : 'right' },
            colSpan: index === 0 ? '4' : '1'
          })
        } else if (!skippedColumns.includes(curr)) {
          acc.push('')
        }
        return acc
      }, [])]

      autoTable(doc, {
        head,
        body,
        foot,
        footStyles: {
          fillColor: [245, 245, 245],
          textColor: 'black',
          fontStyle: 'normal',
          fontSize: 7,
          lineColor: 'black',
          lineWidth: 0.1
        },
        margin: {
          top: 10,
          left: 10,
          right: 10,
          bottom: 10
        },
        showFoot: 'lastPage',
        showHead: 'everyPage',
        theme: 'grid',
        didDrawPage: function (data) {
          addPageNumber(doc, totalPagesExp)
        }
      })
    },
    setMonthlyReport (doc, addPageNumber, totalPagesExp) {
      const headStyles = {
        lineWidth: 0.1,
        fillColor: 'white',
        lineColor: 'black',
        textColor: 'black',
        cellPadding: { top: 2, left: 1, right: 1, bottom: 2 },
        overflow: 'linebreak',
        fontSize: 7,
        fontStyle: 'bold',
        cellWidth: 22,
        valign: 'middle',
        halign: 'center'
      }
      const head = [
        [
          { content: 'Reporting Month', styles: headStyles },
          { content: 'Cumulative Planned % Accomplishment (latest)', styles: headStyles },
          { content: 'Cumulative Actual % Accomplishment (latest)', styles: headStyles },
          { content: 'Variance (Actual vs. Planned, +/-, latest)', styles: headStyles },
          { content: 'No. of Revision', styles: headStyles },
          { content: 'Revised Contract Amount(Php), if any', styles: headStyles },
          { content: 'Revised Contract Duration(CD), if any', styles: headStyles },
          { content: 'Revised Target Completion Date, if any', styles: headStyles },
          { content: 'Variation Order (Php), if any', styles: headStyles },
          { content: 'Granted No. of Days for Extension', styles: headStyles },
          { content: 'Basis for Grant of Extension', styles: headStyles },
          { content: 'Time Suspension', styles: headStyles },
          { content: 'Potential/ Current Problems* to be incurred', styles: headStyles },
          { content: 'Other Remarks', styles: { ...headStyles, cellWidth: 37 } }
        ]
      ]

      const columns = ['reportingMonth', 'cumulativePlanned', 'cumulativeActual', 'variance', 'revision', 'revisedContractAmount', 'revisedContractDuration', 'revisedTargetCompletionDate', 'variationOrder', 'numberOfExtensionDays', 'extensionBasis', 'suspensionTime', 'problems', 'remarks']
      const body = this.arrangeData(this.monthlyReport.monthlyReport, columns, 'monthly report')

      autoTable(doc, {
        head,
        body,
        margin: {
          top: 35,
          left: 10,
          right: 10,
          bottom: 10
        },
        theme: 'grid',
        didDrawPage: function (data) {
          addPageNumber(doc, totalPagesExp)
        }
      })
    },
    setSignatories (doc, addPageNumber, totalPagesExp) {
      const ownerProjectEngineer = this.project.createdBy ? this.project.createdBy.name : ''
      const budgetOfficer = this.project.budgetOfficer || ''
      const { campus: { fadChief, director } } = this.project
      const styles = {
        textColor: 'black',
        fontSize: 8,
        cellPadding: { top: 0, bottom: 0.5, left: 0, right: 0 }
      }
      const columnStyles = {
        0: 171.5,
        1: 171.5
      }
      const emptyRow = [{ content: '', styles, colSpan: 2 }]
      const body = [
        [{ content: 'Notes:', styles: { ...styles, fontStyle: 'italic' }, colSpan: 2 }],
        [{ content: '*Potential/Current Problems - delay drivers that foreseen to occur or has occured and affect negatively on the progress of the project', styles: { ...styles, fontStyle: 'italic' }, colSpan: 2 }],
        [{ content: 'The report should be cumulative until project completion', styles: { ...styles, fontStyle: 'italic' }, colSpan: 2 }],
        emptyRow,
        [{ content: 'This is to certify under penalty of perjury and rules governing government officials that the above information are true and correct :', styles: { ...styles, fontStyle: 'bolditalic' }, colSpan: 2 }],
        emptyRow,
        [{ content: 'Inspected, prepared and certified correct:', styles, colSpan: 1 }, { content: 'Amount/Payment verified by:', styles, colSpan: 1 }],
        emptyRow,
        emptyRow,
        [{ content: ownerProjectEngineer, styles: { ...styles, fontStyle: 'bold' }, colSpan: 1 }, { content: budgetOfficer, styles: { ...styles, fontStyle: 'bold' }, colSpan: 1 }],
        [{ content: 'Project Engineer / Resident Engineer', styles, colSpan: 1 }, { content: 'Budget Officer / Accountant', styles, colSpan: 1 }],
        emptyRow,
        emptyRow,
        [{ content: 'Verified by:', styles, colSpan: 1 }, { content: 'Certifying as to the correctness of information provided herein:', styles, colSpan: 1 }],
        emptyRow,
        emptyRow,
        [{ content: fadChief || '', styles: { ...styles, fontStyle: 'bold' }, colSpan: 1 }, { content: director || '', styles: { ...styles, fontStyle: 'bold' }, colSpan: 1 }],
        [{ content: 'FAD Chief / SAO', styles, colSpan: 1 }, { content: 'Campus Director', styles, colSpan: 1 }]
      ]
      autoTable(doc, {
        body,
        margin: 10,
        columnStyles,
        theme: 'plain',
        didDrawPage: function (data) {
          addPageNumber(doc, totalPagesExp)
        }
      })
    },
    arrangeData (data, columns, table) {
      const rightAlignedColumns = ['grossAmount', 'taxAmount', 'retention', 'otherDeductions', 'netAmountPaid', 'revisedContractAmount', 'variationOrder', 'amountOfLD']
      const leftAlignColumns = ['problems', 'remarks']
      const isBillingInformation = table === 'billing information'
      const numericFields = ['grossAmount', 'taxAmount', 'amountOfLD', 'retention', 'otherDeductions', 'netAmountPaid', 'revisedContractAmount', 'variationOrder']
      const fieldsWithPercentage = ['cumulativePlanned', 'cumulativeActual', 'variance', 'cumulativeAccomplishment']
      const dateFields = ['revisedTargetCompletionDate', 'dateOfBilling', 'datePaid']
      const defaultValueZero = ['variance']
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
            content = this.formatNumberWithCommas(item[`${column}`], true)
          } else
          if (dateFields.includes(column)) {
            content = this.formatDate(item[`${column}`])
          } else {
            content = item[`${column}`]
          }

          if (item[`${column}`] !== '' && fieldsWithPercentage.includes(column)) {
            content = `${this.formatNumberWithCommas(item[`${column}`], true)}%`
          }

          const halign = isBillingInformation && column === 'remarks' ? 'center'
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
