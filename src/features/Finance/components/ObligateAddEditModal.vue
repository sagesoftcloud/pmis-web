<!--
- File name: ObligateAddEditModal.vue
-
- Program description:
- Modal used for adding and editing
- finance data and to copy data
- from the line item budget.
-->

<template>
  <v-dialog
    v-model="isAddEditModalOpened"
    persistent
    :retain-focus="false"
    min-width="500"
  >
    <v-card
      min-width="500"
      class="overflow-x-hidden"
    >
      <v-card-title>
        {{ title }}
        <v-btn
          v-if="model === 'addChecks'"
          class="ml-5"
          color="success"
          @click="onSetToCompleted"
        >
          Set To Completed
        </v-btn>
      </v-card-title>

      <br>
      <ObligateModalTable />
      <v-container
        v-if="model === 'obligate'"
        class="ma-5"
        :style="{ width: '80%' }"
      >
        <v-row>
          <v-col cols="12">
            <v-btn
              v-if="!didCopyLib"
              class="text-capitalize mr-5"
              color="primary"
              :disabled="false"
              :loading="false"
              @click="onCopyActualExpenses()"
            >
              Copy Actual Expenses
            </v-btn>
          </v-col>
        </v-row>
        <v-row>
          <v-col
            cols="3"
          >
            <v-select
              v-model="itemType"
              class="required-field"
              dense
              :items="itemTypeItems"
              item-text="name"
              item-value="name"
              label="Item Type"
              outlined
              :error-messages="genericError('itemType', 'Item Type')"
              @blur="onVuelidate('itemType')"
              @input="onVuelidate('itemType')"
            />
          </v-col>
          <v-col
            cols="3"
          >
            <v-text-field
              v-model="itemName"
              class="required-field"
              dense
              label="Name"
              outlined
              :error-messages="genericError('itemName', 'Name')"
              @blur="onVuelidate('itemName')"
              @input="onVuelidate('itemName')"
            />
          </v-col>
          <v-col
            cols="2"
          >
            <TextFieldMoney
              v-model="quantity"
              class="required-field"
              label="Quantity"
              :outlined="true"
              :options="{
                locale: 'en-US',
                precision: 2,
                length: 12
              }"
              :dense="true"
              :error-messages="genericError('quantity', 'Quantity')"
              @input="onVuelidate('quantity')"
            />
          </v-col>
          <v-col
            cols="2"
          >
            <v-text-field
              v-model="unit"
              class="required-field"
              dense
              label="Unit"
              outlined
              :error-messages="genericError('unit', 'Unit')"
              @blur="onVuelidate('unit')"
              @input="onVuelidate('unit')"
            />
          </v-col>
          <v-col
            cols="2"
          >
            <v-select
              v-model="supplier"
              class="required-field"
              dense
              :items="supplierItems"
              label="Supplier"
              outlined
              :error-messages="genericError('supplier', 'Supplier')"
              @blur="onVuelidate('supplier')"
              @input="onVuelidate('supplier')"
            />
          </v-col>
        </v-row>
        <br>
        <v-row>
          <v-col
            cols="2"
          >
            <DateField
              :date-value="obligationDate"
              label="Obligation Date"
              date-class="required-field"
              is-clearable
              is-dense
              :error-messages="genericError('obligationDate', 'Obligation Date')"
              @input="obligationDate = $event,onVuelidate('obligationDate')"
              @blur="onVuelidate('obligationDate')"
            />
          </v-col>
          <v-col
            cols="2"
          >
            <v-text-field
              v-model="ORNumber"
              class="required-field"
              dense
              label="ORS #"
              outlined
              :error-messages="genericError('ORNumber', 'ORS Number')"
              @blur="onVuelidate('ORNumber')"
              @input="onVuelidate('ORNumber')"
            />
          </v-col>
          <v-col
            cols="2"
          >
            <TextFieldMoney
              v-model="obligatedAmount"
              class="required-field"
              label="Obligated Amount"
              :outlined="true"
              :options="{
                locale: 'en-US',
                precision: 2,
                length: 12
              }"
              :dense="true"
              :error-messages="genericError('obligatedAmount', 'Obligated Amount')"
              @input="onVuelidate('obligatedAmount')"
            />
          </v-col>
          <v-col
            cols="2"
          >
            <v-text-field
              v-model="particulars"
              class="required-field"
              dense
              label="Particulars"
              outlined
              :error-messages="genericError('particulars', 'Particulars')"
              @blur="onVuelidate('particulars')"
              @input="onVuelidate('particulars')"
            />
          </v-col>
          <v-col
            cols="2"
          >
            <v-text-field
              v-model="payee"
              dense
              label="Payee"
              :disabled="false"
              :loading="false"
              outlined
              :error-messages="genericError('payee', 'Payee')"
              @blur="onVuelidate('payee')"
              @input="onVuelidate('payee')"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="12">
            <v-btn
              class="text-capitalize mr-5"
              color="primary"
              width="150"
              @click="onAddNewOrUpdate()"
            >
              Add New
            </v-btn>
          </v-col>
        </v-row>
      </v-container>
      <br>
      <br>
      <SaveCancelButtons
        :disabled="!obligateArray.length"
        save-btn-disabled-id="btn-save"
        :is-loading="false"
        class="mr-5 pb-10"
        @save="onSave()"
        @cancel="onCancel()"
      />
    </v-card>
  </v-dialog>
</template>

<script>
import crud from '@/rest/crud'

import { mapFields } from 'vuex-map-fields'
import { validationMixin, validationErrors } from '@/utils/validations'
import { stripCommas } from '@/utils/helpers'
import financeValidations from '../validations/finance'

import DateField from '../../../components/etc/DateField.vue'
import SaveCancelButtons from '../../ProjectDetails/components/buttons/SaveCancelButtons.vue'
import ObligateModalTable from './ObligateModalTable.vue'
import TextFieldMoney from '@/features/ProjectDetails/components/TextFieldMoney.vue'

export default {
  name: 'ObligateAddEditModal',
  components: {
    SaveCancelButtons,
    DateField,
    ObligateModalTable,
    TextFieldMoney
  },
  mixins: [
    validationMixin
  ],
  data: () => ({
    itemType: '',
    itemName: '',
    quantity: '',
    unit: '',
    supplier: '',
    obligationDate: '',
    obligatedAmount: '',
    ORNumber: '',
    particulars: '',
    payee: '',
    didCopyLib: false
  }),
  computed: {
    ...validationErrors,
    ...mapFields('finance', {
      approvedProposedBudget: 'approvedProposedBudget',
      isAddEditModalOpened: 'isAddEditModalOpened',
      obligateArray: 'obligateArray',
      obligatedAmountTotal: 'obligatedAmount',
      actualExpensesArray: 'actualExpensesArray',
      editId: 'editId',
      editGroup: 'editGroup',
      supplierItems: 'supplierItems',
      itemTypeItems: 'itemTypeItems',
      model: 'model',
      _id: '_id'
    }),
    title () {
      const titleOptions = {
        obligate: 'Obligation',
        addDisbursement: 'Disbursement',
        addChecks: 'Payment'
      }

      return titleOptions[`${this.model}`] || 'Edit Items'
    },
    operation () {
      return this.$route.params.operation
    },
    id () {
      return this.$route.params.id
    },
    obligateGrandTotal () {
      return this.obligateArray.reduce((acc, curr) => acc + parseFloat(curr.obligatedAmount), 0)
    }
  },
  methods: {
    onCancel () {
      this.isAddEditModalOpened = false
      this.resetData()
      this.$emit('get-array')
    },
    getItemCategory (itemType) {
      const foundItemType = this.itemTypeItems.find(item => itemType === item.name)
      return foundItemType && foundItemType.itemCategory
    },
    calculateTotal (items, field) {
      return items.reduce((total, itemGroup) => {
        return total + itemGroup.items.reduce((groupTotal, item) => {
          return groupTotal + parseFloat(item[`${field}`] || 0)
        }, 0)
      }, 0)
    },
    onCopyActualExpenses () {
      if (this.actualExpensesArray.length < 1) {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: false,
          message: 'No details were found. Please include additional details in the actual expenses.'
        })
        return
      }

      const inObligateArray = []
      this.actualExpensesArray.forEach(item => {
        if (!this.isInObligateArray(item)) {
          const itemCategory = this.getItemCategory(item.itemType)
          const data = {
            tempId: crypto.randomUUID(),
            itemType: item.itemType,
            itemCategory,
            name: item.name,
            quantity: parseFloat(item.quantity),
            unit: item.unit,
            supplier: '',
            obligationDate: '',
            obligatedAmount: '',
            ORNumber: '',
            particulars: '',
            payee: ''
          }
          this.obligateArray.push(data)
        } else {
          inObligateArray.push(item.name)
        }
      })

      const hasInObligateMessage = () => {
        let formattedItemsMessage = inObligateArray.join(', ').toLowerCase()
        formattedItemsMessage = formattedItemsMessage.replace(/,(?=[^,]+$)/, ' and')
        return `Item ${formattedItemsMessage} was already listed.`
      }

      const hasInObligate = inObligateArray.length > 0
      this.$store.dispatch({
        type: 'customDialog/showDialog',
        isSuccess: true,
        message: hasInObligate
          ? hasInObligateMessage()
          : 'Item/s from Actual Expenses copied successfully.'
      })
      this.didCopyLib = true
    },
    onSetToCompleted () {
      const payload = this.getSchema()
      const hasIncompleteItems = payload.hasIncompleteItems
      if (hasIncompleteItems) {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          message: 'Please provide values for all the required fields.'
        })
      } else {
        this.$store.commit({
          type: 'confirmationDialog/SET_STATE',
          isSuccess: !hasIncompleteItems,
          title: 'Do you want to continue?',
          message: 'Note that once marked as completed, finance details cannot be modified.',
          callback: async () => {
            const resp = await crud(`finance/${this._id}/setToCompleted`).update(null, payload)
            const data = await resp.json()
            this.$store.dispatch({
              type: 'customDialog/showDialog',
              isSuccess: resp.ok,
              message: resp.ok ? 'Finance record has been successfully set to completed.' : data.error
            })
            this.isAddEditModalOpened = false
            this.resetData()
            this.$emit('reload')
          },
          show: true
        })
      }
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
    onAddNewOrUpdate () {
      this.$v.$touch()

      if (!this.$v.$invalid) {
        const itemCategory = this.getItemCategory(this.itemType)
        const data = {
          tempId: crypto.randomUUID(),
          itemType: this.itemType,
          itemCategory,
          name: this.itemName,
          quantity: parseFloat(this.quantity),
          unit: this.unit,
          supplier: this.supplier,
          obligationDate: this.obligationDate,
          obligatedAmount: parseFloat(this.obligatedAmount),
          ORNumber: this.ORNumber,
          particulars: this.particulars,
          payee: this.payee
        }

        this.obligateArray.push(data)
        this.resetData()
      }
    },
    getSupplierItem (supplier) {
      return this.supplierItems.find(item => item.name === supplier)
    },
    getSupplierPayload (supplier) {
      if (typeof supplier === 'string') {
        const foundSupplier = this.supplierItems.find(item => item.name === supplier)
        return foundSupplier && foundSupplier._id
      }
      return supplier && supplier._id
    },
    getSchema () {
      const itemTypes = [...new Set(this.obligateArray.map(item => item.itemType))]
      let hasIncompleteItems = false
      const obligatedItem = itemTypes.map(type => {
        const items = this.obligateArray.filter(item => item.itemType === type)
          .map(item => {
            if (this.model === 'obligate' && (!item.unit || !item.supplier || !item.obligationDate || parseFloat(item.obligatedAmount) <= 0.00 || !item.ORNumber || !item.particulars)) {
              hasIncompleteItems = true
            }
            if (this.model === 'addDisbursement' && (parseFloat(item.gross) <= 0.00 || item.DVNumber === 'N/A')) {
              hasIncompleteItems = true
            }
            if (this.model === 'addChecks' && (!item.date || item.checkOrADANumber === 'N/A')) {
              hasIncompleteItems = true
            }
            const netAmount = parseFloat(item.gross) - parseFloat(item.taxAmount) - parseFloat(item.LDOtherDeduction)

            return {
              itemType: item.itemType,
              name: item.name,
              quantity: parseFloat(item.quantity),
              unit: item.unit,
              supplier: item.supplier,
              obligationDate: item.obligationDate,
              obligatedAmount: parseFloat(item.obligatedAmount),
              ORNumber: item.ORNumber,
              particulars: item.particulars,
              payee: item.payee,
              gross: parseFloat(item.gross),
              unpaidObligation: parseFloat(item.unpaidObligation),
              DVNumber: item.DVNumber,
              isVatable: item.isVatable,
              isTaxable: item.isTaxable,
              ewt: item.ewt,
              cvat: item.cvat,
              pcv: item.pcv,
              taxPercentage: parseFloat(item.taxPercentage),
              pcvTaxPercentage: parseFloat(item.pcvTaxPercentage),
              taxAmount: parseFloat(item.taxAmount),
              taxableAmount: parseFloat(item.taxableAmount),
              LDOtherDeduction: parseFloat(item.LDOtherDeduction),
              netAmount,
              date: item.date,
              checkOrADANumber: item.checkOrADANumber
            }
          })
        const subtotal = items.reduce((acc, curr) => acc + parseFloat(curr.obligatedAmount), 0)

        return {
          itemType: type,
          subtotal,
          items
        }
      })

      return {
        obligatedItem,
        obligatedAmount: this.obligateGrandTotal,
        hasIncompleteItems
      }
    },
    isInObligateArray (val = {}) {
      const valItemName = val.name.toLowerCase()
      const valItemTypeName = val.itemType.toLowerCase()

      return this.obligateArray.some(current => {
        const currentItemName = current.name ? current.name.toLowerCase() : ''
        const currentItemTypeName = current.itemType ? current.itemType.toLowerCase() : ''

        return (currentItemName === valItemName) && (currentItemTypeName === valItemTypeName)
      })
    },
    onSave () {
      const payload = this.getSchema()

      const fieldsNotClosed = !!this.editId || !!this.editGroup

      if (fieldsNotClosed || (this.model !== 'addChecks' && payload.hasIncompleteItems)) {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: false,
          message: fieldsNotClosed ? 'Close all table fields first.' : 'Please provide values for all the required fields.'
        })
        return
      }

      const saveData = async () => {
        const resp = await crud(`finance/${this._id}/${this.model}`).update(null, payload)
        const data = await resp.json()
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: resp.ok,
          message: resp.ok ? 'Item/s successfully updated.' : data.error
        })
        this.isAddEditModalOpened = false
        this.resetData()
        this.$emit('reload')
      }

      const tableDisbursement = this.calculateTotal(payload.obligatedItem, 'gross')
      const tableObligatedAmount = this.calculateTotal(payload.obligatedItem, 'obligatedAmount')
      const obligatedAmountExceeded = tableObligatedAmount > this.approvedProposedBudget
      const disbursementExceeded = tableDisbursement > tableObligatedAmount

      if (disbursementExceeded && this.model === 'addDisbursement') {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: false,
          message: 'Disbursement Amount exceeded the Obligation Amount.',
          callback: () => {
          }
        })

        return
      }

      if (obligatedAmountExceeded && this.model === 'obligate') {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: false,
          message: 'Obligated Amount exceeded the Proposed Budget.',
          callback: () => {
          }
        })
      } else {
        saveData()
      }
    },
    resetData () {
      this.itemType = null
      this.itemName = null
      this.quantity = null
      this.unit = null
      this.supplier = null
      this.obligationDate = null
      this.obligatedAmount = null
      this.ORNumber = null
      this.particulars = null
      this.didCopyLib = false
      this.payee = null
      this.editId = ''
      this.editGroup = ''
      this.$v.$reset()
    }
  },
  validations () {
    return financeValidations(this)
  }
}
</script>
