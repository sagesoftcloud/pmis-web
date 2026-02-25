<!--
- File name: InfrastructureFields.vue
-
- Program description:
- This component contains the
- project fields exclusive
- to infrastructure type
-->

<template>
  <v-row>
    <template v-for="field of fields">
      <v-col
        :key="field.fieldName"
        :sm="field.sm || '6'"
      >
        <component
          :is="field.component"
          :id="field.fieldName"
          v-model="store[`${field.fieldName}`]"
          :label="field.label"
          :class="requiredField.includes(field.fieldName) ? 'required-field' : ''"
          :date-class="requiredField.includes(field.fieldName) ? 'required-field' : ''"
          :date-value="store[`${field.fieldName}`]"
          is-clearable
          outlined
          item-text="name"
          :disabled="isDisabled"
          item-value="_id"
          :items="['VAutocomplete', 'VSelect'].includes(field.component) ? field.items : []"
          :append-outer-icon="['VFileInput'].includes(field.component) && (field.value && field.value.originalname) ? 'mdi-download' : ''"
          :error-messages="errorMessages[`${field.fieldName}`]"
          :menu-props="menuProps"
          @click:append-outer="['VFileInput'].includes(field.component) && downloadFile(field.value)"
          @click:clear="['VFileInput'].includes(field.component) && deleteFile(field)"
          @change="onVuelidate(field.fieldName), field.fieldName === 'billingScheduleType' && onChangeBillingScheduleType($event)"
          @input="onVuelidate(field.fieldName)"
          @blur="onVuelidate(field.fieldName)"
        >
          <template
            v-if="['VFileInput'].includes(field.component)"
            v-slot:selection="{ text, file }"
          >
            <v-chip
              color="primary"
            >
              {{ fileNameEllipsis(text || file.originalname, 30) }}
            </v-chip>
          </template>
        </component>
      </v-col>
      <v-col
        v-if="field.fieldName === 'billingScheduleType' && ['Progress', 'Other'].includes(store.billingScheduleType)"
        :key="`${field.fieldName}-fields`"
        cols="6"
      >
        <v-text-field
          v-model="store.billingSchedule"
          class="required-field"
          :label="isProgress ? 'Percentage' : 'Please specify'"
          outlined
          :disabled="isDisabled"
          :error-messages="errorMessages.billingSchedule"
          clearable
          :maxlength="isProgress ? 10 : ''"
          @input.native="isProgress && onInputDecimal($event, 'billingSchedule')"
          @keypress="isProgress && onKeydownDecimal($event)"
          @input="onVuelidate('billingSchedule')"
          @blur="onVuelidate('billingSchedule')"
        />
      </v-col>
    </template>
  </v-row>
</template>

<script>
import { VFileInput, VAutocomplete, VTextField, VSelect } from 'vuetify/lib'
import fileInputMixin from '@/mixins/fileInputMixin'
import { fileNameEllipsis, onKeydownDecimal, stripCommas } from '../../../../utils/helpers'
import crud from '@/rest/crud'

export default {
  name: 'InfrastructureFields',
  components: {
    VFileInput,
    VAutocomplete,
    VTextField,
    VSelect
  },
  mixins: [
    fileInputMixin
  ],
  props: {
    isLoading: {
      type: Boolean,
      default: false
    },
    isDisabled: {
      type: Boolean,
      default: false
    },
    errorMessages: {
      type: Object,
      default: () => ({})
    }
  },
  data: () => ({
    menuProps: { bottom: true, offsetY: true }
  }),
  computed: {
    store () {
      return this.$store.state.project
    },
    operation () {
      return this.store.operation
    },
    projectId () {
      return this.store.projectId
    },
    fields () {
      return [
        {
          component: 'VTextField',
          label: 'Funding Source (GAA YR)',
          fieldName: 'fundingSource'
        },
        {
          component: 'VTextField',
          label: 'Location',
          fieldName: 'location'
        },

        {
          component: 'VTextField',
          label: 'Number of Extension Days',
          fieldName: 'numberOfExtensionDays'
        },
        {
          component: 'VTextField',
          label: 'Extension Basis',
          fieldName: 'extensionBasis'
        },
        {
          component: 'VFileInput',
          label: 'Terms Of Reference',
          fieldName: 'termsOfReference'
        },
        {
          component: 'VFileInput',
          label: 'Contract',
          fieldName: 'contract'
        },
        {
          component: 'VFileInput',
          label: 'Notice To Proceed',
          fieldName: 'noticeToProceed'
        },
        {
          component: 'VFileInput',
          label: 'Bill Of Quantity',
          fieldName: 'billOfQuantity'
        },
        {
          component: 'VSelect',
          label: 'Billing Schedule',
          fieldName: 'billingScheduleType',
          items: this.billingScheduleOptions
        }
      ]
    },
    requiredField () {
      return ['fundingSource', 'nameOfContractor', 'contractorProjectEngineer', 'location']
    },
    billingScheduleOptions () {
      return ['Monthly', 'Quarterly', 'Progress', 'Other']
    },
    isProgress () {
      return this.store.billingScheduleType === 'Progress'
    }
  },
  methods: {
    fileNameEllipsis,
    onKeydownDecimal,
    onVuelidate (fieldName) {
      this.$emit('validate', fieldName)
    },
    downloadFile (file) {
      if (this.operation === 'edit' && file.originalname) {
        this.$_download(`attachment/project/${this.projectId}`, [file])
      }
    },
    async deleteFile (field) {
      const { projectId } = this.store
      const file = this.store[`${field.fieldName}`]
      if (file.originalname) {
        const resp = await crud(`attachment/project/${projectId}/${file.fieldname}/0/${file.filename}`).delete()
        const data = await resp.json()
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: resp.ok,
          message: resp.ok ? `${field.label} has been deleted successfully.` : data.message || data.error
        })
      }
    },
    onInput ($event, name) {
      this.$store.commit({
        type: 'project/set',
        [`${name}`]: $event
      })
      this.onVuelidate(name)
    },
    onInputDecimal ($event, name, limitWholeNumber = true) {
      const value = stripCommas($event.target.value)
      const arr = value.toString().split('')
      const foundIndexDecimal = arr.findIndex(val => val === '.')

      if (limitWholeNumber && (foundIndexDecimal === -1) && value) {
        this.store[`${name}`] = parseInt(value.substring(0, 7), 10)
        return
      }

      if (
        (foundIndexDecimal > -1) &&
          (arr.length - foundIndexDecimal - 1) > 2
      ) {
        this.store[`${name}`] = parseFloat(value, 10).toFixed(2)
        $event.preventDefault()
        return
      }

      this.store[`${name}`] = value
    },
    onChangeBillingScheduleType (val) {
      if (!val || ['Progress', 'Other'].includes(val)) {
        this.store.billingSchedule = ''
      } else {
        this.store.billingSchedule = val
      }
    }
  }
}
</script>
