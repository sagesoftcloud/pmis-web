<!--
- File name: MasterDataModal.vue
-
- Program description:
- This component renders the modal for viewing, creating
- and editing Master Data
-
-->

<template>
  <v-dialog
    v-model="showModal"
    persistent
    :width="modalHeader === 'Equipment' ? 400 : 700"
  >
    <v-card class="pa-10">
      <v-card-title class="pa-0 font-weight-bold">
        {{ getHeader }}
      </v-card-title>
      <v-container>
        <v-row>
          <v-col
            class="pa-0"
            :class="modalHeader === 'Equipment' && 'mb-n7'"
          >
            <p
              v-if="operation === 'view' && modalHeader !== 'Equipment'"
              class="modal__name"
            >
              {{ name }}
            </p>
            <v-text-field
              v-else
              v-model.trim="name"
              class="required-field pt-5"
              :class="getNameClass"
              :label="getTextfieldLabel"
              :disabled="loading || operation === 'view' || equipmentIsMapped || disableFixedFields('name')"
              :outlined="modalHeader === 'Equipment'"
              :loading="loading"
              :error-messages="getNameErrorMessages"
              @input="onVuelidate('name')"
              @blur="onVuelidate('name')"
            />
          </v-col>
        </v-row>
        <v-row
          v-if="modalHeader === 'Item Type'"
          class="mx-n6 mb-n7"
        >
          <v-col>
            <v-select
              v-model="itemCategory"
              label="Item Category"
              :loading="loading"
              :items="['Goods','Services']"
              :disabled="loading || ['view','edit'].includes(operation)"
              class="required-field pt-5"
              outlined
              :error-messages="genericError('itemCategory', 'Item Category')"
              @input="onVuelidate('itemCategory')"
              @blur="onVuelidate('itemCategory')"
            />
          </v-col>

          <v-col>
            <v-select
              v-model="ownership"
              label="Ownership"
              :loading="loading"
              :items="ownershipOpts"
              :disabled="loading || operation === 'view'"
              class="required-field pt-5"
              outlined
            />
          </v-col>
        </v-row>
        <v-row
          v-if="modalHeader === 'Equipment'"
          class="mx-n6 mb-n7"
        >
          <v-col
            sm="6"
          >
            <v-text-field
              v-model="quantity"
              class="required-field pt-5"
              outlined
              label="Quantity"
              :disabled="loading || operation === 'view'"
              :loading="loading"
              maxlength="6"
              :error-messages="genericError('quantity', 'Quantity')"
              @input="onVuelidate('quantity')"
              @blur="onVuelidate('quantity')"
              @keypress="blockChar($event)"
            />
          </v-col>
          <v-col
            sm="6"
          >
            <v-select
              v-model="availability"
              class="required-field pt-5"
              :items="availabilityOpts"
              outlined
              label="Availability"
              :readonly="quantity && quantity < 1"
              :disabled="loading || operation === 'view'"
              :loading="loading"
              :error-messages="genericError('availability', 'Availability')"
              @input="onVuelidate('availability')"
              @blur="onVuelidate('availability')"
            />
          </v-col>
        </v-row>
        <v-row
          v-if="availability === 'Not Available'"
        >
          <v-col
            class="px-0 pb-0"
          >
            <v-textarea
              ref="description"
              v-model="notAvailableReason"
              class="required-field"
              background-color="#F9F9F9"
              label="Not Available Reason"
              outlined
              :disabled="loading || operation === 'view'"
              :loading="loading"
              :error-messages="genericError('notAvailableReason', 'Reason')"
              @input="onVuelidate('notAvailableReason')"
              @blur="onVuelidate('notAvailableReason')"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col
            v-if="!arrayOfStringsHeaders.includes(modalHeader)"
            class="px-0 pb-0"
          >
            <v-textarea
              ref="description"
              v-model="description"
              background-color="#F9F9F9"
              label="Description"
              outlined
              :disabled="loading || operation === 'view'"
              :loading="loading"
              :error-messages="genericError('description', 'Description')"
              @input="onVuelidate('description')"
              @blur="onVuelidate('description')"
            />
          </v-col>
        </v-row>
        <v-row
          v-if="modalHeader === 'Campus'"
          class="d-flex flex-column"
        >
          <v-col
            v-for="(field, fieldIndex) in campusAdditionalFields"
            :key="fieldIndex"
            class="px-0 pb-0"
          >
            <v-text-field
              v-if="field.model === 'code'"
              v-model="self[`${field.model}`]"
              background-color="#F9F9F9"
              class="required-field"
              :label="field.label"
              outlined
              :disabled="loading || operation === 'view' || disableFixedFields(field.model)"
              :loading="loading"
              :error-messages="genericError(field.model, field.label)"
              @input="onVuelidate(field.model)"
              @blur="onVuelidate(field.model)"
            />
            <v-combobox
              v-else
              v-model.trim="self[`${field.model}`]"
              :items="self[`${field.model}Items`]"
              background-color="#F9F9F9"
              class="required-field"
              :label="field.label"
              outlined
              :disabled="loading || operation === 'view' || disableFixedFields(field.model)"
              :loading="loading"
              :error-messages="genericError(field.model, field.label)"
              @input.native="onComboboxInput(field, $event)"
              @input="onVuelidate(field.model)"
              @blur="onVuelidate(field.model)"
            />
          </v-col>
        </v-row>
        <v-row v-if="!arrayOfStringsHeaders.includes(modalHeader) && operation !== 'create'">
          <v-col class="pa-0">
            <p class="font-weight-medium">
              Created By:
              <span class="font-weight-regular">
                {{ createdBy }}
              </span>
            </p>
          </v-col>
        </v-row>
      </v-container>
      <MasterDataModalButtons
        :custom-buttons="customButtons"
        :justify="modalHeader ==='Equipment' ? 'center' : 'end'"
        :loading="loading"
        @save="onSave()"
        @edit="onEdit()"
        @cancel="onCancel()"
        @close="reset()"
      />
    </v-card>
  </v-dialog>
</template>

<script>
import { mapFields } from 'vuex-map-fields'
import { capitalize, isNumber } from '../../../utils/helpers'
import { privilegeMixin } from 'session-plugin'
import { validationMixin, validationErrors } from '@/utils/validations'
import { formattedPrivilege } from '../helpers'
import crud from '@/rest/crud'

import fieldValidations from '../validations'

import MasterDataModalButtons from './MasterDataModalButtons.vue'

export default {
  name: 'MasterDataModal',
  components: {
    MasterDataModalButtons
  },
  mixins: [
    validationMixin,
    privilegeMixin
  ],
  data: () => ({
    loading: false,
    itemsList: [],
    arrayOfStringsHeaders: ['Deactivate', 'Item Type', 'Campus', 'Supplier', 'Source Name'],
    availabilityOpts: ['Available', 'Not Available'],
    ownershipOpts: ['All', 'Creator'],
    appConfigId: null,
    previousNameValue: '',
    hasBeenCreatedCount: -1,
    directorItems: [],
    fadChiefItems: []
  }),
  computed: {
    ...validationErrors,
    ...mapFields('masterData', {
      showModal: 'showModal',
      // modalHeader is also used in successMessage, v-text-field label, and errorMessage
      modalHeader: 'modalHeader',
      doesNameExists: 'doesNameExists',
      quantity: 'quantity',
      quantityInUse: 'quantityInUse',
      availability: 'availability',
      notAvailableReason: 'notAvailableReason',
      ownership: 'ownership',
      itemCategory: 'itemCategory',
      operation: 'operation',
      name: 'name',
      isMapped: 'isMapped',
      description: 'description',
      code: 'code',
      fadChief: 'fadChief',
      director: 'director',
      createdBy: 'createdBy',
      _id: '_id'
    }),
    dataTab () {
      const { dataTab } = this.$route.params
      return dataTab === 'division' ? 'department' : dataTab
    },
    equipmentIsMapped () {
      return this.operation === 'edit' && this.quantityInUse > 0
    },
    getHeader () {
      if (['create', 'edit'].includes(this.operation)) {
        return `${capitalize(this.operation)} ${this.modalHeader === 'Deactivate' ? 'Reason to Deactivate' : this.modalHeader}`
      }

      return `${this.modalHeader} View`
    },
    isMappedEditable () {
      /**
       * change to [<model>, <model>].includes(this.dataTab)
       * if will add another model
       */
      return this.dataTab === 'campus'
    },
    customButtons () {
      const style = { fontSize: '13px !important', letterSpacing: 0 }
      const height = 35
      const width = 120
      const buttons = [
        {
          text: this.getLabel(this.canUpdateItem, 'SAVE'),
          color: 'pshs-green',
          emitName: 'save',
          height,
          width,
          style,
          isDisabled: (this.isMapped && !this.isMappedEditable) || !this.showLabel(this.canUpdateItem)
        },
        {
          text: 'CANCEL',
          color: 'error',
          emitName: 'cancel',
          height,
          width,
          style,
          isDisabled: false
        }
      ]

      if (this.operation === 'view') {
        buttons[0].text = this.getLabel(this.canUpdateItem, 'EDIT')
        buttons[0].emitName = 'edit'

        buttons[1].text = 'CLOSE'
        buttons[1].emitName = 'close'
      } else if (this.operation === 'edit') {
        buttons[0].text = this.getLabel(this.canUpdateItem, 'SAVE CHANGES')
      }

      return buttons
    },
    getNameClass () {
      let classValue = ''

      if (this.doesNameExists) {
        classValue += 'name--exists '
      }

      if (this.operation === 'view') {
        classValue += 'pshs-gray--text'
      }

      return classValue
    },
    getTextfieldLabel () {
      return this.modalHeader === 'Deactivate' ? 'Deactivation Reason' : `${this.modalHeader.replace('Name', '')} Name`
    },
    getNameErrorMessages () {
      if (this.doesNameExists) {
        return `${this.modalHeader === 'Deactivate' ? 'Deactivation Reason' : this.modalHeader} already exists.`
      }

      return this.genericError('name', this.modalHeader === 'Deactivate' ? 'deactivation reason' : `${this.modalHeader.replace('Name', '')} Name`)
    },
    self () {
      return this
    },
    canUpdateItem () {
      return this.dataTab === 'deactivate' ? 'canPatchConfigurations' : `canPatch${this.formattedPrivilege(this.dataTab)}`
    },
    campusAdditionalFields () {
      return [
        { model: 'code', label: 'Code' },
        { model: 'director', label: 'Director' },
        { model: 'fadChief', label: 'FAD Chief' }
      ]
    }
  },
  watch: {
    showModal (newVal) {
      if (newVal) {
        this.hasBeenCreatedCount++
        this.getUserItems()
      }
    },
    quantity (newVal) {
      if (newVal && newVal < 1) {
        this.availability = 'Not Available'
      }
    },
    modalHeader (newVal) {
      if (newVal === 'Deactivate') {
        this.previousNameValue = this.operation !== 'create' ? this.name : ''
        this.getDeactivationReasons()
      }
    }
  },
  updated () {
    if (!this.arrayOfStringsHeaders.includes(this.modalHeader) && this.showModal && this.hasBeenCreatedCount > 0) {
      this.$refs.description.$refs.input.style.height = '140px'
    }
  },
  methods: {
    /*
     * onComboboxInput ()
     *  - this function gets and validates
     *  - the value of combobox on keypress
     *
     */
    formattedPrivilege,
    onComboboxInput (field, event) {
      this.self[`${field.model}`] = event.target.value.trim()
      this.onVuelidate(field.model)
    },
    /*
     * getSchema ()
     *  - this function gets the schema of all data
     *  - needed to be saved to the database
     */
    getSchema () {
      let schema = {
        name: this.name,
        description: this.description
      }

      if (this.modalHeader === 'Equipment') {
        schema = {
          ...schema,
          quantity: this.quantity,
          availability: this.availability,
          notAvailableReason: this.availability === 'Not Available' ? this.notAvailableReason : ''
        }
      }
      if (this.modalHeader === 'Campus') {
        delete schema.description
        schema.code = this.code
        schema.director = this.director
        schema.fadChief = this.fadChief
      }

      if (this.modalHeader === 'Item Type') {
        delete schema.description
        schema.ownership = this.ownership
        schema.itemCategory = this.itemCategory
      }

      return schema
    },
    async getUserItems () {
      const userRoles = [{ userRole: 'director' }, { userRole: 'fadChief' }]
      const { entries } = await crud('admin/users').list({ dataView: 'default', advancedQuery: { $or: userRoles } })

      for (const item of userRoles) {
        this.$data[`${item.userRole}Items`] = entries.filter(({ userRole }) => userRole.includes(item.userRole)).map(({ fullName }) => fullName)
      }
    },
    /*
     * blockChar ()
     *  - prevents keypress
     *  - unless the value is a number
     */
    blockChar (e) {
      isNumber(e)
    },
    /*
     * getSuccessMessage ()
     *  - generates success message
     *  - for the dialog modal
     */
    getSuccessMessage () {
      if (this.operation === 'create') {
        return `${this.modalHeader} has been successfully created.`
      }

      return 'Changes have been saved successfully.'
    },
    disableFixedFields (fieldName) {
      /**
       * disables the field added on the fixed field variable
       *
       * currently disableFixedFields() are needed only on name and code
       * add disableFixedFields('fieldName') to the component's disable property
       * when needed.
       *
       * isMappedEditable - model/s that can be modified even when mapped
       */
      const fixedFields = ['name', 'code']
      if (this.isMappedEditable) {
        return fixedFields.includes(fieldName) && this.isMapped
      } else {
        return false
      }
    },
    async onSave () {
      this.$v.$touch()

      if (!this.$v.$invalid) {
        if (this.modalHeader === 'Deactivate') {
          this.saveDeactivationReason()
          return
        }

        await this.$store.dispatch({
          type: 'masterData/saveData',
          schema: this.getSchema(),
          isCreate: this.operation === 'create',
          id: this._id,
          model: this.dataTab,
          successMessage: this.getSuccessMessage(),
          successCallback: () => {
            this.reset()
            this.$emit('reload-page')
          }
        })
      }
    },
    onEdit () {
      this.$store.commit({
        type: 'masterData/set',
        operation: 'edit'
      })
    },
    onCancel () {
      this.$store.commit({
        type: 'confirmationDialog/DEFAULT_CANCEL_DIALOG',
        callback: this.reset
      })
    },
    /*
     * saveDeactivationReason ()
     *  - this function saves the data to the database
     *  - for deactivation reason
     */
    async saveDeactivationReason () {
      const itemsArray = this.itemsList.filter(item => item !== this.previousNameValue)
      if (itemsArray.includes(this.name)) {
        this.doesNameExists = true
        return
      }
      const body = {
        deactivationReasons: [...itemsArray, this.name]
      }
      const resp = await crud('appConfiguration').update(this.appConfigId, body)
      const data = await resp.json()
      const successCallback = () => {
        this.reset()
        this.$emit('reload-page')
      }
      const successMessage = this.operation === 'edit' ? 'Changes have been saved successfully.' : 'Deactivation Reason has been successfully created.'
      this.$store.dispatch({
        type: 'customDialog/showDialog',
        isSuccess: resp.ok,
        message: resp.ok ? successMessage : data.error,
        callback: resp.ok ? successCallback : () => {}
      })
    },
    /*
     * setDoesNameExists ()
     *  - this function is called if there
     *  - is already a file with the same name on the database
     */
    setDoesNameExists () {
      this.$store.commit({
        type: 'masterData/set',
        doesNameExists: false
      })
    },
    /*
     * onVuelidate ()
     *  - this function validates all fields
     */
    onVuelidate (name) {
      if (name === 'name' && this.doesNameExists) {
        this.setDoesNameExists()
      }

      this.$v[`${name}`].$touch()
    },
    reset () {
      this.$store.commit({
        type: 'masterData/reset'
      })

      this.$v.$reset()
    },
    /*
     * getDeactivationReasons ()
     *  - this function gets an array of deactivation reasons
     *  - for validation purposes
     */
    async getDeactivationReasons () {
      const resp = await crud('appConfiguration').get('')
      const { entries } = await resp.json()
      this.itemsList = entries[0].deactivationReasons
      this.appConfigId = entries[0]._id
    }
  },
  validations () {
    return fieldValidations(this)
  }
}
</script>

<style scoped>
  .v-card__title {
    font-size: 32px !important;
  }

  .v-textarea>>>.v-text-field__details {
    margin-bottom: 0;
  }

  textarea {
    color: red !important;
  }

  .modal__name {
    border-bottom: 1px solid #C6C6C6;
    color: rgba(0, 0, 0, 0.42);
    padding-bottom: 5px;
    margin: 10px 0;
  }

  .name--exists>>>input {
    color: #C83B4C;
  }
</style>
