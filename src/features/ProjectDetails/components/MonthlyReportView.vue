<!--
- File name: MonthlyReportView.vue
-
- Program description:
- Component for displaying a
- project's monthly review
-->

<template>
  <v-card
    min-height="600"
    elevation="0"
  >
    <v-card-title class="px-0 text-h5">
      Monthly Report
    </v-card-title>

    <v-card-text class="pa-0 py-5">
      <v-row>
        <v-col>
          <v-data-table
            class="elevation-1"
            :headers="headers"
            :items="monthlyReport.monthlyReport"
            hide-default-footer
          >
            <template
              v-for="slotItem, index in tableSlots"
              v-slot:[`item.${slotItem}`]="{ item }"
            >
              <td
                v-if="slotItem !== 'actions'"
                :key="`${index}${slotItem}`"
              >
                {{
                  ['cumulativePlanned', 'cumulativeActual'].includes(slotItem) ?
                    $_formatNumericTableItem(item[`${slotItem}`], '%') :
                    $_formatNumericTableItem(item[`${slotItem}`])
                }}
              </td>
              <v-btn
                v-else
                :key="`${index}${slotItem}`"
                icon
                @click="onUpdateSelect(item)"
              >
                <v-tooltip left>
                  <template v-slot:activator="{ on, attrs }">
                    <v-icon
                      color="primary"
                      v-bind="attrs"
                      v-on="on"
                    >
                      mdi-pencil
                    </v-icon>
                  </template>
                  <span class="text-capitalize">
                    Edit
                  </span>
                </v-tooltip>
              </v-btn>
            </template>
          </v-data-table>
        </v-col>
      </v-row>
      <v-row class="pt-3">
        <v-col
          v-if="!isUpdate"
          cols="3"
        >
          <v-select
            v-if="!isUpdate"
            v-model="selectedReportingMonth"
            :disabled="disabledButtonHandler"
            outlined
            dense
            class="py-0 my-0"
            :items="monthlyReport.reportsDropdown"
            label="Select Reporting Month"
            item-value="item"
            item-text="reportingMonth"
            return-object
            @change=" onSelectNew($event)"
          />
        </v-col>
        <template
          v-for="field of componentFields"
        >
          <v-col
            :key="field.name"
            cols="3"
            class="py-2"
          >
            <DateField
              v-if="dateFieldHandler(field.name)"
              :date-value="monthlyReport.fields[`${field.name}`]"
              date-class="py-1"
              :label="field.label"
              :disabled="disabledButtonHandler && !isUpdate"
              is-clearable
              is-dense
              :error-messages="genericError(`monthlyReport.fields.${field.name}`, field.label)"
              @input="onInputDate(field.name, $event), onVuelidate(field.name)"
              @blur="onVuelidate(field.name)"
            />
            <TextFieldMoney
              v-else-if="numericFields.includes(field.name)"
              v-model="monthlyReport.fields[`${field.name}`]"
              :label="field.label"
              :readonly="!editableFields.includes(field.name)"
              :disabled="disabledButtonHandler && !isUpdate"
              :outlined="editableFields.includes(field.name)"
              :options="{
                locale: 'en-US',
                precision: 2,
                length: 12
              }"
              :dense="true"
              :error-messages="genericError(`monthlyReport.fields.${field.name}`, field.label)"
              @input="onVuelidate(field.name)"
            />
            <v-text-field
              v-else
              v-model="monthlyReport.fields[`${field.name}`]"
              :label="field.label"
              :outlined="editableFields.includes(field.name)"
              dense
              :readonly="!editableFields.includes(field.name)"
              :disabled="disabledButtonHandler && !isUpdate"
              :error-messages="genericError(`monthlyReport.fields.${field.name}`, field.label)"
              @input="onVuelidate(field.name)"
              @blur="onVuelidate(field.name)"
            />
          </v-col>
        </template>
      </v-row>
    </v-card-text>

    <v-card-actions v-if="addUpdateButtonHandler">
      <v-btn
        class="text-capitalize mr-2"
        color="primary"
        @click="onAddUpdate"
      >
        {{ isUpdate ? 'Update' : 'Add New' }}
      </v-btn>
      <v-btn
        class="text-capitalize mr-2"
        color="primary"
        @click="onResetFields"
      >
        Cancel
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import DateField from '../../../components/etc/DateField.vue'
import { mapGetters } from 'vuex'
import { validationMixin, validationErrors } from '@/utils/validations'
import ipimReportMixin from '../mixins/ipimReport'
import { formatNumberWithCommas, stripCommas } from '@/utils/helpers'
import fieldValidations from '../validations/monthlyReport'
import moment from 'moment'
import defaultData from '../meta/monthlyReport'
import TextFieldMoney from './TextFieldMoney.vue'

export default {
  name: 'MonthlyReportView',
  components: {
    DateField,
    TextFieldMoney
  },
  mixins: [
    validationMixin,
    ipimReportMixin
  ],
  data () {
    return {
      dialog: false,
      isUpdate: false,
      selectedReportingMonth: null,
      fields: defaultData.fields,
      defaultFields: defaultData.defaultFields,
      additionalFields: defaultData.additionalFields,
      editableFields: [],
      tableSlots: [
        'cumulativePlanned',
        'cumulativeActual',
        'variance',
        'revisedContractAmount',
        'variationOrder',
        'actions'
      ]
    }
  },
  computed: {
    ...validationErrors,
    ...mapGetters('monthlyReport', {
      monthlyReport: 'getAllState'
    }),
    ...mapGetters('project', {
      project: 'getAllState'
    }),
    componentFields () {
      const fieldItems = [...this.fields]
      if (!this.isUpdate) {
        fieldItems.splice(0, 1)
      }
      return fieldItems
    },
    headers () {
      const headers = this.fields.map(({ label, name }) => { return { text: label, value: name, sortable: false } })
      headers.push({ text: 'Actions', value: 'actions', sortable: false })
      return headers
    },
    numericFields () {
      return ['cumulativePlanned', 'cumulativeActual', 'variance', 'revisedContractAmount', 'variationOrder']
    },
    addUpdateButtonHandler () {
      return this.selectedReportingMonth || this.isUpdate
    },
    disabledButtonHandler () {
      return this.monthlyReport.reportsDropdown && this.monthlyReport.reportsDropdown.length < 1
    }
  },
  methods: {
    formatNumberWithCommas,
    async onAddUpdate () {
      this.$v.$touch()
      if (!this.$v.$invalid) {
        const resp = await this.$store.dispatch('monthlyReport/addUpdateReport', { isUpdate: this.isUpdate, projectId: this.project.projectId, reportId: this.monthlyReport.selected })

        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: resp.ok,
          message: resp.ok ? `Monthly report ${this.isUpdate ? 'updated' : 'added'} successfully` : (await resp.json()).error,
          callback: () => {}
        })

        if (resp.ok) {
          const response = await resp.json()
          const reportingMonth = response[`${this.isUpdate ? 'updatedResult' : 'entry'}`].reportingMonth
          this.$store.commit({
            type: 'monthlyReport/REFRESH_DROPDOWN_LIST',
            reportingMonth
          })
          this.onResetFields()
          this.$v.$reset()
        }
      }
    },
    setEditableFields (itemMonth) {
      const currentMonth = moment().format('YYYY-MM')
      const reportingMonth = moment(new Date(itemMonth)).format('YYYY-MM')
      const isSameReportingMonth = moment(currentMonth).isSame(reportingMonth)

      if (isSameReportingMonth) {
        this.editableFields = this.defaultFields
      } else {
        this.editableFields = [...this.defaultFields, ...this.additionalFields]
      }
    },
    parseNumericFields (item) {
      this.numericFields.forEach(field => {
        if (item[`${field}`]) {
          item[`${field}`] = parseFloat(item[`${field}`].toFixed(2))
        }
      })
    },
    async onSelectNew (item) {
      this.parseNumericFields(item)
      this.setEditableFields(item.reportingMonth)
      await this.$store.dispatch('monthlyReport/setFields', item)
      this.isUpdate = false
    },
    async onUpdateSelect (item) {
      this.parseNumericFields(item)
      this.setEditableFields(item.reportingMonth)
      this.monthlyReport.selected = item._id
      await this.$store.dispatch('monthlyReport/setFields', item)
      this.isUpdate = true
    },
    dateFieldHandler (fieldName) {
      return fieldName === 'revisedTargetCompletionDate' && this.editableFields.includes(fieldName)
    },
    onInputDecimal ($event, name) {
      const value = stripCommas($event.target.value)
      const arr = value.toString().split('')
      const findSpecialCharIndex = (value) => arr.findIndex(val => val === value)
      const foundIndexDecimal = findSpecialCharIndex('.')
      const foundIndexNegative = findSpecialCharIndex('-')
      if (foundIndexDecimal === -1 && foundIndexNegative === -1 && value) {
        const parsedValue = value && parseInt(value.substring(0, 10), 10)
        this.monthlyReport.fields[`${name}`] = parsedValue
        return
      }

      if (
        (foundIndexDecimal > -1) &&
        (arr.length - foundIndexDecimal - 1) > 2
      ) {
        this.monthlyReport.fields[`${name}`] = parseFloat(value, 10).toFixed(2)
        $event.preventDefault()
        return
      }

      this.monthlyReport.fields[`${name}`] = value
    },
    onInputDate (name, $event) {
      this.monthlyReport.fields[`${name}`] = $event
    },
    onVuelidate (name) {
      this.$v.monthlyReport.fields[`${name}`].$touch()
    },
    onResetFields () {
      this.isUpdate = false
      this.selectedReportingMonth = null
      this.$store.dispatch('monthlyReport/clearFields')
    }
  },
  validations () {
    return fieldValidations()
  }
}
</script>
