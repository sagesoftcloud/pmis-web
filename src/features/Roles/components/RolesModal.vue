<template>
  <v-dialog
    v-model="showRolesModal"
    persistent
    width="550"
  >
    <v-card
      class="px-10 py-5"
      elevation="0"
    >
      <v-container
        class="px-0 mt-1 mx-0"
      >
        <v-row>
          <v-col
            class="py-0"
          >
            <v-card-title class="px-0 text-h4 font-weight-bold">
              {{ modalTitle[`${operation}`] }}
            </v-card-title>
          </v-col>
        </v-row>
        <v-row class="mb-5 ml-1">
          <v-text-field
            v-model="roleName"
            :label="roleName ? '' : 'Role Name'"
            class="required-field"
            :error-messages="existingRoleError || genericError('roleName','role')"
            :disabled="operation === 'view'"
            @input="onVuelidate('roleName'), existingRoleError = null"
            @blur="onVuelidate('roleName')"
          />
        </v-row>
        <v-card>
          <v-sheet class="pa-4 primary">
            <v-text-field
              v-model="search"
              class="mb-n5"
              label="Search role access"
              outlined
              dark
              flat
              solo-inverted
              dense
              clearable
              prepend-inner-icon="mdi-magnify"
              clear-icon="mdi-close-circle-outline"
            />
          </v-sheet>

          <v-divider />
          <v-card-text
            class="overflow-y-auto"
            style="height: 300px;"
          >
            <v-treeview
              ref="myTreeview"
              v-model="featuresList"
              :search="search"
              selectable
              :disabled="operation === 'view'"
              item-key="value"
              :items="features"
              :value="featuresList"
            />
          </v-card-text>
        </v-card>
        <v-card-text v-if="operation === 'view'">
          <span class="font-weight-bold ml-n4">Created By:</span> {{ createdBy || '' }}
        </v-card-text>

        <v-container :class="`d-flex justify-end pa-0 ${operation !== 'view' && 'mt-15'}`">
          <v-btn
            v-for="(button, index) in buttons"
            :key="button.text"
            class="text-capitalize white--text"
            :class="index !== 0 ? 'ml-5' : ''"
            :color="button.color"
            :disabled="button.isDisabled || loading"
            :loading="loading"
            :height="button.height || 35"
            :style="button.style || {}"
            :width="button.width || 115"
            @click="onButtonClick(button.methodName)"
          >
            {{ button.text }}
          </v-btn>
        </v-container>
      </v-container>
    </v-card>
  </v-dialog>
</template>

<script>
import { validationMixin, validationErrors } from '@/utils/validations'
import { required, minLength } from 'vuelidate/lib/validators'
import crud from '../../../rest/crud'
import rolesTable from '../lookups/rolesTable'
import { mapFields } from 'vuex-map-fields'
import { removeWhiteSpace } from '@/utils/helpers'

export default {
  name: 'RolesModal',
  components: {

  },
  mixins: [
    validationMixin
  ],
  data: () => ({
    features: rolesTable.entries,
    search: '',
    modalTitle: {
      view: 'User Role View',
      edit: 'Edit Role',
      create: 'Create Role'
    },
    existingFeatures: [],
    existingRoleError: null,
    loading: false,
    menuProps: { bottom: true, offsetY: true }
  }),
  computed: {
    ...validationErrors,
    ...mapFields('role', [
      'showRolesModal',
      'operation',
      'featuresList',
      'roleName',
      '_configType',
      'createdBy',
      'isMapped'
    ]),
    buttons () {
      const buttonOpts = {
        view: {
          text: 'Edit',
          methodName: 'onChangeView'
        },
        edit: {
          text: 'Save Changes',
          methodName: 'onUpdate'
        },
        create: {
          text: 'Save',
          methodName: 'onCreate'
        }
      }
      return [
        {
          text: this.operation && buttonOpts[`${this.operation}`].text,
          color: 'success',
          methodName: this.operation && buttonOpts[`${this.operation}`].methodName,
          isDisabled: this.isMapped
        },
        {
          text: this.operation === 'view' ? 'Close' : 'Cancel',
          color: 'error',
          methodName: 'onCancelClick',
          isDisabled: false
        }
      ]
    },
    updatedRoleName () {
      return removeWhiteSpace(this.roleName).toLowerCase()
    }
  },
  watch: {
    operation (newVal) {
      if (newVal === 'edit') {
        this.existingFeatures = this.featuresList
      }
    }
  },
  validations: {
    roleName: {
      required,
      minLength: minLength(5)
    }
  },
  methods: {
    onButtonClick (methodName) {
      this[`${methodName}`]()
    },
    onCancelClick () {
      if (this.operation === 'view') {
        this.resetRole()
        return
      }

      const onSuccessCallback = () => {
        this.resetRole()
      }

      this.$store.commit({
        type: 'confirmationDialog/SET_STATE',
        isSuccess: false,
        title: 'Are you sure you want to cancel?',
        message: '',
        callback: onSuccessCallback
      })
    },
    async onUpdate () {
      this.$v.$touch()
      if (!this.$v.$invalid) {
        const featuresRemoved = this.existingFeatures.map(item => ({
          value: item,
          available: this.featuresList.includes(item)
        }))
        const featuresAdded = this.featuresList
          .filter(item => !this.existingFeatures.includes(item))
          .map(item => ({
            value: item,
            available: true
          }))

        const resp = await crud(`config/roleaccess/${this._configType}`).update(null, {
          label: this.roleName,
          features: [
            ...featuresRemoved,
            ...featuresAdded
          ]
        })
        const data = await resp.json()

        if (data.error && data.error.includes('already exists')) {
          this.existingRoleError = ['Role name already exist.']
          return
        }

        const successCallback = () => {
          this.resetRole()
          this.$store.commit({
            type: 'role/set',
            shouldReloadTable: true
          })
        }

        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: resp.ok,
          message: resp.ok ? 'Role has been successfully updated.' : data.error,
          callback: resp.ok ? successCallback : () => {}
        })
      }
    },
    async onCreate () {
      this.$v.$touch()
      if (!this.$v.$invalid) {
        this.loading = true
        this.featuresList = this.featuresList.concat(['login', 'logout', 'session', 'viewOwnProfile', 'viewDashboard'])
        const body = {
          roleName: this.updatedRoleName,
          label: this.roleName,
          features: this.featuresList
        }
        const resp = await crud('config/roleaccess').create(body)
        const data = await resp.json()

        if (data.error && data.error.includes('already exists')) {
          this.existingRoleError = ['Role name already exist.']
          this.loading = false
          return
        }

        const successCallback = () => {
          this.resetRole()
          this.$store.commit({
            type: 'role/set',
            shouldReloadTable: true
          })
        }

        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: resp.ok,
          message: resp.ok ? 'Role has been successfully created.' : data.error,
          callback: resp.ok ? successCallback : () => {
            this.loading = false
          }
        })
      }
    },
    onVuelidate (name) {
      this.$v[`${name}`].$touch()
    },
    onChangeView () {
      this.$store.commit({
        type: 'role/set',
        operation: 'edit'
      })
    },
    resetRole () {
      this.$store.commit({
        type: 'role/reset'
      })
      this.existingFeatures = []
      this.existingRoleError = null
      this.search = ''
      this.$refs.myTreeview.updateAll(false)
      this.loading = false
      this.$v.$reset()
    }
  }
}
</script>
