<!--
- File name: Security.vue
-
- Program description:
- This component is used when the user want to change his or her own password
- Field validations to check matched password and required fields.
-->
<template>
  <v-container flex>
    <v-row
      align="center"
      justify="center"
    >
      <v-col
        cols="12"
        sm="5"
      >
        <v-card tile>
          <v-toolbar flat>
            <v-toolbar-title>
              {{ $data.$meta.forms.changePass.title }}
            </v-toolbar-title>
            <v-spacer />
            <v-tooltip bottom>
              <template v-slot:activator="{ on }">
                <v-btn
                  icon
                  large
                  v-on="on"
                >
                  <v-icon>mdi-information-variant</v-icon>
                </v-btn>
              </template>
              <span>{{ $data.$meta.forms.changePass.tooltip }}</span>
            </v-tooltip>
          </v-toolbar>
          <v-card-text>
            <v-form lazy-validation>
              <v-text-field
                id="oldPassword"
                v-model.trim="oldPassword"
                label="Old Password"
                :error-messages="genericError('oldPassword', 'Old Password')"
                :append-icon="$data.$password.show0 ? 'mdi-eye' : 'mdi-eye-off'"
                :type="$data.$password.show0 ? 'text' : 'password'"
                outlined
                @input="$v.oldPassword.$touch()"
                @blur="$v.oldPassword.$touch()"
                @click:append="$data.$password.show0 = !$data.$password.show0"
              />
              <v-text-field
                id="password"
                v-model.trim="password"
                label="Password"
                :error-messages="genericError('password', 'Password')"
                :append-icon="$data.$password.show1 ? 'mdi-eye' : 'mdi-eye-off'"
                :type="$data.$password.show1 ? 'text' : 'password'"
                outlined
                @input="$v.password.$touch()"
                @blur="$v.password.$touch()"
                @click:append="$data.$password.show1 = !$data.$password.show1"
              />
              <v-text-field
                id="confirmPassword"
                v-model.trim="confirmPassword"
                label="Confirm Password"
                :error-messages="confirmPasswordError"
                :append-icon="$data.$password.show2 ? 'mdi-eye' : 'mdi-eye-off'"
                :type="$data.$password.show2 ? 'text' : 'password'"
                outlined
                @input="$v.confirmPassword.$touch()"
                @blur="$v.confirmPassword.$touch()"
                @click:append="$data.$password.show2 = !$data.$password.show2"
              />
            </v-form>
          </v-card-text>
          <v-card-actions>
            <v-btn
              text
              @click="goBack"
            >
              <v-icon>
                mdi-arrow-left
              </v-icon>
              Back
            </v-btn>
            <v-spacer />
            <v-btn
              v-if="!$data.$loading"
              color="primary"
              text
              @click="clear"
            >
              Clear
            </v-btn>
            <v-btn
              v-if="showLabel('canChangePassword')"
              color="primary"
              type="button"
              :loading="$data.$loading"
              @click="submit"
            >
              {{ getLabel('canChangePassword', $data.$meta.forms.changePass.button) }}
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { validationMixin, custom, validationErrors } from '@/utils/validations'
import { sameAs } from 'vuelidate/lib/validators'
import { metaMixin, errors } from '@/meta'
import password from '@/utils/webapi/password'
import { privilegeMixin } from 'session-plugin'

export default {
  name: 'Security',
  mixins: [validationMixin, metaMixin, privilegeMixin],
  data: () => ({
    oldPassword: '',
    password: '',
    confirmPassword: '',
    $password: {
      show0: false,
      show1: false,
      show2: false
    },
    $loading: false
  }),
  validations: {
    password: custom.password,
    oldPassword: custom.oldPassword,
    confirmPassword: {
      ...custom.password,
      sameAs: sameAs('password')
    }
  },
  computed: {
    ...validationErrors,
    userRole () {
      return this.$route.params.userRole || this.$route.path.split('/')[1]
    }
  },
  methods: {
    async submit () {
      this.$v.$touch()
      if (!this.$v.$invalid) {
        this.$data.$loading = true
        const resp = await password.request.change(this.oldPassword)
        const jData = await resp.json()
        if (resp.ok) {
          this.finishChangePass(jData.otp)
          return
        }
        let alertMessage = {
          message: errors.generic,
          type: 'error'
        }
        if (jData.error === 'Incorrect password.') {
          alertMessage = {
            message: 'Old password is incorrect. Please input correct password.',
            type: 'error'
          }
        }
        this.$store.dispatch('showAlert', alertMessage)
        this.$data.$loading = false
      }
    },
    async finishChangePass (otp) {
      this.$data.$loading = true
      const resp = await password.change(otp, this.password)
      const jData = await resp.json()
      resp && (this.$data.$loading = false)
      let alertMessage = {
        message: errors.generic,
        type: 'error'
      }
      if (resp.ok) {
        alertMessage = {
          message: jData.message,
          type: 'success'
        }
        this.clear()
        this.goBack()
      }
      this.$store.dispatch('showAlert', alertMessage)
      if (!resp.ok) this.$data.$alert.show = true
    },
    goBack () {
      this.$router.go(-1)
    },
    reRoute () {
      this.$router.push({ name: this.$s.userType !== 'Internal' ? 'ApplicantDashboard' : 'AdminDashboard' })
    },
    clear () {
      this.$v.$reset()
      this.oldPassword = ''
      this.password = ''
      this.confirmPassword = ''
    }
  }
}
</script>
