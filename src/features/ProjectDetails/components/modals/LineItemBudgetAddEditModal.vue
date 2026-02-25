<!--
- File name: LineItemBudgetAddEditModal.vue
-
- Program description:
- Modal used for adding and editing line
- item budget data and bill of quantity
- required for projects
-->

<template>
  <v-dialog
    v-model="isAddEditModalOpened"
    persistent
    :retain-focus="false"
    min-width="500"
  >
    <v-card
      v-if="hasCsvErrors"
      min-width="500"
      min-height="700"
    >
      <InvalidData
        @go-back="onCloseErrorModal"
      />
    </v-card>
    <v-card
      v-else
      min-width="500"
      class="overflow-x-hidden"
    >
      <v-card-title>
        {{ (editIndex > -1) ? 'Edit' : 'Add' }} Item
      </v-card-title>
      <br>
      <LineItemBudgetFieldsView
        :is-line-item-budget="isLineItemBudget"
        :is-boq-budget="isBOQ"
        :budget-array="budgetArray"
        :edit-index="editIndex"
        :is-loading="isLoading"
        @cancel-edit="resetData"
        @delete="onDelete($event)"
        @edit="onEdit($event)"
      />
      <v-container
        class="ma-5"
        :style="{ width: '80%' }"
      >
        <CopyLibButton
          v-if="!isLineItemBudget && !didCopyLib"
          :current-expenses-array="budgetArray"
          :is-loading="isLoading"
          :is-boq="isBOQ"
          class="mb-16"
          @copy-lib="onCopyLib($event)"
        />
        <v-row>
          <v-col
            cols="4"
          >
            <v-select
              v-model="itemType"
              dense
              :items="itemTypeItems"
              class="required-field"
              item-text="name"
              item-id="_id"
              label="Item Type"
              :disabled="isLoading || isEditingACopy"
              :loading="isLoading"
              return-object
              outlined
              :error-messages="genericError('itemType', 'Item Type')"
              @blur="onVuelidate('itemType')"
              @input="onVuelidate('itemType')"
            />
          </v-col>
          <v-col
            cols="4"
          >
            <v-text-field
              v-model="itemName"
              dense
              label="Item Name"
              class="required-field"
              outlined
              :disabled="isLoading || isEditingACopy"
              :loading="isLoading"
              :error-messages="genericError('itemName', 'Item Name')"
              @blur="onVuelidate('itemName')"
              @input="onVuelidate('itemName')"
            />
          </v-col>
          <v-col
            cols="2"
          >
            <TextFieldMoney
              id="quantity"
              v-model="quantity"
              class="required-field"
              label="Quantity"
              :disabled="isLoading"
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
              dense
              label="Unit"
              :disabled="isLoading"
              :loading="isLoading"
              outlined
              hide-spin-buttons
              type="string"
              :error-messages="genericError('unit', 'Unit')"
              @blur="onVuelidate('unit')"
              @input="onVuelidate('unit')"
            />
          </v-col>
        </v-row>
        <br>
        <template v-if="isLineItemBudget && !isBOQ">
          <p class="mb-0 font-weight-medium">
            Source Of Funds
          </p>
          <v-row>
            <v-col cols="2">
              PSHS
            </v-col>
            <v-col cols="2">
              Other Sources
            </v-col>
          </v-row>
        </template>
        <v-row>
          <v-col
            v-if="isLineItemBudget && !isBOQ"
            cols="2"
            class="py-0"
          >
            <TextFieldMoney
              id="pshsFund"
              v-model="pshsFund"
              class="required-field"
              label="Enter Amount"
              :disabled="isLoading"
              :outlined="true"
              :options="{
                locale: 'en-US',
                precision: 2,
                length: 12
              }"
              :dense="true"
              :error-messages="genericError('pshsFund', 'PSHS Fund')"
              @input="onVuelidate('pshsFund')"
            />
          </v-col>
          <v-col
            v-if="isLineItemBudget && !isBOQ"
            cols="2"
            class="py-0"
          >
            <TextFieldMoney
              id="otherFund"
              v-model="otherFund"
              class="required-field"
              label="Other Fund"
              :disabled="isLoading"
              :outlined="true"
              :options="{
                locale: 'en-US',
                precision: 2,
                length: 12
              }"
              :dense="true"
              :error-messages="genericError('otherFund', 'Other Fund')"
              @input="onVuelidate('otherFund')"
            />
          </v-col>
          <v-col
            v-if="isLineItemBudget && isBOQ"
            cols="4"
            class="py-0"
          >
            <TextFieldMoney
              id="amount"
              v-model="amount"
              class="required-field"
              label="Enter Amount"
              :disabled="isLoading"
              :outlined="true"
              :options="{
                locale: 'en-US',
                precision: 2,
                length: 12
              }"
              :dense="true"
              :error-messages="genericError('amount', 'Amount')"
              @input="onVuelidate('amount')"
            />
          </v-col>
          <v-col
            v-if="!isLineItemBudget"
            cols="4"
            class="py-0"
          >
            <TextFieldMoney
              id="actualExpenses"
              v-model="actualExpenses"
              class="required-field"
              label="Item Amount"
              :disabled="isLoading"
              :outlined="true"
              :options="{
                locale: 'en-US',
                precision: 2,
                length: 12
              }"
              :dense="true"
              :error-messages="genericError('actualExpenses', 'Actual Expenses')"
              @input="onVuelidate('actualExpenses')"
            />
          </v-col>
          <v-col
            cols="4"
            class="py-0"
          >
            <v-text-field
              v-model="remarks"
              dense
              label="Remarks"
              :disabled="isLoading"
              :loading="isLoading"
              outlined
              :error-messages="genericError('remarks', 'Remarks')"
              @blur="onVuelidate('remarks')"
              @input="onVuelidate('remarks')"
            />
          </v-col>
          <template v-if="isBOQ">
            <v-col cols="4" />
            <v-col cols="4">
              <DateField
                :date-value="expectedStartDate"
                date-class="required-field"
                :label="isLineItemBudget ? 'Expected Starting Date' : 'Actual Starting Date'"
                :disabled="isLoading"
                :loading="isLoading"
                is-clearable
                is-dense
                :error-messages="genericError('expectedStartDate', isLineItemBudget ? 'Expected Starting Date' : 'Actual Starting Date')"
                @input="onInputExpectedDate('expectedStartDate', $event), onVuelidate('expectedStartDate')"
                @blur="onVuelidate('expectedStartDate')"
              />
            </v-col>
            <v-col cols="4">
              <DateField
                :date-value="expectedCompletionDate"
                date-class="required-field"
                :label="isLineItemBudget ? 'Expected Completion Date' : 'Actual Completion Date'"
                :disabled="isLoading"
                :loading="isLoading"
                is-clearable
                is-dense
                :min-date-value="expectedStartDate"
                use-min-date
                :error-messages="genericError('expectedCompletionDate', isLineItemBudget ? 'Expected Completion Date' : 'Actual Completion Date')"
                @input="onInputExpectedDate('expectedCompletionDate', $event), onVuelidate('expectedCompletionDate')"
                @blur="onVuelidate('expectedCompletionDate')"
              />
            </v-col>
          </template>
        </v-row>
        <v-row>
          <v-col cols="12">
            <v-btn
              class="text-capitalize mr-5"
              color="primary"
              :disabled="isLoading"
              :loading="isLoading"
              width="150"
              @click="onAddNewOrUpdate()"
            >
              Add New
            </v-btn>
            <v-btn
              v-if="isBOQ && isLineItemBudget"
              color="primary"
              class="text-capitalize mr-5"
              width="150"
              :disabled="isLoading"
              :loading="isLoading"
              @click="onPickFile"
            >
              Import CSV/TSV
            </v-btn>
            <v-btn
              v-if="isBOQ && isLineItemBudget"
              color="primary"
              class="text-capitalize"
              width="170"
              :disabled="isLoading"
              :loading="isLoading"
              @click="downloadCsvTemplate"
            >
              Download Template
            </v-btn>
          </v-col>
        </v-row>
      </v-container>
      <br>
      <br>
      <SaveCancelButtons
        :disabled="isSaveButtonDisabled"
        save-btn-disabled-id="btn-save"
        :is-loading="isLoading"
        class="mr-5 pb-10"
        @save="onSave()"
        @cancel="onCancel()"
      />
      <v-file-input
        ref="importInput"
        v-model="file"
        type="file"
        style="display: none;"
        @change="onFileInput($event)"
      />
    </v-card>
  </v-dialog>
</template>

<script>
import crud from '../../../../rest/crud'

import { mapFields } from 'vuex-map-fields'
import { csvFormatRows } from 'd3-dsv'

import { validationMixin, validationErrors } from '@/utils/validations'
import { downloadFile, stripCommas } from '@/utils/helpers'
import { parseCsv } from '../../helpers'
import lineItemBudgetValidations from '../../validations/lineItemBudget'

import lineItemBudgetMixin from '../../mixins/lineItemBudget'

import DateField from '../../../../components/etc/DateField.vue'
import LineItemBudgetFieldsView from '../LineItemBudgetFieldsView.vue'
import InvalidData from './InvalidData.vue'
import CopyLibButton from '../buttons/CopyLibButton.vue'
import SaveCancelButtons from '../buttons/SaveCancelButtons.vue'
import TextFieldMoney from '../TextFieldMoney.vue'

export default {
  name: 'LineItemBudgetAddEditModal',
  components: {
    SaveCancelButtons,
    LineItemBudgetFieldsView,
    CopyLibButton,
    DateField,
    InvalidData,
    TextFieldMoney
  },
  mixins: [
    validationMixin,
    lineItemBudgetMixin
  ],
  data: () => ({
    itemType: '',
    file: null,
    itemName: '',
    quantity: null,
    unit: '',
    pshsFund: null,
    otherFund: null,
    actualExpenses: null,
    amount: null,
    remarks: '',
    editIndex: -1,
    isLoading: false,
    isEditingACopy: false,
    didCopyLib: false,
    hasCsvErrors: false,
    expectedStartDate: null, // this is also the actual start date
    expectedCompletionDate: null // this is also the actual completion date
  }),
  computed: {
    ...validationErrors,
    ...mapFields('lineItemBudget', {
      isAddEditModalOpened: 'isAddEditModalOpened',
      itemTypeItems: 'itemTypeItems',
      lineItemBudgetArray: 'lineItemBudgetArray',
      lineItemBudgetId: 'lineItemBudgetId',
      budgetArray: 'budgetArray',
      isLineItemBudget: 'isLineItemBudget',
      actualExpensesArray: 'actualExpensesArray',
      actualExpensesId: 'actualExpensesId',
      isBOQ: 'isBOQ'
    }),
    ...mapFields('project', {
      projectType: 'projectType',
      abc: 'abc',
      projectTypeItems: 'projectTypeItems'
    }),
    ...mapFields('invalidData', {
      errors: 'errors'
    }),
    operation () {
      return this.$route.params.operation
    },
    id () {
      return this.$route.params.id
    },
    isSaveButtonDisabled () {
      return this.budgetArray.length === 0
    },
    grandTotalAmount () {
      if (this.isBOQ) {
        const label = this.isLineItemBudget ? 'budgetArray' : 'lineItemBudgetArray'
        return this[`${label}`].reduce((acc, val) => {
          if (!val.isHeader) {
            acc += (val.quantity * val.amount)
          }
          return acc
        }, 0)
      }

      return 0
    }
  },
  methods: {
    onPickFile () {
      if (!this.disabled) {
        this.$refs.importInput.$el.querySelector('input[type=file]').click()
      }
    },
    onFileInput (event) {
      const fileNameArr = event.name.split('.')
      const fileType = fileNameArr[fileNameArr.length - 1]
      const allowedTypes = ['csv', 'tsv']

      if (!allowedTypes.includes(fileType)) {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: false,
          message: 'This document is not supported, please import another file.'
        })
        return
      }

      if (event) {
        const fileReader = new FileReader()
        fileReader.readAsText(event)
        fileReader.onload = (e) => {
          const data = parseCsv(e.target.result, fileType)
          this.loadData(data, fileType)
        }
      }
    },
    loadData (data, type) {
      // Validation + push object array to budgetArray
      let isCsvValid = true

      for (const item of data) {
        const itemTypeObject = this.itemTypeItems.find(i => {
          return item['Item Type'] && i.name.toLowerCase() === item['Item Type'].trim().toLowerCase()
        })

        if (!this.$_lineItemBudget_checkIfValidCsv(item, itemTypeObject)) {
          isCsvValid = false
          continue
        }

        const boqData = {
          itemType: itemTypeObject,
          itemName: item['Item Name'],
          quantity: parseFloat(item.Quantity),
          amount: parseFloat(item['Enter Amount']),
          unit: item.Unit,
          total: parseFloat(item.Quantity) * parseFloat(item['Enter Amount']),
          remarks: item.Remarks,
          isCopy: false,
          expectedStartDate: (new Date(item['Expected Starting Date'])).toISOString().slice(0, 10),
          expectedCompletionDate: (new Date(item['Expected Completion Date'])).toISOString().slice(0, 10)
        }

        this.budgetArray.push(boqData)
      }

      if (!isCsvValid) {
        this.hasCsvErrors = true
      }

      this.$store.dispatch({
        type: 'customDialog/showDialog',
        isSuccess: isCsvValid,
        message: isCsvValid ? `${type.toUpperCase()} data has been imported successfully.` : 'There are errors while importing the data.'
      })
    },
    downloadCsvTemplate () {
      const csvString = csvFormatRows([
        [
          'Item Type',
          'Item Name',
          'Quantity',
          'Unit',
          'Enter Amount',
          'Remarks',
          'Expected Starting Date',
          'Expected Completion Date'
        ]
      ])
      const blob = new Blob([csvString], { type: 'text/comma-separated-values;charset=utf-8;' })
      downloadFile(blob, 'BOQ Import Template.csv')
    },
    onCopyLib ($event = []) {
      this.budgetArray = [
        ...this.budgetArray,
        ...$event
      ]

      this.didCopyLib = true
    },
    onDelete (budgetIndex) {
      this.budgetArray.splice(budgetIndex, 1)

      if (budgetIndex < this.editIndex) {
        this.editIndex--
      }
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
    onAddNewOrUpdate () {
      this.$v.$touch()

      if (!this.$v.$invalid) {
        const quantity = this.quantity ? parseFloat(this.quantity) : 0
        const pshsFund = this.pshsFund ? parseFloat(this.pshsFund) : null
        const otherFund = this.otherFund ? parseFloat(this.otherFund) : null
        const actualExpenses = this.actualExpenses ? parseFloat(this.actualExpenses) : null
        const amount = this.amount ? parseFloat(this.amount) : null
        let totalFund = 0

        if (this.isBOQ) {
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

        if (this.isBOQ) {
          data = {
            ...data,
            expectedStartDate: this.expectedStartDate,
            expectedCompletionDate: this.expectedCompletionDate
          }
        }

        this.budgetArray.push(data)

        this.resetData()
      }
    },
    resetData () {
      this.itemType = ''
      this.itemName = ''
      this.quantity = null
      this.unit = ''
      this.pshsFund = null
      this.otherFund = null
      this.amount = null
      this.actualExpenses = null
      this.remarks = ''
      this.editIndex = -1
      this.isLoading = false
      this.isEditingACopy = false
      this.expectedStartDate = null
      this.expectedCompletionDate = null

      this.$v.$reset()
    },
    onVuelidate (name) {
      this.$v[`${name}`].$touch()
    },
    onEdit (index) {
      const selectedBudget = this.budgetArray[`${index}`]

      if (selectedBudget.isCopy) {
        this.isEditingACopy = true
      }

      this.editIndex = index
    },
    getWeightEquivalent (quantity, amount) {
      const total = quantity * amount
      const weightEquivalent = (total / this.grandTotalAmount) * 100

      return weightEquivalent.toFixed(2)
    },
    addWeightEquivalent () {
      if (this.isBOQ) {
        return this.budgetArray.map(val => {
          const amount = this.isLineItemBudget ? val.amount : val.actualExpenses

          return {
            ...val,
            weightEquivalent: this.getWeightEquivalent(val.quantity, amount)
          }
        })
      }

      return this.budgetArray
    },
    savedSuccessfully () {
      const budgetArray = this.addWeightEquivalent()
      this.$emit('add-edit-item', budgetArray)
      this.$store.commit({
        type: 'lineItemBudget/set',
        isAddEditModalOpened: false
      })
      this.$store.commit({
        type: 'project/set',
        shouldLoadBudgetChart: true
      })
      this.$store.commit({
        type: 'project/set',
        shouldLoadGanttChartBOQ: true
      })

      this.didCopyLib = false
      this.resetData()
    },
    copyBudgetArray () {
      // This method is for saving data to the backend

      return this.budgetArray.map(val => ({
        itemType: { name: val.itemType.name, _id: val.itemType._id },
        itemName: val.itemName,
        quantity: val.quantity,
        unit: val.unit,
        pshsFund: val.pshsFund,
        otherFund: val.otherFund,
        amount: val.amount,
        actualExpenses: val.actualExpenses,
        total: val.total,
        remarks: val.remarks,
        expectedStartDate: val.expectedStartDate,
        expectedCompletionDate: val.expectedCompletionDate
      }))
    },
    async onSave () {
      if (this.editIndex > -1) {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: false,
          message: 'Close all table fields first.'
        })
        return
      }

      this.isLoading = true

      if (!this.isLineItemBudget) {
        const actualExpensesArray = this.isBOQ ? this.addWeightEquivalent() : this.copyBudgetArray()
        this.$_lineItemBudget_sortArray(actualExpensesArray)

        let actualExpensesSchema = this.$_lineItemBudget_addItemTypeHeaders(actualExpensesArray, null, this.isBOQ)
        actualExpensesSchema =
          this.$_lineItemBudget_getLineItemBudgetSchema(
            this.id,
            actualExpensesSchema,
            this.isLineItemBudget,
            this.isBOQ
          )

        await this.$store.dispatch({
          type: 'lineItemBudget/saveActualExpenses',
          schema: actualExpensesSchema,
          successCallback: this.savedSuccessfully
        })

        this.isLoading = false

        return
      }

      if (this.operation === 'view') {
        let budgetArray = this.addWeightEquivalent()

        this.$_lineItemBudget_sortArray(budgetArray)
        budgetArray = this.$_lineItemBudget_addItemTypeHeaders(budgetArray, null, this.isBOQ)

        await this.updateLineItemBudget(budgetArray)
      } else {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: true,
          message: `${this.isBOQ ? 'Bill of Quantity' : 'Line Item Budget'} added successfully.`,
          callback: this.savedSuccessfully
        })
      }

      this.isLoading = false
    },
    async updateLineItemBudget (budgetArray = []) {
      const lineItemBudgetSchema = this.$_lineItemBudget_getLineItemBudgetSchema(
        this.id,
        budgetArray,
        true,
        this.isBOQ
      )

      const data = await crud('lineItemBudget').update(this.lineItemBudgetId, lineItemBudgetSchema)
      const json = await data.json()

      if (data.ok) {
        this.$store.commit({
          type: 'lineItemBudget/set',
          isLineItemBudgetEdited: json.updatedResult.isEdited
        })

        this.$store.commit({
          type: 'lineItemBudget/ARRANGE_LINE_ITEM_BUDGET',
          budgetArray: json.updatedResult.initialVersion,
          arrayName: 'initialLineItemBudgetArray'
        })
      }

      this.$store.commit({
        type: 'customDialog/SET_STATE',
        isSuccess: data.ok,
        message: data.ok ? `${this.isBOQ ? 'Bill of Quantity' : 'Line Item Budget'} added successfully` : json.error,
        callback: data.ok ? this.savedSuccessfully : () => {}
      })
    },
    onCloseErrorModal () {
      this.hasCsvErrors = false
      this.errors = []
    },
    onCancel () {
      const cancelFunc = () => {
        this.$emit('reset-budget-table')
        this.didCopyLib = false
        this.resetData()
        this.$store.commit({
          type: 'lineItemBudget/set',
          isAddEditModalOpened: false
        })
      }

      this.$store.commit({
        type: 'confirmationDialog/DEFAULT_CANCEL_DIALOG',
        callback: cancelFunc
      })
    }
  },
  validations () {
    return lineItemBudgetValidations(this)
  }
}
</script>
