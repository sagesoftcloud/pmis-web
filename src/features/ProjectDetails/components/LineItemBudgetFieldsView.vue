<!--
- File name: LineItemBudgetFieldsViews.vue
-
- Program description:
- Component used for displaying line
- item budget and bill of quantity
- data in tabular form
-->

<template>
  <div class="pa-0">
    <div
      v-if="budgetArray.length === 0"
      class="px-5"
    >
      <table>
        <tr
          class="height-56"
          :style="{
            backgroundColor: '#EFEFEF'
          }"
        >
          <th
            v-for="(header, headerIndex) in displayTableHeaders"
            :key="`header-${headerIndex}`"
            :colspan="header.colspan || '1'"
            class="text-start"
            :class="header.className || ''"
          >
            {{ header.text }}
          </th>
        </tr>
        <tr
          v-if="isLineItemBudget && !isBoqBudget"
          class="height-56"
        >
          <td colspan="3" />
          <td>PSHS</td>
          <td>Other Source</td>
        </tr>
        <tr class="height-56 row-border-top-bottom" />
        <tr class="height-56 row-border-bottom" />
        <tr
          v-if="!isLineItemBudget || isBoqBudget"
          class="height-56 row-border-bottom"
        />
      </table>
    </div>
    <div
      v-else
      class="px-5"
    >
      <table>
        <tr
          class="height-56"
          :style="{
            backgroundColor: '#EFEFEF'
          }"
        >
          <th
            v-for="(header, headerIndex) in displayTableHeaders"
            :key="`header-${headerIndex}`"
            :colspan="header.colspan || '1'"
            class="text-start"
            :class="header.className || ''"
          >
            {{ header.text }}
          </th>
        </tr>
        <tr
          v-if="isLineItemBudget && !isBoqBudget"
          class="height-56"
        >
          <td colspan="4" />
          <td>PSHS</td>
          <td>Other Source</td>
        </tr>
        <tr
          v-for="(budget, budgetIndex) in budgetArray"
          :key="`budget-${budgetIndex}`"
          class="height-56"
          :class="budgetIndex === 0 ? 'row-border-top-bottom' : 'row-border-bottom'"
        >
          <td
            class="pl-3"
            :style="{ maxWidth: '150px' }"
          >
            <v-select
              v-if="budgetIndex === editIndex"
              v-model="itemType"
              dense
              :items="itemTypeItems"
              class="mr-3 mb-n5"
              item-text="name"
              item-id="_id"
              return-object
              :error-messages="genericError('itemType', 'Item Type')"
              @blur="onVuelidate('itemType')"
              @input="onVuelidate('itemType')"
            />
            <span v-else>{{ budget.itemType.name }}</span>
          </td>
          <td :style="{ maxWidth: '200px' }">
            <v-text-field
              v-if="budgetIndex === editIndex"
              v-model="itemName"
              dense
              class="mr-3 mb-n5"
              :error-messages="genericError('itemName', 'Item Name')"
              @blur="onVuelidate('itemName')"
              @input="onVuelidate('itemName')"
            />
            <span v-else>{{ budget.itemName }}</span>
          </td>
          <td
            style="width: 120px;"
          >
            <TextFieldMoney
              v-if="budgetIndex === editIndex"
              id="quantity"
              v-model="quantity"
              class="mr-3 mb-n5"
              :dense="true"
              :outlined="false"
              :options="{
                locale: 'en-US',
                precision: 2,
                length: 12
              }"
              :error-messages="genericError('quantity', 'Quantity')"
              @input="onVuelidate('quantity')"
            />
            <span v-else>{{ formatNumberWithCommas(budget.quantity, true) }}</span>
          </td>
          <td
            style="width: 200px;"
          >
            <v-text-field
              v-if="budgetIndex === editIndex"
              v-model="unit"
              dense
              class="mr-3 mb-n5"
              :error-messages="genericError('unit', 'Unit')"
              @blur="onVuelidate('unit')"
              @input="onVuelidate('unit')"
            />
            <span
              v-else
              class="pr-2"
            >{{ budget.unit }}</span>
          </td>
          <template v-if="isLineItemBudget && !isBoqBudget">
            <td
              style="width: 150px;"
            >
              <TextFieldMoney
                v-if="budgetIndex === editIndex"
                id="pshsFund"
                v-model="pshsFund"
                class="mr-3 mb-n5"
                :dense="true"
                :outlined="false"
                :options="{
                  locale: 'en-US',
                  precision: 2,
                  length: 12
                }"
                :error-messages="genericError('pshsFund', 'PSHS Fund')"
                @input="onVuelidate('pshsFund')"
              />
              <span v-else>{{ budget.pshsFund > 0 ? formatNumberWithCommas(budget.pshsFund, true) : '' }}</span>
            </td>
            <td
              style="width: 150px;"
            >
              <TextFieldMoney
                v-if="budgetIndex === editIndex"
                id="otherFund"
                v-model="otherFund"
                class="mr-3 mb-n5"
                :dense="true"
                :outlined="false"
                :options="{
                  locale: 'en-US',
                  precision: 2,
                  length: 12
                }"
                :error-messages="genericError('otherFund', 'Other Fund')"
                @input="onVuelidate('otherFund')"
              />
              <span v-else>{{ budget.otherFund > 0 ? formatNumberWithCommas(budget.otherFund, true) : '' }}</span>
            </td>
          </template>
          <template v-else-if="isLineItemBudget && isBoqBudget">
            <td
              colspan="2"
              style="width: 100px;"
            >
              <TextFieldMoney
                v-if="budgetIndex === editIndex"
                id="amount"
                v-model="amount"
                class="mr-3 mb-n5"
                :dense="true"
                :outlined="false"
                :options="{
                  locale: 'en-US',
                  precision: 2,
                  length: 12
                }"
                :error-messages="genericError('amount', 'Amount')"
                @input="onVuelidate('amount')"
              />
              <span v-else>{{ formatNumberWithCommas(budget.amount, true) }}</span>
            </td>
            <td
              colspan="2"
              style="width: 150px;"
            >
              <DateField
                v-if="budgetIndex === editIndex"
                :date-value="expectedStartDate"
                date-class="mr-3 mb-n5"
                is-clearable
                is-dense
                :is-outlined="false"
                :error-messages="genericError('expectedStartDate', isLineItemBudget ? 'Expected Starting Date' : 'Actual Starting Date')"
                @input="onInputExpectedDate('expectedStartDate', $event), onVuelidate('expectedStartDate')"
                @blur="onVuelidate('expectedStartDate')"
              />
              <span v-else>{{ budget.expectedStartDate }}</span>
            </td>
            <td
              colspan="2"
              style="width: 150px;"
            >
              <DateField
                v-if="budgetIndex === editIndex"
                :date-value="expectedCompletionDate"
                date-class="mr-3 mb-n5"
                is-clearable
                is-dense
                :min-date-value="expectedStartDate"
                use-min-date
                :is-outlined="false"
                :error-messages="genericError('expectedCompletionDate', isLineItemBudget ? 'Expected Completion Date' : 'Actual Completion Date')"
                @input="onInputExpectedDate('expectedCompletionDate', $event), onVuelidate('expectedCompletionDate')"
                @blur="onVuelidate('expectedCompletionDate')"
              />
              <span v-else>{{ budget.expectedCompletionDate }}</span>
            </td>
          </template>
          <template v-else>
            <td
              colspan="2"
              style="width: 100px;"
            >
              <TextFieldMoney
                v-if="budgetIndex === editIndex"
                id="actualExpenses"
                v-model="actualExpenses"
                class="mr-3 mb-n5"
                :dense="true"
                :disabled="true"
                :outlined="false"
                :options="{
                  locale: 'en-US',
                  precision: 2,
                  length: 12
                }"
                :error-messages="genericError('actualExpenses', 'Actual Expenses')"
                @input="onVuelidate('actualExpenses')"
              />
              <span v-else>{{ formatNumberWithCommas(budget.actualExpenses, true) }}</span>
            </td>
            <td
              v-if="isBoqBudget"
              colspan="2"
              style="width: 150px;"
            >
              <v-text-field
                v-if="budgetIndex === editIndex"
                v-model="tempBudgetTotal"
                dense
                class="mr-3 mb-n5"
                disabled
              />
              <span v-else>{{ previewActualExpenseTotal(budget.actualExpenses, budget.quantity ) }}</span>
            </td>
            <td
              v-if="isBoqBudget"
              colspan="2"
              style="width: 150px;"
            >
              <DateField
                v-if="budgetIndex === editIndex"
                :date-value="expectedStartDate"
                date-class="mr-3 mb-n5"
                is-clearable
                is-dense
                :is-outlined="false"
                :error-messages="genericError('expectedStartDate', isLineItemBudget ? 'Expected Starting Date' : 'Actual Starting Date')"
                @input="onInputExpectedDate('expectedStartDate', $event), onVuelidate('expectedStartDate')"
                @blur="onVuelidate('expectedStartDate')"
              />
              <span v-else>{{ budget.expectedStartDate }}</span>
            </td>
            <td
              v-if="isBoqBudget"
              colspan="2"
              style="width: 150px;"
            >
              <DateField
                v-if="budgetIndex === editIndex"
                :date-value="expectedCompletionDate"
                date-class="mr-3 mb-n5"
                is-clearable
                is-dense
                :is-outlined="false"
                :min-date-value="expectedStartDate"
                use-min-date
                :error-messages="genericError('expectedCompletionDate', isLineItemBudget ? 'Expected Completion Date' : 'Actual Completion Date')"
                @input="onInputExpectedDate('expectedCompletionDate', $event), onVuelidate('expectedCompletionDate')"
                @blur="onVuelidate('expectedCompletionDate')"
              />
              <span v-else>{{ budget.expectedCompletionDate }}</span>
            </td>
          </template>
          <td>
            <v-text-field
              v-if="budgetIndex === editIndex"
              v-model="remarks"
              dense
              class="mb-n5"
              :error-messages="genericError('remarks', 'Remarks')"
              @blur="onVuelidate('remarks')"
              @input="onVuelidate('remarks')"
            />
            <span v-else>{{ budget.remarks }}</span>
          </td>
          <td class="text-end pr-3">
            <v-btn
              color="black"
              class="mr-n3"
              :disabled="isLoading || (budgetIndex === editIndex)"
              :loading="isLoading"
              icon
              @click="onDelete(budgetIndex)"
            >
              <v-icon>
                mdi-trash-can
              </v-icon>
            </v-btn>
            <v-btn
              color="black"
              icon
              class="mr-n3"
              :disabled="isLoading || (budgetIndex === editIndex)"
              :loading="isLoading"
              @click="onEdit(budgetIndex)"
            >
              <v-icon>
                mdi-pencil-box-outline
              </v-icon>
            </v-btn>
            <v-btn
              v-if="budgetIndex === editIndex"
              color="black"
              class="mr-n3"
              icon
              @click="onCancelEdit"
            >
              <v-icon>
                mdi-content-save
              </v-icon>
            </v-btn>
          </td>
        </tr>
      </table>
    </div>
  </div>
</template>

<script>
import { mapFields } from 'vuex-map-fields'
import { validationMixin, validationErrors } from '@/utils/validations'
import { formatNumberWithCommas, onKeydownDecimal, stripCommas } from '@/utils/helpers'
import DateField from '../../../components/etc/DateField.vue'
import lineItemBudgetValidations from '../validations/lineItemBudget'
import TextFieldMoney from './TextFieldMoney.vue'

export default {
  name: 'LineItemBudgetFieldsView',
  components: {
    DateField,
    TextFieldMoney
  },
  mixins: [
    validationMixin
  ],
  props: {
    budgetArray: {
      type: Array,
      default: () => []
    },
    editIndex: {
      type: Number,
      default: -1
    },
    isLineItemBudget: {
      type: Boolean,
      default: false
    },
    isLoading: {
      type: Boolean,
      default: false
    },
    isBoqBudget: {
      type: Boolean,
      default: false
    }
  },
  data: () => ({
    itemType: null,
    itemName: '',
    quantity: null,
    unit: '',
    pshsFund: null,
    otherFund: null,
    actualExpenses: null,
    amount: null,
    remarks: '',
    expectedStartDate: null, // this is also the actual start date
    expectedCompletionDate: null, // this is also the actual completion date
    tempTotal: 0,
    budgetExceeded: false,
    tempBudgetTotal: null
  }),
  computed: {
    ...validationErrors,
    ...mapFields('project', ['abc']),
    ...mapFields('lineItemBudget', {
      itemTypeItems: 'itemTypeItems',
      infraActualExpensesArray: 'infraActualExpensesArray',
      isBOQ: 'isBOQ'
    }),
    displayTableHeaders () {
      const headers = [
        { text: 'ITEM TYPE', className: 'pl-3' },
        { text: 'ITEM NAME' },
        { text: 'QUANTITY' },
        { text: 'UNIT' },
        { text: 'SOURCE OF FUNDS', colspan: '2' },
        { text: 'REMARKS' },
        { text: 'ACTION', className: 'text-end pr-3' }
      ]

      if (!this.isLineItemBudget) {
        headers[4].text = 'ITEM AMOUNT'
        if (this.isBoqBudget) headers.splice(5, 0, { text: 'ACTUAL EXPENSES TOTAL', colspan: '2' }, { text: 'START DATE', colspan: '2' }, { text: 'EXPECTED COMPLETION DATE', colspan: '2' })
      }

      if (this.isLineItemBudget && this.isBoqBudget) {
        headers[4].text = 'ITEM AMOUNT'
        headers.splice(5, 0, { text: 'START DATE', colspan: '2' }, { text: 'EXPECTED COMPLETION DATE', colspan: '2' })
      }

      return headers
    }
  },
  watch: {
    quantity (newVal) {
      if (newVal) {
        this.tempBudgetTotal = this.previewActualExpenseTotal(this.actualExpenses, this.quantity)
      }
    }
  },
  created () {
    this.computeTempTotal()
  },
  methods: {
    previewActualExpenseTotal (quantity, unitAmount) {
      const total = quantity * unitAmount
      return this.formatNumberWithCommas(total, true)
    },
    computeTempTotal () {
      const total = this.budgetArray.reduce((acc, val) => {
        if (!val.isHeader) {
          acc += this.isBoqBudget ? (val.quantity * val.amount) : val.amount
        }
        return acc
      }, 0)
      this.tempTotal = total
    },
    onKeydownDecimal,
    formatNumberWithCommas,
    onDelete (index) {
      this.$emit('delete', index)
    },
    onVuelidate (name) {
      this.$v[`${name}`].$touch()
    },
    onInputDecimal ($event, name) {
      const value = stripCommas($event.target.value)
      const arr = value.toString().split('')
      const foundIndexDecimal = arr.findIndex(val => val === '.')

      if ((foundIndexDecimal === -1) && value) {
        this[`${name}`] = parseInt(value.substring(0, 10), 10)
        this.onVuelidate(name)
        return
      }

      if (
        (foundIndexDecimal > -1) &&
        (arr.length - foundIndexDecimal - 1) > 2
      ) {
        this[`${name}`] = parseFloat(value, 10).toFixed(2)
        $event.preventDefault()
        this.onVuelidate(name)
        return
      }

      this[`${name}`] = value
      this.onVuelidate(name)
    },
    onInputExpectedDate (dateName, $event) {
      if (dateName === 'expectedStartDate') {
        // is completion date greater than start date
        const isCompletionDateGreater = $event ? (this.expectedCompletionDate < $event) : false

        if (!$event || isCompletionDateGreater) {
          this.expectedCompletionDate = null
        }
      } else {
        if ($event && !this.expectedStartDate) {
          this.expectedStartDate = $event
        }
      }
      this[`${dateName}`] = $event
    },
    onCancelEdit () {
      this.$v.$touch()

      if (!this.$v.$invalid) {
        const quantity = this.quantity ? parseFloat(this.quantity) : 0
        const pshsFund = this.pshsFund ? parseFloat(this.pshsFund) : null
        const otherFund = this.otherFund ? parseFloat(this.otherFund) : null
        const actualExpenses = this.actualExpenses ? parseFloat(this.actualExpenses) : null
        const amount = this.amount ? parseFloat(this.amount) : null
        let totalFund = 0

        if (this.isBoqBudget) {
          if (this.isLineItemBudget) {
            totalFund = amount * quantity
          } else {
            totalFund = actualExpenses * quantity
          }
        } else {
          if (this.isLineItemBudget) {
            totalFund = (pshsFund || 0) + (otherFund || 0)
          } else {
            totalFund = actualExpenses
          }
        }

        let data = {
          itemType: this.itemType,
          itemName: this.itemName,
          quantity,
          unit: this.unit,
          pshsFund,
          otherFund,
          amount,
          actualExpenses,
          total: totalFund,
          remarks: this.remarks,
          isCopy: this.isCopy || false
        }

        if (!this.isLineItemBudget && this.isBoqBudget) {
          const prevItem = this.infraActualExpensesArray && this.infraActualExpensesArray.reduce((acc, curr) => {
            if (curr.itemType === this.itemType.name) {
              const findItem = curr.items.find(item => item.name === this.itemName)
              acc = findItem
            }
            return acc
          }, {})
          data.previousQuantity = prevItem && this.quantity !== prevItem.quantity ? prevItem.quantity : null
        }

        if (this.isBoqBudget) {
          data = {
            ...data,
            expectedStartDate: this.expectedStartDate,
            expectedCompletionDate: this.expectedCompletionDate
          }
        }

        this.budgetArray[`${this.editIndex}`] = data
        this.computeTempTotal()
        if (this.isLineItemBudget && this.isBOQ) {
          if (this.tempTotal > this.abc) {
            this.$store.dispatch({
              type: 'customDialog/showDialog',
              isSuccess: false,
              message: 'BOQ grand total should not be greater than the ABC amount.'
            })
            this.budgetExceeded = true
            return
          }
        }
        this.budgetExceeded = false
        this.$emit('cancel-edit')
      }
    },
    onEdit (index) {
      const values = ['itemType', 'itemName', 'quantity', 'unit',
        'pshsFund', 'otherFund', 'amount', 'actualExpenses', 'remarks',
        'expectedStartDate', 'expectedCompletionDate'
      ]
      const selectedBudget = this.budgetArray[`${index}`]
      for (const value of values) {
        this[`${value}`] = selectedBudget[`${value}`]
      }
      this.$emit('edit', index)
    }
  },
  validations () {
    return lineItemBudgetValidations(this)
  }
}
</script>

<style scoped>
  .row-border-top-bottom {
    border-top: 0.3px solid black;
    border-bottom: 0.3px solid black;
  }

  .row-border-bottom {
    border-bottom: 0.3px solid black;
  }

  table {
    width: 100%;
    border-collapse: collapse;
  }

  .height-56 {
    height: 56px;
  }
</style>
