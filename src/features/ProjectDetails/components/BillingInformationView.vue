<!--
- File name: BillingInformationView.vue
-
- Program description:
- This component displays
- the billing information
-->

<template>
  <v-card
    min-height="600"
    elevation="0"
  >
    <v-card-title class="px-0 text-h5">
      Billing Information
    </v-card-title>

    <v-card-text class="pa-0 py-5">
      <v-row>
        <v-col>
          <v-data-table
            class="elevation-1"
            :headers="headers"
            :items="billingInformation.billingInformation"
            hide-default-footer
            disable-pagination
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
                  slotItem === 'billingNumber' ?
                    `Billing No. ${item[`${slotItem}`] || ''}`:
                    ['cumulativeAccomplishment'].includes(slotItem) ?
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
            <template v-slot:[`body.append`]="{headers: headerValues}">
              <tr>
                <th
                  v-for="(header,index) in headerValues"
                  :key="index"
                >
                  <div
                    v-if="index === 3"
                    class="text-h6"
                  >
                    Total
                  </div>
                  <div
                    v-if="totalFields.includes(header.value)"
                    class="subtitle-2"
                  >
                    {{ $_sumOfFields(header.value) }}
                  </div>
                </th>
              </tr>
            </template>
          </v-data-table>
        </v-col>
      </v-row>
      <v-row class="pt-3">
        <v-col
          v-for="field of fields"
          :key="field.name"
          cols="3"
        >
          <DateField
            v-if="dateFields.includes(field.name)"
            :date-value="billingInformation.fields[`${field.name}`]"
            date-class="py-1"
            :label="field.label"
            is-clearable
            is-dense
            :error-messages="genericError(`billingInformation.fields.${field.name}`, field.label)"
            @input="onInputDate(field.name, $event), onVuelidate(field.name)"
            @blur="onVuelidate(field.name)"
          />
          <TextFieldMoney
            v-else-if="numericFields.includes(field.name)"
            v-model="billingInformation.fields[`${field.name}`]"
            class="py-1"
            :label="field.label"
            :readonly="['netAmountPaid'].includes(field.name)"
            :outlined="!['netAmountPaid'].includes(field.name)"
            :options="{
              locale: 'en-US',
              precision: 2,
              length: 12
            }"
            :dense="true"
            :error-messages="genericError(`billingInformation.fields.${field.name}`, field.label)"
            @input="onVuelidate(field.name)"
          />
          <v-text-field
            v-else
            v-model="billingInformation.fields[`${field.name}`]"
            class="py-1"
            :label="field.label"
            dense
            :error-messages="genericError(`billingInformation.fields.${field.name}`, field.label)"
            outlined
            @keypress="['billingNumber', 'DVNumber'].includes(field.name) && onKeydownDecimal($event)"
            @input="onVuelidate(field.name)"
            @blur="onVuelidate(field.name)"
          />
        </v-col>
      </v-row>
    </v-card-text>
    <v-card-actions>
      <v-btn
        class="text-capitalize mr-2"
        color="primary"
        :disabled="disableAddNewBtn"
        @click="onAddUpdate"
      >
        {{ isUpdate ? 'Update' : 'Add New' }}
      </v-btn>
      <v-btn
        v-if="isUpdate"
        class="text-capitalize mr-2"
        color="primary"
        @click="onCancelUpdate"
      >
        Cancel
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import DateField from '../../../components/etc/DateField.vue'
import { mapGetters } from 'vuex'
import { formatNumberWithCommas, onKeydownDecimal } from '@/utils/helpers'
import { validationMixin, validationErrors } from '@/utils/validations'
import fieldValidations from '../validations/billingInformation'
import ipimReportMixin from '../mixins/ipimReport'
import TextFieldMoney from './TextFieldMoney.vue'

export default {
  name: 'BillingInformationView',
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
      isUpdate: false,
      tableSlots: [
        'billingNumber',
        'grossAmount',
        'taxAmount',
        'amountOfLD',
        'retention',
        'otherDeductions',
        'netAmountPaid',
        'cumulativeAccomplishment',
        'actions'
      ]
    }
  },
  computed: {
    ...validationErrors,
    ...mapGetters('billingInformation', {
      billingInformation: 'getAllState'
    }),
    ...mapGetters('project', {
      project: 'getAllState'
    }),
    fields () {
      return [
        {
          label: 'Billing No.',
          name: 'billingNumber'
        },
        {
          label: 'Date of Billing',
          name: 'dateOfBilling'
        },
        {
          label: 'DV No.',
          name: 'DVNumber'
        },
        {
          label: 'Date Paid (as per DV)',
          name: 'datePaid'
        },
        {
          label: 'Check No. / Reference No.',
          name: 'checkOrReferenceNumber'
        },
        {
          label: 'Gross Amount',
          name: 'grossAmount'
        },
        {
          label: 'Tax Amount',
          name: 'taxAmount'
        },
        {
          label: 'Amount of LDs (if any)',
          name: 'amountOfLD'
        },
        {
          label: 'Incase of Imposition of LDs, reason for delays',
          name: 'reasonForDelays'
        },
        {
          label: 'Retention',
          name: 'retention'
        },
        {
          label: 'Other Deduction/s',
          name: 'otherDeductions'
        },
        {
          label: 'Net Amount Paid',
          name: 'netAmountPaid'
        },
        {
          label: 'Cumulative % Completion ',
          name: 'cumulativeAccomplishment'
        },
        {
          label: 'Accomplishment (description of what is being paid)',
          name: 'accomplishment'
        },
        {
          label: 'Remarks/ Others',
          name: 'remarks'
        }
      ]
    },
    headers () {
      const headers = this.fields.map(({ label, name }) => {
        return {
          text: label,
          value: name,
          sortable: false
        }
      })
      headers.push({ text: 'Actions', value: 'actions', sortable: false })
      return headers
    },
    numericFields () {
      return ['grossAmount', 'taxAmount', 'amountOfLD', 'retention', 'otherDeductions', 'netAmountPaid', 'cumulativeAccomplishment']
    },
    dateFields () {
      return ['dateOfBilling', 'datePaid']
    },
    disableAddNewBtn () {
      const { billingNumber, checkOrReferenceNumber } = this.billingInformation.fields
      return !billingNumber || !checkOrReferenceNumber
    },
    totalFields () {
      const textFields = ['billingNumber', 'actions']
      return this.tableSlots.filter(val => !textFields.includes(val))
    }
  },
  created () {
    // watch multiple fields
    this.$watch(vm => {
      const { grossAmount, taxAmount, retention, amountOfLD, otherDeductions } = vm.billingInformation.fields
      return [grossAmount, taxAmount, retention, amountOfLD, otherDeductions].join()
    }, (newVal) => {
      if (newVal) {
        this.netAmountHandler(this.billingInformation.fields)
      }
    })
  },
  methods: {
    formatNumberWithCommas,
    onKeydownDecimal,
    async onAddUpdate () {
      this.$v.$touch()
      if (!this.$v.$invalid) {
        const resp = await this.$store.dispatch('billingInformation/addUpdateBilling', { isUpdate: this.isUpdate, projectId: this.project.projectId, reportId: this.billingInformation.selected })

        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: resp.ok,
          message: resp.ok ? `Billing Information ${this.isUpdate ? 'updated' : 'added'} successfully` : (await resp.json()).error,
          callback: () => {}
        })

        if (resp.ok) {
          this.isUpdate && (this.isUpdate = false)
          this.$v.$reset()
        }
      }
    },
    async onUpdateSelect (item) {
      this.billingInformation.selected = item._id
      await this.$store.dispatch('billingInformation/setFields', item)
      this.isUpdate = true
    },
    onInputDate (name, $event) {
      this.billingInformation.fields[`${name}`] = $event
    },
    onVuelidate (name) {
      this.$v.billingInformation.fields[`${name}`].$touch()
    },
    onCancelUpdate () {
      this.isUpdate = false
      this.$store.dispatch('billingInformation/clearFields')
      this.$v.$reset()
    },
    netAmountHandler (item) {
      const { grossAmount, taxAmount, retention, amountOfLD, otherDeductions } = item
      const netAmountPaid = (grossAmount ? parseFloat(grossAmount) : 0) - (taxAmount ? parseFloat(taxAmount) : 0) - (retention ? parseFloat(retention) : 0) - (amountOfLD ? parseFloat(amountOfLD) : 0) - (otherDeductions ? parseFloat(otherDeductions) : 0)
      this.billingInformation.fields.netAmountPaid = netAmountPaid.toFixed(2)
    }
  },
  validations () {
    return fieldValidations(this.billingInformation.fields)
  }
}
</script>
