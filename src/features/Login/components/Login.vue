<!--
- File name: Login.vue
-
- Program description:
- This component contains the means to log in within the system.
-
- Login validation and request
- Forgot password functionality
- Navigation to Sign Up page
-->
<template>
  <div class="container d-flex align-center justify-center">
    <v-card
      width="425px"
      class="pa-5 py-10"
      max-height="650px"
      rounded="lg"
    >
      <v-card-title class="justify-center">
        Log in to your Account
      </v-card-title>

      <v-form
        class="pa-5"
        lazy-validation
      >
        <v-text-field
          id="username"
          v-model.trim="username"
          class="username-field"
          label="Username"
          name="username"
          type="text"
          :error-messages="invalidCredError || genericError('username', 'Username')"
          @input="$v.username.$touch(), invalidCredError = null"
          @blur="$v.username.$touch()"
          @keyup.enter="submit(false)"
        />
        <v-text-field
          id="password"
          v-model="password"
          label="Password"
          class="password-field"
          name="password"
          :error-messages="invalidCredError || genericError('password', 'Password')"
          :append-icon="$data.$meta.password.show ? 'mdi-eye' : 'mdi-eye-off'"
          :type="$data.$meta.password.show ? 'text' : 'password'"
          @input="$v.password.$touch(), invalidCredError = null"
          @blur="$v.password.$touch()"
          @keyup.enter="submit(false)"
          @click:append="$data.$meta.password.show = !$data.$meta.password.show"
        />
      </v-form>
      <v-row
        align="end"
        justify="end"
        class="mx-5"
      >
        <router-link
          class="nav-link"
          :to="{name: 'PassReset'}"
        >
          <p>
            Forgot Password?
          </p>
        </router-link>
      </v-row>

      <v-row
        class="mt-10 pb-5 mx-2"
      >
        <v-col cols="12">
          <v-btn
            id="login-button"
            color="pshs-blue"
            type="button"
            block
            class="my-3"
            dark
            :loading="loading"
            @click.stop="submit(false)"
          >
            Log in
          </v-btn>
        </v-col>
      </v-row>
      <v-row
        align="center"
        justify="center"
      >
        <p class="text-center">
          Don't have an account? Please contact your administrator.
        </p>
      </v-row>
    </v-card>
    <v-dialog
      v-model="lockedDialog"
      width="425"
    >
      <v-card>
        <v-card-title class="justify-center text-h4 font-weight-bold py-8">
          Account is Locked
        </v-card-title>
        <p
          class="text-center px-8 pt-8"
        >
          Account is locked due to 5 consecutive unsuccessful login attempts. You can try to login again after 3 minutes.
        </p>
        <div>
          <router-link
            :to="{name: 'PassResetWithUser', params: {username}}"
          >
            <p class="blue--text text-center">
              Reset your password.
            </p>
          </router-link>
        </div>

        <v-card-actions>
          <v-spacer />
          <v-btn
            class="my-8"
            color="pshs-blue"
            dark
            @click="lockedDialog = false"
          >
            OK
          </v-btn>
          <v-spacer />
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { validationMixin, validationErrors } from '@/utils/validations'
import fieldValidations from '../validations'
import { errors } from '@/meta'
import { mapGetters } from 'vuex'
import Cookies from 'js-cookie'

export default {
  mixins: [validationMixin],
  data: () => ({
    username: '',
    password: '',
    prevLink: '',
    $meta: {
      password: {
        show: false
      }
    },
    loginCode: '',
    lockedDialog: false,
    loading: false,
    otpErrorMessage: '',
    invalidCredError: null,
    timerCount: 0,
    loginWithBackup: false,
    userType: '',
    multipleLogin: false
  }),
  computed: {
    ...validationErrors,
    ...mapGetters({
      dialog: 'getDialog'
    })
  },
  watch: {
    timerCount: {
      handler (value) {
        if (value > 0) {
          setTimeout(() => {
            this.timerCount--
          }, 1000)
        }
      },
      immediate: true
    }
  },
  created () {
    this.dialog.show = false
    this.username = this.$route.params.username
  },
  mounted () {
    if (this.username) {
      this.showAlert({
        message: 'Please remember this username. You will use it every time you login to the system.',
        type: 'info'
      })
    }
  },
  methods: {
    submit: async function (forceful) {
      this.$v.$touch()

      if (!this.$v.$invalid) {
        this.loading = true
        const { $meta, ...creds } = this.$data
        creds.password = creds.password.replace(/\s*$/, '')
        const resp = await this.$s.login(creds, forceful)
        this.loading = false

        if (!resp.ok) {
          let { error } = this.$s
          const lockedMessage = ['User is locked out.', 'User is now locked out.']
          const invalidCredMessage = ['User credentials not found.', 'Incorrect password.']

          const isInvalid = invalidCredMessage.some(message => error.includes(message))
          const isDeactivated = error.includes('deactivated')
          const isLocked = lockedMessage.some(message => error.includes(message))

          if (isDeactivated) {
            error = 'Your account has been deactivated. Please contact the administrator to activate your account.'
          }

          if (isInvalid) {
            this.invalidCredError = ['Invalid login credentials.']
            return
          }

          if (isLocked) {
            this.lockedDialog = true
            return
          }

          if (error.includes('Maximum number of sessions has been reached.')) {
            this.$store.dispatch('showDialog', {
              title: 'Multiple Logins',
              message: errors.currentlyLoggedIn,
              callback: async () => {
                this.multipleLogin = true
                return this.submit(true)
              }
            })
            return
          }

          const incorrectLoginArray = ['Incorrect password.', 'User credentials not found.']
          const isIncorrect = incorrectLoginArray.some(message => error.includes(message))

          if (isIncorrect) {
            error = errors.incorrectCredentials
          }

          this.$store.dispatch('showAlert', {
            message: error,
            type: 'error'
          })
        } else {
          this.$store.dispatch({
            type: 'customDialog/showDialog',
            isSuccess: true,
            message: 'Login Success',
            callback: () => {}
          })

          this.redirect()
          this.$v.$reset()
        }
      }
    },
    clearOverdueCookies () {
      const cookieName = 'hideOverdue'
      const overdueCookie = Cookies.get(cookieName)
      if (overdueCookie) Cookies.remove(cookieName)
    },
    async redirect () {
      await this.$s.ready
      this.clearOverdueCookies()
      if (this.$s.userType === 'guest') return false
      this.$router.push({
        name: 'DashboardMain'
      })
    }
  },
  validations () {
    return fieldValidations
  }
}
</script>

<style scoped>
  .container {
    height: 100%;
  }

  .v-card__title {
    font-size: 1.9em;
    font-style: 600;
  }

</style>
