<template>
  <v-dialog
    v-model="showDeactivationModal"
    persistent
    width="450"
  >
    <v-card
      class="px-10 py-5"
      elevation="0"
    >
      <v-container class="d-flex pb-0 align-center">
        <v-icon
          color="#C83B4C"
          size="65"
        >
          {{ 'mdi-alert-circle-outline' }}
        </v-icon>
        <div>
          <v-card-subtitle
            class="pt-0 pr-0"
            :style="{ fontSize: '16px' }"
          >
            {{ message }}
          </v-card-subtitle>
        </div>
      </v-container>

      <v-container class="d-flex pb-0">
        <v-combobox
          v-model="deactivationReason"
          :items="reasonOpts"
          outlined
          label="Select a reason to deactivate."
          :error-messages="reasonErrors"
          @input="$v.deactivationReason.$touch()"
          @blur="$v.deactivationReason.$touch()"
        />
      </v-container>

      <v-container
        class="px-1 text-end ma-0"
      >
        <v-btn
          v-for="(button,index) in buttons"
          :key="index"
          :class="`${index !== 0 ? 'ml-5' : ''} text-capitalize ${!button.outlined && 'white--text'}`"
          :outlined="button.outlined"
          :color="button.color"
          :loading="loading"
          @click="onButtonClick(button.methodName)"
        >
          {{ button.text }}
        </v-btn>
      </v-container>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapFields } from 'vuex-map-fields'
import crud from '../../../rest/crud'
import { validationMixin } from 'vuelidate'
import { required } from 'vuelidate/lib/validators'

export default {
  name: 'DeactivationModal',
  mixins: [validationMixin],
  data: () => ({
    message: 'Are you sure you want to deactivate account?',
    loading: false,
    reasonOpts: [],
    buttons: [
      {
        text: 'Yes',
        color: '#C83B4C',
        outlined: false,
        methodName: 'onSaveClick'
      },
      {
        text: 'No',
        color: '#C83B4C',
        outlined: true,
        methodName: 'onCancelClick'
      }
    ]
  }),
  computed: {
    ...mapFields('user', {
      showDeactivationModal: 'showDeactivationModal',
      deactivationReason: 'deactivationReason',
      _id: '_id'
    }),
    reasonErrors () {
      const errors = []
      if (!this.$v.deactivationReason.$dirty) return errors
      !this.$v.deactivationReason.required && errors.push('Please input a reason for deactivating account.')
      return errors
    }
  },
  created () {
    this.getDeactivationReasons()
  },
  methods: {
    onButtonClick (methodName) {
      this[`${methodName}`]()
    },
    async getDeactivationReasons () {
      const resp = await crud('appConfiguration').get('')
      const { entries } = await resp.json()
      this.reasonOpts = entries[0].deactivationReasons
    },
    getSchema () {
      return {
        deactivationReason: this.deactivationReason
      }
    },
    async onSaveClick () {
      this.$v.$touch()
      if (!this.$v.$invalid) {
        const resp = await crud(`admin/user/profile/${this._id}/deactivate`).update(null, this.getSchema())
        const data = await resp.json()

        const successCallback = () => {
          this.loading = false
          this.resetUser()
          this.$store.commit({
            type: 'user/set',
            shouldReloadTable: true
          })
        }

        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: resp.ok,
          message: resp.ok ? 'Your user was successfully deactivated.' : data.error || data.message,
          callback: resp.ok ? successCallback : () => {

          }
        })
      }
    },
    onCancelClick () {
      this.$store.commit({
        type: 'user/set',
        showDeactivationModal: false
      })
    },
    resetUser () {
      this.$store.commit({
        type: 'user/reset'
      })

      this.$v.$reset()
    }
  },
  validations: {
    deactivationReason: {
      required
    }
  }
}
</script>

<style>

</style>
