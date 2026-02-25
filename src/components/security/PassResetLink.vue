<!--
- File name: PassResetLink.vue
-
- Program description:
- This component is used when the user changes his/her password.<style scoped>
- Email notification would lead to this page in the system.
-->
<template>
  <v-container id="inspire">
    <AppBar>
      <template v-slot:title>
        {{ $data.$meta.forms.signup.title }}
      </template>
    </AppBar>
    <v-row
      align="center"
      justify="center"
    >
      <v-col
        cols="12"
        sm="8"
        md="4"
      >
        <v-card
          v-if="$data.$meta.isSubmitted === false"
          class="pa-5 mx-auto mt-5"
          width="425px"
          :loading="$data.$meta.isLoading"
        >
          <v-row
            justify="center"
          >
            <v-card-title class="text-h5 font-weight-bold mb-n3">
              Create New Password
            </v-card-title>
          </v-row>
          <v-row class="py-5 mx-n1">
            <div>
              <v-card-subtitle class="black--text">
                Password must contain:
              </v-card-subtitle>
              <v-card-text :class="`${$data.$meta.isEightChars ? 'black' : 'red'}--text py-0`">
                Minimum 8 characters
              </v-card-text>
              <v-card-text :class="`${$data.$meta.hasSpecial ? 'black' : 'red'}--text py-0`">
                At least 1 special character
              </v-card-text>
              <v-card-text :class="`${$data.$meta.hasUpperCase ? 'black' : 'red'}--text py-0`">
                At least 1 upper case letter
              </v-card-text>
              <v-card-text :class="`${$data.$meta.hasLowerCase ? 'black' : 'red'}--text py-0`">
                At least 1 lower case letter
              </v-card-text>
              <v-card-text :class="`${$data.$meta.hasNumber ? 'black' : 'red'}--text py-0`">
                At least 1 number
              </v-card-text>
            </div>
          </v-row>
          <v-row class="px-4">
            <PasswordForm
              ref="passwordForm"
              :can-edit="!$data.$meta.readOnly"
              v-bind="{ password, confirmPassword }"
              is-reset-password
              :loading="$data.$meta.isLoading"
              @change="$data[$event.key] = $event.value, resetErrors()"
            />
          </v-row>

          <v-card-actions>
            <v-btn
              color="pshs-blue"
              dark
              type="button"
              block
              :loading="$data.$meta.isLoading"
              @click="resetPassword"
            >
              Reset Password
            </v-btn>
          </v-card-actions>
          <!-- <router-link
            v-if="!$data.$meta.isLoading"
            class="nav-link d-flex justify-center"
            :to="{name: 'Login'}"
          >
            <v-btn
              text
            >
              Back to Login
            </v-btn>
          </router-link> -->
        </v-card>

        <AfterSubmit
          v-else
          title="Password Updated"
          text="You can now use your password to login to your account."
          icon="mdi-check-circle"
          :button-function="toLogin"
          button-text="Log in Now"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import AppBar from '../../features/Main/components/AppBar.vue'
import PasswordForm from '@/components/security/PasswordForm'
import { metaMixin } from '@/meta'
import password from '@/utils/webapi/password'
import crud from '@/rest/crud'
import AfterSubmit from '@/components/modals/AfterSubmit'
import { validationMixin, validationErrors } from '@/utils/validations'

export default {
  name: 'PassResetLink',
  components: {
    AppBar,
    PasswordForm,
    AfterSubmit
  },
  mixins: [metaMixin, validationMixin],
  data: () => ({
    password: '',
    confirmPassword: '',
    $meta: {
      isLoading: false,
      isSubmitted: false,
      isEightChars: true,
      hasSpecial: true,
      hasUpperCase: true,
      hasLowerCase: true,
      hasNumber: true
    },
    $opts: {
      password: {
        show: false,
        showConfirm: false
      }
    }
  }),
  computed: {
    ...validationErrors,
    isInvalid () {
      let invalid
      for (const form in this.$refs) {
        const ref = this.$refs[`${form}`]
        if (ref.$v && !invalid) {
          invalid = ref.$v.$invalid
        }
      }
      return invalid
    },
    hasErrors () {
      const validators = ['isEightChars', 'hasSpecial', 'hasUpperCase', 'hasLowerCase', 'hasNumber']
      return validators.some(item => this.$data.$meta[`${item}`] === false)
    }
  },
  async created () {
    await this.$s.ready
    this.validateLink()
  },
  methods: {
    toLogin () {
      return this.$router.push({ name: 'Login' })
    },
    async validateLink () {
      const { email, username, otp } = this.$route.query
      const resp = await crud('user/password/reset').get({ username, email, otp })
      if (!resp.ok) {
        this.$router.push({ path: '/error/linkexpired' })
      }
    },
    async resetPassword () {
      this.resetErrors()
      this.validate()
      this.checkForErrors()
      if (!this.hasErrors && !this.isInvalid) {
        this.$data.$meta.isLoading = true
        const { query } = this.$route
        const resp = await password.emailChangePassword(query.username, query.otp, this.password)
        const jData = await resp.json()
        this.$data.$meta.isLoading = false
        if (!resp.ok) {
          this.$store.dispatch('showAlert', {
            message: (jData.error.includes('expired')) ? 'Reset password link expired.' : jData.error || jData.message,
            type: 'error'
          })
          return
        }
        this.$data.$meta.isSubmitted = true
      }
    },
    validate () {
      for (const form in this.$refs) {
        const ref = this.$refs[`${form}`]
        if (ref.$v) {
          ref.$v.$touch()
        }
      }
    },
    checkForErrors () {
      if (this.password.length < 8) this.$data.$meta.isEightChars = false
      if (!/[~`!#$%^&*+=\-[\]\\';,/{}|\\":<>?@]/g.test(this.password)) this.$data.$meta.hasSpecial = false
      if (!/[A-Z]/g.test(this.password)) this.$data.$meta.hasUpperCase = false
      if (!/[a-z]/g.test(this.password)) this.$data.$meta.hasLowerCase = false
      if (!/[0-9]/g.test(this.password)) this.$data.$meta.hasNumber = false
    },
    resetErrors () {
      this.$data.$meta.isEightChars = true
      this.$data.$meta.hasSpecial = true
      this.$data.$meta.hasUpperCase = true
      this.$data.$meta.hasLowerCase = true
      this.$data.$meta.hasNumber = true
    }
  }
}
</script>
