<!--
- File name: CopyLibIcon.vue
-
- Program description:
- Component used displaying button for
- copying Line Item Budget
-->

<template>
  <v-row>
    <v-col cols="2">
      <v-btn
        color="primary"
        block
        :disabled="isLoading"
        :loading="isLoading"
        @click="onCopyLib()"
      >
        COPY {{ isBOQ ? 'BOQ' : 'LIB' }}
      </v-btn>
    </v-col>
  </v-row>
</template>

<script>
import { mapFields } from 'vuex-map-fields'

export default {
  name: 'CopyLibButton',
  props: {
    currentExpensesArray: {
      type: Array,
      default: () => []
    },
    isLoading: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    ...mapFields('lineItemBudget', {
      lineItemBudgetArray: 'lineItemBudgetArray',
      isBOQ: 'isBOQ'
    })
  },
  methods: {
    onCopyLib () {
      const { budgetArray, inCurrentExpensesArray } = this.filterLineItemBudget()

      this.$emit('copy-lib', budgetArray)
      this.successfullyCopied(inCurrentExpensesArray)
    },
    filterLineItemBudget () {
      const budgetArray = this.lineItemBudgetArray || []

      return budgetArray.reduce((acc, val) => {
        if (!val.isHeader) {
          const isInCurrentExpensesArray = this.isInCurrentExpensesArray(val)

          if (!isInCurrentExpensesArray) {
            const pshsFund = parseFloat(val.pshsFund) || 0
            const otherFund = parseFloat(val.otherFund) || 0
            const amount = parseFloat(val.amount) || 0

            acc.budgetArray.push({
              itemType: val.itemType,
              itemName: val.itemName,
              quantity: val.quantity,
              unit: val.unit,
              actualExpenses: this.isBOQ ? amount : (pshsFund + otherFund),
              total: val.total,
              remarks: val.remarks,
              isCopy: true,
              expectedStartDate: val.expectedStartDate,
              expectedCompletionDate: val.expectedCompletionDate
            })
          } else {
            acc.inCurrentExpensesArray.push(val.itemName)
          }
        }

        return acc
      }, { budgetArray: [], inCurrentExpensesArray: [] })
    },
    toLowerCase (val = {}, name = '') {
      return val ? val[`${name}`].toLowerCase() : ''
    },
    isInCurrentExpensesArray (val = {}) {
      const valItemName = this.toLowerCase(val, 'itemName')
      const valItemTypeName = this.toLowerCase(val.itemType, 'name')

      return this.currentExpensesArray.some(current => {
        const currentItemName = current.itemName ? current.itemName.toLowerCase() : ''
        const currentItemTypeName = current.itemType ? current.itemType.name.toLowerCase() : ''

        return (currentItemName === valItemName) && (currentItemTypeName === valItemTypeName)
      })
    },
    successfullyCopied (inCurrentExpensesArray) {
      const hasInCurrentExpenses = inCurrentExpensesArray.length > 0
      const hasInCurrentExpensesMessage = () => {
        let formattedItemsMessage = inCurrentExpensesArray.join(', ').toLowerCase()
        formattedItemsMessage = formattedItemsMessage.replace(/,(?=[^,]+$)/, ' and')
        return `Item ${formattedItemsMessage} was already listed.`
      }

      this.$store.dispatch({
        type: 'customDialog/showDialog',
        isSuccess: true,
        message: hasInCurrentExpenses
          ? hasInCurrentExpensesMessage()
          : `${this.isBOQ ? 'Bill of Quantity' : 'Line Item Budget'} copied successfully.`
      })
    }
  }
}
</script>
