<!--
- File name: ChangePassword.vue
-
- Program description:
- This modal allows the user to change
- their password while inside the profile page
-->

<template>
  <v-dialog
    v-model="dialog"
    max-width="500"
    persistent
  >
    <template v-slot:activator="{ on, attrs }">
      <v-btn
        color="primary"
        dark
        v-bind="attrs"
        v-on="on"
      >
        Change Password
      </v-btn>
    </template>
    <v-card
      class="pa-5 pb-10"
      rounded="lg"
    >
      <p class="text-center pa-5 text-h5 font-weight-bold mb-0">
        Change Password
      </p>

      <v-col class="pa-3 pb-0">
        <v-form lazy-validation>
          <template v-for="field in fields">
            <v-container
              :key="field.value"
              class="pa-0"
            >
              <p class="font-weight-bold mb-0">
                {{ field.text }}
              </p>
              <v-container
                :class="field.value === 'newPassword' ? 'container__new-password' : ''"
                pa-0
              >
                <v-text-field
                  :id="field.text"
                  :value="$data[`${field.value}`]"
                  :append-icon="show[`${field.value}`] ? 'mdi-eye' : 'mdi-eye-off'"
                  outlined
                  :type="show[`${field.value}`] ? 'text' : 'password'"
                  :loading="loading"
                  :disabled="loading"
                  :error-messages="genericError(field.value, field.text)"
                  @click:append="onTogglePasswordVisibility(field.value)"
                  @input="onInputPassword($event, field.value)"
                  @blur="onVuelidate(field.value)"
                />
              </v-container>
            </v-container>
          </template>
        </v-form>
      </v-col>
      <v-col class="py-0">
        <p class="password__note">
          {{ note }}
        </p>
      </v-col>

      <v-card-actions>
        <v-spacer />
        <v-btn
          color="primary"
          block
          :disabled="loading"
          :loading="loading"
          @click="submit"
        >
          change password
        </v-btn>
      </v-card-actions>
      <v-card-actions>
        <v-btn
          color="error"
          block
          :disabled="loading"
          :loading="loading"
          @click="onCancel()"
        >
          cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { validationMixin, validationErrors } from '@/utils/validations'
import { metaMixin, errors } from '@/meta'
import password from '@/utils/webapi/password'
import { privilegeMixin } from 'session-plugin'
import fieldValidations from '../validations'
import { capitalize } from '../../../utils/helpers'

export default {
  name: 'ChangePassword',
  mixins: [validationMixin, metaMixin, privilegeMixin],
  data: () => ({
    dialog: false,
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    show: {
      currentPassword: false,
      newPassword: false,
      confirmPassword: false
    },
    loading: false,
    fields: [
      { text: 'Current Password', value: 'currentPassword' },
      { text: 'New Password', value: 'newPassword' },
      { text: 'Confirm Password', value: 'confirmPassword' }
    ],
    note: 'The system will require you to log out upon successful change password.'
  }),
  computed: {
    ...validationErrors
  },
  methods: {
    capitalize,
    async submit () {
      this.$v.$touch()

      if (!this.$v.$invalid) {
        this.loading = true
        const resp = await password.request.change(this.currentPassword)
        const jData = await resp.json()
        jData.ok = resp.ok
        let alertMessage = {
          message: errors.generic,
          type: 'error'
        }

        if (resp.ok) {
          const otpResp = await password.change(jData.otp, this.newPassword)

          if (otpResp.ok) {
            alertMessage = {
              message: 'Your password has been changed successfully.',
              additionalMessage: 'Your account has been automatically logged out.',
              messageClass: 'font-weight-bold',
              buttonText: 'LOG IN',
              buttonColor: 'primary',
              dialogWidth: 500,
              buttonWidth: 100,
              buttonHeight: 30,
              type: 'success'
            }

            this.$s.destroySession()
            this.reset()
          } else {
            const json = await otpResp.json()
            alertMessage = {
              message: json.error,
              type: 'error'
            }
          }
        }

        if (jData.error === 'Incorrect password.') {
          alertMessage = {
            message: 'Current password is incorrect. Please input the correct password.',
            type: 'error'
          }
        }

        this.showCustomDialog(alertMessage)
        this.loading = false
      }
    },
    showCustomDialog (alertMessage) {
      const successCallback = () => {
        this.$router.push({ name: 'Login' })
      }

      this.$store.commit({
        type: 'customDialog/SET_STATE',
        isSuccess: alertMessage.type === 'success',
        message: alertMessage.message,
        messageClass: alertMessage.messageClass,
        additionalMessage: alertMessage.additionalMessage,
        buttonText: alertMessage.buttonText,
        buttonColor: alertMessage.buttonColor,
        buttonHeight: alertMessage.buttonHeight,
        buttonWidth: alertMessage.buttonWidth,
        dialogWidth: alertMessage.dialogWidth,
        callback: alertMessage.message === 'Password updated' ? successCallback : () => {}
      })
    },
    onInputPassword ($event, name) {
      this[`${name}`] = $event
      this.onVuelidate(name)
    },
    onVuelidate (name) {
      this.$v[`${name}`].$touch()
    },
    onTogglePasswordVisibility (name) {
      this.show[`${name}`] = !this.show[`${name}`]
    },
    onCancel () {
      this.$store.commit({
        type: 'confirmationDialog/SET_STATE',
        isSuccess: false,
        title: 'Are you sure you want to cancel?',
        message: 'Changes you made will not be saved.',
        callback: this.reset
      })
    },
    reset () {
      this.currentPassword = ''
      this.newPassword = ''
      this.confirmPassword = ''
      this.dialog = false
      this.$v.$reset()
    }
  },
  validations () {
    return fieldValidations(this)
  }
}
</script>

<style scoped>
  .container__new-password:focus-within::before {
    content: "At least 8 characters \a At least 1 special character \a At least 1 upper case letter \a At least 1 lower case letter \a At least 1 number";
    background-color: rgb(255, 0, 0, 0.6);
    border-radius: 5px;
    white-space: pre-wrap;
    padding: 10px;
    color: white;
    position: absolute;
    font-weight: bold;
    bottom: 61%;
    width: 50%;
  }

  .password__note {
    color: #469B4C;
  }
</style>
