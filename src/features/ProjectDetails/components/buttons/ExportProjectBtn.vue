<!--
- File name: ExportProjectBtn.vue
-
- Program description:
- This component lets users export
- the DOST form in PDF format
-->

<template>
  <v-tooltip
    bottom
  >
    <template v-slot:activator="{ on, attrs }">
      <v-btn
        class="text-capitalize mr-3"
        color="primary"
        small
        fab
        dark
        v-bind="attrs"
        v-on="on"
        @click="onExportProject"
      >
        <v-icon>
          mdi-file-document
        </v-icon>
      </v-btn>
    </template>
    <span>GENERATE DOST FORM</span>
  </v-tooltip>
</template>

<script>
/* eslint-disable */
import JSPDF from 'jspdf'
import { mapGetters } from 'vuex'
import { toDateString, formatNumberWithCommas } from '@/utils/helpers'
import moment from 'moment'

export default {
  name: 'ExportMenu',
  props: {
    displayOneTimeline: {
      type: Function,
      default: () => {}
    }
  },
  data: () => ({
    vModel: { text: 'Export Project', value: 'project' },
    items: [
      { text: 'Export Project', value: 'project' }
    ]
  }),
  computed: {
    ...mapGetters('project', {
      project: 'getAllState'
    }),
    ...mapGetters('lineItemBudget', {
      lineItemBudget: 'getAllState'
    }),
    dateToday () {
      return (this.toDateString(new Date)).split(' ')
    }
  },
  methods: {
    toDateString,
    formatNumberWithCommas,
    onExportProject () {
      if (this.lineItemBudget.infraActualExpensesArray) {
        this.displayOneTimeline('Actual')
      }

      const doc = new JSPDF({
        orientation: 'portrait',
        unit: 'in',
        format: [8.5, 13],
        lineHeight: 1,
        putOnlyUsedFonts: false,
        pageSplit: true
      })

      const width = doc.internal.pageSize.getWidth()
      const spacingAfterPreviousText = 0.2
      const colonX = (width / 2) - 0.3

      this.addPageBorder(doc)

      this.addPdfMainHeader(doc, width, spacingAfterPreviousText)
      let lastY = this.addGeneralInformationAndReturnY(doc, width, colonX, spacingAfterPreviousText)
      lastY = this.addProjectData(doc, width, colonX, spacingAfterPreviousText, lastY)
      lastY = this.addRemarks(doc, width, spacingAfterPreviousText, lastY)
      if (lastY > 8.8) {
        doc.addPage()
        lastY = 1
      }
      lastY = this.addPreparedBy(doc, width, spacingAfterPreviousText, lastY)
      
      const projectName = this.project.title.split(' ').join('_').replace(/\./g, '_')
      const fileName = `DOST_IMTF_${projectName}_as_of_${this.dateToday[0]}_${this.dateToday[2]}`
      doc.save(fileName)
    },
    addPdfMainHeader (doc, width, spacingAfterPreviousText) {
      const centerHorizontally = width / 2

      const firstHeader = 'DOST-INFRASTRUCTURE MONITORING TASK FORCE'
      const secondHeader = '(DOST-IMTF)'
      const thirdHeader = 'PROJECT EVALUATION & MONITORING REPORT'
      const fourthHeader = `as of ${this.dateToday[0]} ${this.dateToday[2]}`
      const headerOptions = { align: 'center' }

      doc.setFont('times', 'bold')
      doc.setFontSize(12)
      doc.text(firstHeader, centerHorizontally, 1, headerOptions)
      doc.text(secondHeader, centerHorizontally, 1 + spacingAfterPreviousText, headerOptions)
      doc.text(thirdHeader, centerHorizontally, 1 + (spacingAfterPreviousText * 2), headerOptions)
      doc.setFont('times', 'normal')
      doc.text(fourthHeader, centerHorizontally, 1 + (spacingAfterPreviousText * 3), headerOptions)
    },
    displayDataAndReturnLastY (doc, arr = [], y, constantValues) {
      const {
        colonX,
        infoMaxWidth,
        headerX,
        spacingAfterPreviousText,
        startOfTextX
      } = constantValues
      const currentCoordinates = { x: startOfTextX, y }

      for (const i of arr) {
        currentCoordinates.y += (i.additionalY || 0)

        if (i.text) {
          this.addInfoHeader(doc, i.text, headerX, currentCoordinates.y)
        }

        currentCoordinates.y = this.addInfoAndReturnY(
          doc,
          i.value,
          currentCoordinates,
          colonX,
          infoMaxWidth,
          spacingAfterPreviousText,
          i.alignRight || false
        ) + spacingAfterPreviousText
      }

      return currentCoordinates.y
    },
    addGeneralInformationAndReturnY (doc, width, colonX, spacingAfterPreviousText) {
      const headerX = 1
      doc.setFont('times', 'bold')
      doc.setFontSize(11)
      doc.text('General Information', headerX, 2)

      const headerWidth = doc.getTextWidth('General Information')
      const headerY = 2.05
      doc.setLineWidth(0.01)
      doc.line(headerX, headerY, headerX + headerWidth, headerY)

      const startOfTextX = colonX + 0.1 // 0.1 is the spacing between the start of text and the ":"
      const infoMaxWidth = width - startOfTextX - 1 // 1 is the right margin of the docprojectLocation

      const projectOwner = this.project.createdBy ? this.project.createdBy.name : ''
      const campus = this.project.campus ? this.project.campus.name : ''
      const projectTitleName = this.project.title || ''
      const projectLocation = this.project.location || ''
      const fundingSource = this.project.fundingSource || ''

      const generalInformationData = [
        { text: 'Project Owner', value: projectOwner },
        { text: 'Campus', value: campus },
        { text: 'Project Title/Name', value: projectTitleName },
        { text: 'Project Location', value: projectLocation },
        { text: 'Funding Source (GAA YR)', value: fundingSource }
      ]

      const projectOwnerY = 2.2
      const constantValues = {
        colonX,
        headerX,
        infoMaxWidth,
        spacingAfterPreviousText,
        startOfTextX
      }
      const lastY = this.displayDataAndReturnLastY(
        doc,
        generalInformationData,
        projectOwnerY,
        constantValues
      )

      return lastY
    },
    addInfoHeader (doc, text, x, y) {
      doc.setFont('times', 'normal')
      doc.setFont('times', 'italic')
      doc.text(text, x, y)
    },
    addInfoAndReturnY (doc, text, currentCoordinates, colonX, infoMaxWidth, spacingAfterPreviousText, alignRight) {
      const textOptions = { maxWidth: infoMaxWidth }
      const { x: startOfTextX, y: currentY } = currentCoordinates
      const width = doc.internal.pageSize.getWidth()
      const getTextDimensions = doc.getTextDimensions(text)
      const hasAdditionalLines = this.hasAdditionalLines(getTextDimensions.w, infoMaxWidth)
      const currentX = alignRight
        ? width - getTextDimensions.w - 1
        : startOfTextX

      this.addColon(doc, colonX, currentY)
      doc.setFont('times', 'bold')
      doc.text(text, currentX, currentY, textOptions)


      let y = currentY
      if (hasAdditionalLines) {
        y += this.getAdditionalLinesY(getTextDimensions, infoMaxWidth, spacingAfterPreviousText)
      }
      this.addBoldAndUnderline(doc, colonX, y)

      return y
    },
    hasAdditionalLines (widthDimensions = 0, infoMaxWidth = 1) {
      // Checks if more than 1 line has been occupied by the information
      return (widthDimensions / infoMaxWidth) > 1
    },
    getAdditionalLinesY (textDimensions = { w: 0, h: 0 }, infoMaxWidth, spacingAfterPreviousText) {
      // Get how many additional lines have been occupied by the information
      const additionalLines = Math.floor(textDimensions.w / infoMaxWidth)
      const additionalY = textDimensions.h * additionalLines

      return additionalY
    },
    addColon (doc, x, y) {
      doc.setFont('times', 'normal')
      doc.text(': ', x, y)
    },
    addBoldAndUnderline (doc, x, y) {
      // This will exclude the ": "
      const lineX = x + 0.02
      const lineY = y + 0.05
      const width = doc.internal.pageSize.getWidth()

      doc.setFont('times', 'bold')
      doc.setLineWidth(0.01)
      doc.line(lineX + 0.07, lineY, width - 1, lineY)
    },
    getMonthWeightEquivalent (field) {
      if (!this.lineItemBudget[`${field}`]) {
        return '0'
      } 
      const index = this.lineItemBudget.infraGanttChartHeaders.findIndex(({ name, year }) => {
        return name === this.dateToday[0] && year == this.dateToday[2]
      })

      if (index < 0) return 0

      const weightEquivalentMonth = this.lineItemBudget[`${field}`].reduce((acc, curr) => {
        for (const item of curr.items) {
          const equivalentMonthArray = item.planPeriodicArray.splice(index * 4, 4)
          const equivalentMonth = equivalentMonthArray.reduce((acc, curr) => {
            acc += curr

            return acc
          }, 0)

          acc += equivalentMonth
        }

        return acc
      }, 0)

      return weightEquivalentMonth.toFixed(2).toString()
    },
    addProjectData (doc, width, colonX, spacingAfterPreviousText, y) {
      const headerX = 1
      doc.setFont('times', 'bold')
      doc.setFontSize(11)
      doc.text('Project Data', headerX, y + 0.2)

      const headerWidth = doc.getTextWidth('Project Data')
      const headerY = y + 0.23
      doc.setLineWidth(0.01)
      doc.line(headerX, headerY, headerX + headerWidth, headerY)

      const startOfTextX = colonX + 0.1 // 0.1 is the spacing between the start of text and the ":"
      const infoMaxWidth = width - startOfTextX - 1 // 1 is the right margin of the doc

      const nameOfContractor = this.project.nameOfContractor || ''
      const contractProjectEngineer = this.project.contractorProjectEngineer || ''
      const ownerProjectEngineer = this.project.createdBy ? this.project.createdBy.name : ''

      let abcOriginal = (this.lineItemBudget.infraLineItemBudgetArray.reduce((acc, curr) => { return acc += curr.subTotal }, 0))
      abcOriginal = this.formatNumberWithCommas(abcOriginal, true)
      let abcRevised = this.lineItemBudget.infraActualExpensesArray
        ? (this.lineItemBudget.infraActualExpensesArray.reduce((acc, curr) => { return acc += curr.subTotal }, 0))
        : '0'
      abcRevised = this.formatNumberWithCommas(abcRevised, true)
  
      const actualStartDate = this.project.actualStartDate ? this.toDateString(this.project.actualStartDate) : ''
      const completionDateOriginal = this.project.expectedCompletionDate ? this.toDateString(this.project.expectedCompletionDate) : ''

      const expectedStartDate = this.project.expectedStartDate ? this.toDateString(this.project.expectedStartDate) : ''
      const completionDateRevised = this.project.actualCompletionDate ? this.toDateString(this.project.actualCompletionDate) : ''

      const contractDurationRevised = actualStartDate && completionDateRevised
        ? `${moment(this.project.actualCompletionDate).diff(moment(this.project.actualStartDate), 'days')} CD`
        : ''
      const contractDurationOriginal = expectedStartDate && completionDateOriginal
        ? `${moment(this.project.expectedCompletionDate).diff(moment(this.project.expectedStartDat), 'days')} CD`
        : ''
      
      const dateOfEvaluationReport = `${this.dateToday[0].slice(0, 3)}-${this.dateToday[2]}`
      const plannedAccomplishment = `${this.getMonthWeightEquivalent('infraLineItemBudgetArray')}%`
      const actualAccomplishment = `${this.getMonthWeightEquivalent('infraActualExpensesArray')}%`

      const slippageForTheMonth = `${parseFloat(plannedAccomplishment) > parseFloat(actualAccomplishment)
        ? (parseFloat(plannedAccomplishment) - parseFloat(actualAccomplishment)).toFixed(2).toString()
        : '0'}%`

      const initialTotalBudget = this.lineItemBudget.initialLineItemBudgetArray && this.lineItemBudget.initialLineItemBudgetArray.reduce((acc, curr) => {
        if (curr.isHeader) {
          acc += curr.total
        }
        return acc
      }, 0)
      const totalBudget = this.lineItemBudget.infraLineItemBudgetArray.reduce((acc, curr) => {
        acc += curr.subTotal
        return acc
      }, 0)
      let variationOrder = initialTotalBudget - totalBudget
      variationOrder = this.lineItemBudget.isLineItemBudgetEdited ? formatNumberWithCommas(variationOrder, true) : ''
      const timeOfExtension = this.project.numberOfExtensionDays.toString() || ''

      const suspensionDate = this.project.suspensionDate || ''
      const daysSuspended = this.project.daysSuspended || 0
      const timeOfSuspension = ((suspensionDate ? moment(new Date()).diff(suspensionDate, 'days') : 0) + daysSuspended).toString()

      const additionalY = 0.2

      const projectData = [
        { text: 'Name of Contractor', value: nameOfContractor },
        { text: 'Contractor\'s Project Engineer ', value: contractProjectEngineer },
        { text: 'Owner\'s Project Engineer', value: ownerProjectEngineer },
        { text: 'ABC (Original)', value: abcOriginal },
        { text: 'Contract Duration (Original)', value: contractDurationOriginal },
        { text: 'Actual Date Started', value: actualStartDate },
        { text: 'Completion Date (Original)', value: completionDateOriginal },
        { text: 'ABC (Revised)', value: abcRevised, additionalY  },
        { text: 'Contract Duration (Revised)', value: contractDurationRevised },
        { text: 'Completion Date (Revised)', value: completionDateRevised },
        { text: 'Date of Evaluation Report', value: dateOfEvaluationReport, additionalY },
        { text: '% Planned Accomplishment for the Month', value: plannedAccomplishment },
        { text: '% Actual Accomplishment for the Month', value: actualAccomplishment },
        { text: 'Slippage for the Month', value: slippageForTheMonth, additionalY },
        { text: 'Variation Order (Php)', value: variationOrder, additionalY },
        { text: 'Time of Extension (C.D)', value: timeOfExtension },
        { text: 'Time Suspension (C.D)', value: timeOfSuspension }
      ]

      const constantValues = {
        colonX,
        headerX,
        infoMaxWidth,
        spacingAfterPreviousText,
        startOfTextX
      }

      const currentY = headerY + spacingAfterPreviousText
      const lastY = this.displayDataAndReturnLastY(
        doc,
        projectData,
        currentY,
        constantValues
      )

      return lastY
    },
    addRemarks (doc, width, spacingAfterPreviousText, y) {
      const headerX = 1
      const remarksY = y + spacingAfterPreviousText
      const remarksOptions = {
        maxWidth: width - 1 - 1 // The 1s are the left and right margins
      }

      doc.setFont('times', 'bold')
      doc.text('Remarks:', headerX, remarksY)
      
      let lastY = remarksY + spacingAfterPreviousText
      const remarks = this.project.remarks ? this.project.remarks.map(({ message }) => message) : []
      const remarksStr = remarks.join('\n')
      doc.setFont('times', 'normal')
      doc.text(remarksStr, headerX, lastY, remarksOptions)

      const getTextDimensions = doc.getTextDimensions(remarksStr)
      const hasAdditionalLines = this.hasAdditionalLines(getTextDimensions.w, remarksOptions.maxWidth)
      let additionalLines = 0
      if (hasAdditionalLines) {
        additionalLines = Math.floor(getTextDimensions.w / remarksOptions.maxWidth)
      }
      additionalLines = additionalLines > 2 ? additionalLines : 2

      doc.setLineWidth(0.01)
      for (let i = 0; i <= additionalLines; i++) {
        const currentY = lastY + (getTextDimensions.h * i) + 0.02
        doc.line(headerX, currentY, width - 1, currentY)
        if (i === additionalLines) {
          lastY = currentY
        }
      }

      return lastY
    },
    addPreparedBy (doc, width, spacingAfterPreviousText, y) {
      const headerX = 1
      const startOfTextSecondCol =  (width / 2) - 0.3
      let lastY = y;
    
      if (lastY > 1) {
        lastY += 0.3
      } else {
        this.addPageBorder(doc)
      }

      const projectEngineer = this.project.createdBy ? this.project.createdBy.name : ''
      const { campus: { director, fadChief } } = this.project
      doc.text('Prepared by:',  headerX, lastY)

      lastY += 0.6
      doc.setFont('times', 'bold')
      doc.text(projectEngineer, headerX, lastY)

      lastY += spacingAfterPreviousText
      doc.setFont('times', 'italic')
      doc.text('Project Engineer / ResidentEngineer', headerX, lastY)

      lastY += 0.6
      doc.setFont('times', 'normal')
      doc.text('Verified by:', headerX, lastY)
      doc.text('Submitted by:', startOfTextSecondCol, lastY)

      lastY += 0.6
      doc.setFont('times', 'bold')
      doc.text(fadChief || '', headerX, lastY)
      doc.text(director || '', startOfTextSecondCol, lastY)
      
      lastY += 0.2
      doc.setFont('times', 'italic')
      doc.text('FAD Chief / SAO', headerX, lastY)
      doc.text('Campus Director', startOfTextSecondCol, lastY)

      lastY += 0.6
      doc.setFont('times', 'normal')
      doc.text('Recommended for CPES:', headerX, lastY)
      doc.text('Scheduled for CPES:', startOfTextSecondCol, lastY)

      lastY += 0.3
      doc.line(headerX, lastY, 3.8, lastY)
      doc.line(3.9, lastY, 7.5, lastY)

      return lastY
    },
    addPageBorder (doc) {
      const width = doc.internal.pageSize.getWidth()
      const height = doc.internal.pageSize.getHeight()
      const borderGap = 0.6

      doc.setLineWidth(0.01)
      doc.line(borderGap, borderGap, width - borderGap, borderGap)  //top
      doc.line(borderGap, height- borderGap, width - borderGap, height- borderGap)   //bottom
      doc.line(borderGap, borderGap, borderGap, height- borderGap)   //left
      doc.line(width - borderGap, borderGap, width - borderGap, height- borderGap)   //right
      doc.line(borderGap, borderGap, width - borderGap, borderGap)  //top
    }
  }
}
</script>
