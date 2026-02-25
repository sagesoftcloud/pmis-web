<!--
- File name: LineItemBudgetViewModal.vue
-
- Program description:
- Modal used for displaying
- line item budget and bill of
- quantity data
-->

<template>
  <div>
    <v-dialog
      v-model="isViewModalOpened"
      persistent
      :retain-focus="false"
      width="1300"
    >
      <v-card
        class="pa-10"
        min-height="600"
      >
        <v-row>
          <v-card-title class="px-0 text-h5 d-flex flex-column align-start">
            <p class="mb-3 ml-3">
              {{ isLineItemBudget ? (isBOQ ? 'Bill of Quantity' : 'Line Item Budget') : 'Actual Expenses' }} View
              <ExportActualExpensesBtn
                v-if="!isLineItemBudget"
                :budget-array="budgetArray"
              />
            </p>
            <p
              v-if="isViewingInitialVersion"
              class="mb-0 font-italic text-body-2"
            >
              {{ initialViewingMessage }}
            </p>
          </v-card-title>
        </v-row>

        <table>
          <tr class="height-56 background-color__gray">
            <th
              v-for="(header, headerIndex) in displayHeaders"
              :key="`view-header-${headerIndex}`"
              class="text-start"
              :class="headerIndex === 0 ? 'pl-3' : ''"
              :colspan="header.colspan"
            >
              {{ header.name }}
            </th>
          </tr>
          <tr
            v-if="isLineItemBudget && !isBOQ"
            class="height-56"
          >
            <td colspan="3" />
            <td>PSHS</td>
            <td>Other Source</td>
          </tr>
          <template v-if="displayBudgetArray.length === 0">
            <tr
              v-if="!isLineItemBudget || isBOQ"
              class="height-56"
            >
              <td :colspan="isBOQ ? 8 : 6" />
            </tr>
            <tr
              v-for="number in 4"
              :key="`no-array-${number}`"
              class="height-56"
              :class="(number % 2 === 0) ? '' : 'background-color__gray'"
            >
              <td :colspan="isBOQ ? 9 : 7" />
            </tr>
          </template>
          <template v-else>
            <tr
              v-if="!isLineItemBudget || isBOQ"
              class="height-56"
            />
            <tr
              v-for="(value, valueIndex) in displayBudgetArray"
              :key="`view-value-${valueIndex}`"
              class="height-56"
              :class="value.isHeader ? 'background-color__gray' : ''"
            >
              <template v-if="value.isHeader">
                <td
                  class="font-weight-medium pl-3"
                  :style="{ maxWidth: '200px' }"
                >
                  {{ value.itemTypeName }}
                </td>
                <td :colspan="isBoqActualExpenses ? 5 : 4" />
                <td
                  :colspan="isBoqActualExpenses ? 4 : 3"
                  class="font-weight-medium"
                >
                  {{ formatNumberWithCommas(value.total) }}
                </td>
              </template>
              <template v-else>
                <td
                  v-for="(display, displayIndex) in displayValues"
                  :key="`view-name-value-${displayIndex}`"
                  :class="display.className || ''"
                  :style="{ maxWidth: '200px' }"
                  :colspan="display.colspan"
                >
                  {{
                    display.isNumber ?
                      (value[`${display.name}`] ?
                        formatNumberWithCommas(value[`${display.name}`])
                        : null
                      ) :
                      value[`${display.name}`]
                  }}
                </td>
              </template>
            </tr>
          </template>
          <tr class="background-color__gray font-weight-medium height-56">
            <td />
            <td :colspan="isBoqActualExpenses ? 5 : !isBOQ && isLineItemBudget ? 2 : 4">
              TOTAL
            </td>
            <td
              v-if="!isBOQ && isLineItemBudget"
              :style="{ color: (!isLineItemBudget && hasExceededBudget) ? '#FF0000' : '' }"
            >
              {{ (isLineItemBudget ? lineItemBudgetTotal('pshsFund') : actualExpensesTotal) || null }}
            </td>
            <td v-if="!isBOQ && isLineItemBudget">
              {{ (isLineItemBudget ? lineItemBudgetTotal('otherFund') : actualExpensesTotal) || null }}
            </td>
            <td
              :colspan="isBoqActualExpenses ? 5 : !isBOQ ? 2 : 4"
              :style="{ color: (!isLineItemBudget && hasExceededBudget) ? '#FF0000' : '' }"
            >
              {{ (isLineItemBudget ? lineItemBudgetTotal() : actualExpensesTotal) || null }}
            </td>
          </tr>
        </table>
        <v-row
          v-if="!isLineItemBudget && hasExceededBudget"
          class="font-italic text-end"
          :style="{ color: '#FF0000' }"
        >
          <v-col>
            {{ budgetExceededError }}
          </v-col>
        </v-row>
        <v-row
          class="text-end mt-16"
          align="end"
          align-content="end"
          justify="end"
        >
          <v-col align-self="end">
            <v-btn
              v-if="isViewingInitialVersion"
              class="white--text mr-5"
              color="primary"
              width="100"
              @click="onBackInitialViewing()"
            >
              Back
            </v-btn>
            <v-btn
              v-else
              class="white--text mr-5"
              :disabled="isEditDisabled"
              color="pshs-green"
              width="100"
              @click="onAddItem()"
            >
              {{ displayBudgetArray.length > 0 ? 'EDIT ITEM' : 'ADD ITEM' }}
            </v-btn>
            <v-btn
              color="primary"
              width="100"
              @click="onClose()"
            >
              Close
            </v-btn>
          </v-col>
        </v-row>
        <v-row
          v-if="isLineItemBudget && isLineItemBudgetEdited && !isViewingInitialVersion"
          class="font-italic text-subtitle-2 font-weight-regular"
        >
          <v-col>
            <span>{{ initialRevisedMessage }}</span>
            <span
              class="blue--text cursor--pointer"
              @click="onViewInitialVersion()"
            >
              {{ initialSampleLinkMessage }}
            </span>
          </v-col>
        </v-row>
      </v-card>
    </v-dialog>
    <LineItemBudgetAddEditModal
      @add-edit-item="onAddEditItem($event)"
      @reset-budget-table="populateBudgetArray()"
    />
  </div>
</template>

<script>
import { mapFields } from 'vuex-map-fields'
import { toPercentage, formatNumberWithCommas } from '../../../../utils/helpers'
import lineItemBudgetMixin from '../../mixins/lineItemBudget'

import LineItemBudgetAddEditModal from './LineItemBudgetAddEditModal.vue'
import ExportActualExpensesBtn from '../buttons/ExportActualExpensesBtn.vue'

export default {
  name: 'LineItemBudgetTab',
  components: {
    LineItemBudgetAddEditModal,
    ExportActualExpensesBtn

  },
  mixins: [
    lineItemBudgetMixin
  ],
  data: () => ({
    budgetExceededError: 'The total amount has exceeded the grand total of the estimated budget.',
    initialViewingMessage: 'This is an initial version.',
    initialSampleLinkMessage: '<sample link for initial version>'
  }),
  computed: {
    ...mapFields('lineItemBudget', [
      'isViewModalOpened', 'lineItemBudgetArray',
      'isLineItemBudget', 'actualExpensesArray',
      'isViewingInitialVersion', 'budgetArray',
      'initialLineItemBudgetArray', 'initialActualExpensesArray',
      'isLineItemBudgetEdited', 'isActualExpensesEdited', 'isBOQ'
    ]),
    ...mapFields('project', [
      'projectType',
      'status',
      'projectTypeItems'
    ]),
    isEditDisabled () {
      const libDisabledStatus = ['Suspended', 'Completed', 'Terminated']
      return libDisabledStatus.includes(this.status)
    },
    initialRevisedMessage () {
      return `${this.isBOQ ? 'Bill of Quantity' : 'Line Item Budget'} has been revised.`
    },
    actualExpensesTotal () {
      return this.computeTotal('actualExpensesArray')
    },
    hasExceededBudget () {
      const convertToFloat = (numStr = '') => {
        const num = numStr ? numStr.replaceAll(',', '') : 0

        return parseFloat(num, 10)
      }

      const actualTotal = convertToFloat(this.actualExpensesTotal)
      const lineItemBudgetTotal = convertToFloat(this.lineItemBudgetTotal())

      return actualTotal > lineItemBudgetTotal
    },
    displayBudgetArray () {
      if (this.isLineItemBudget) {
        return this.isViewingInitialVersion ? this.initialLineItemBudgetArray
          : this.lineItemBudgetArray
      }

      return this.isViewingInitialVersion ? this.initialActualExpensesArray
        : this.addQuantityPercent(this.actualExpensesArray)
    },
    displayHeaders () {
      const totalHeader = !this.isLineItemBudget ? 'ACTUAL EXPENSES TOTAL' : 'TOTAL'
      const headers = [
        { name: 'ITEMS' },
        { name: `QUANTITY${this.isBoqActualExpenses ? '(Q)' : ''}` },
        { name: 'UNIT' },
        { name: 'SOURCE OF FUNDS', colspan: '2' },
        { name: totalHeader },
        { name: 'REMARKS' }
      ]

      if (!this.isLineItemBudget) {
        headers[3].name = 'ITEM AMOUNT'
        if (this.isBOQ) {
          headers.splice(2, 0, { name: '(Q)%' })
        }
      }

      if (this.isLineItemBudget && this.isBOQ) {
        headers[3].name = 'ITEM AMOUNT'
      }

      if (this.isBOQ) {
        headers.splice(headers.length - 1, 0, { name: 'WEIGHT EQUIVALENT' })
      }

      return headers
    },
    displayValues () {
      let values = [
        { name: 'itemName', colspan: 1, className: 'pl-3' },
        { name: 'quantity', colspan: 1, isNumber: true, showDecimal: true },
        { name: 'unit', colspan: 1 },
        { name: 'pshsFund', colspan: 1, isNumber: true, showDecimal: true },
        { name: 'otherFund', colspan: 1, isNumber: true, showDecimal: true },
        { name: 'total', colspan: 1, isNumber: true, showDecimal: true },
        { name: 'remarks', colspan: 1 }
      ]
      if (this.isBOQ) {
        values = values.filter(({ name }) => !['otherFund'].includes(name))
        values[3] = {
          name: 'amount',
          colspan: 2,
          isNumber: true,
          showDecimal: true
        }

        values.splice(values.length - 1, 0, {
          name: 'weightEquivalent',
          colspan: 1,
          isNumber: true,
          showDecimal: true
        })
        if (this.isBoqActualExpenses) {
          values.splice(2, 0, {
            name: 'quantityPercent',
            colspan: 1
          })
        }
      }

      if (!this.isLineItemBudget) {
        values = values.filter(({ name }) => !['otherFund'].includes(name))
        const displayIndex = this.isBOQ ? 4 : 3
        values[`${displayIndex}`] = {
          name: 'actualExpenses',
          colspan: 2,
          isNumber: true,
          showDecimal: true
        }
      }

      return values
    },
    isBoqActualExpenses () {
      return !this.isLineItemBudget && this.isBOQ
    }
  },
  watch: {
    isViewModalOpened (val) {
      if (val) {
        this.populateBudgetArray()
      }
    }
  },
  methods: {
    formatNumberWithCommas,
    populateBudgetArray () {
      if (this.lineItemBudgetArray.length > 0) {
        const budgetArray = this.isLineItemBudget ? this.lineItemBudgetArray
          : this.actualExpensesArray

        this.budgetArray = budgetArray.reduce((acc, val) => {
          if (!val.isHeader) {
            acc.push({
              itemType: val.itemType,
              itemName: val.itemName,
              quantity: val.quantity,
              unit: val.unit,
              amount: val.amount || null,
              actualExpenses: val.actualExpenses || null,
              pshsFund: val.pshsFund || null,
              otherFund: val.otherFund || null,
              total: val.total,
              remarks: val.remarks,
              previousQuantity: val.previousQuantity || 0,
              expectedStartDate: val.expectedStartDate,
              expectedCompletionDate: val.expectedCompletionDate
            })
          }

          return acc
        }, [])
      } else {
        this.budgetArray = []
      }
    },
    addQuantityPercent (expenseArray) {
      if (!this.isBoqActualExpenses) {
        return expenseArray
      }
      return expenseArray.map(val => {
        if (val.isHeader) return val
        const actualItem = this.lineItemBudgetArray.find(expected => {
          return !expected.isHeader &&
          (expected.itemType.name === val.itemType.name) &&
          (expected.itemName === val.itemName)
        })
        const quantityPercentage = actualItem && toPercentage(val.quantity / actualItem.quantity, 2)
        const percentage = quantityPercentage || 'N/A'
        val.quantityPercent = percentage
        return {
          ...val,
          quantityPercent: percentage
        }
      })
    },
    lineItemBudgetTotal (field) {
      const totalOf = this.isViewingInitialVersion ? 'initialLineItemBudgetArray'
        : 'lineItemBudgetArray'

      return this.computeTotal(totalOf, field)
    },
    computeTotal (totalOf, field = 'total') {
      const reduced = this[`${totalOf}`].reduce((acc, val) => {
        if (field === 'total' ? val.isHeader : !val.isHeader) {
          acc += val[`${field}`] ? parseFloat(val[`${field}`]) : 0
        }

        return acc
      }, 0)

      if (reduced === 0) {
        return null
      }

      return this.formatNumberWithCommas(reduced)
    },
    onAddItem () {
      this.$store.commit({
        type: 'lineItemBudget/set',
        isAddEditModalOpened: true
      })
    },
    onAddEditItem ($event) {
      this.$_lineItemBudget_sortArray($event)
      const newBudgetArray = this.$_lineItemBudget_addItemTypeHeaders($event, this.isLineItemBudget, this.isBOQ)
      const arrayToUse = this.isLineItemBudget ? 'lineItemBudgetArray' : 'actualExpensesArray'

      this.$store.commit({
        type: 'lineItemBudget/set',
        [`${arrayToUse}`]: newBudgetArray
      })
    },
    onViewInitialVersion () {
      this.$store.commit({
        type: 'lineItemBudget/set',
        isViewingInitialVersion: true
      })
    },
    onClose () {
      this.$store.commit({
        type: 'lineItemBudget/set',
        isViewModalOpened: false,
        isViewingInitialVersion: false
      })

      this.$emit('close')
    },
    onBackInitialViewing () {
      this.$store.commit({
        type: 'lineItemBudget/set',
        isViewingInitialVersion: false
      })
    }
  }
}
</script>

<style scoped>
  .background-color__gray {
    background-color: #EFEFEF;
  }

  .height-56 {
    height: 56px;
  }

  table {
    border-collapse: collapse;
    width: 100%;
  }

  .cursor--pointer {
    cursor: pointer;;
  }
</style>
