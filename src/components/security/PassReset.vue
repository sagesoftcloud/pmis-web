<!--
- File name: PassReset.vue
-
- Program description:
- This component is used to reset the user password.
-->
<template>
  <div class="container d-flex align-center justify-center">
    <v-card
      width="425px"
      class="pa-5 py-10"
      max-height="650px"
      rounded="lg"
    >
      <div
        class="d-flex justify-center"
      >
        <v-badge
          overlap
          bordered
          offset-y="20"
          offset-x="20"
          :value="isPasswordSent"
        >
          <v-icon
            class="text-h3"
            color="pshs-blue"
          >
            {{ `mdi-${isPasswordSent? 'email' : 'lock-question'}` }}
          </v-icon>
        </v-badge>
      </div>
      <v-card-title class="justify-center text-h4 font-weight-bold">
        {{ cardTitle }}
      </v-card-title>
      <v-card-text class="black--text">
        {{ cardMessage }}
      </v-card-text>
      <v-card-text v-if="!isPasswordSent">
        <v-text-field
          id="email"
          v-model.trim="email"
          label="Email"
          type="email"
          :error-messages="invalidEmailMessage || emailError"
          @input="$v.email.$touch(), invalidEmailMessage = null"
          @blur="$v.email.$touch()"
          @keydown.enter="submit"
        />
      </v-card-text>
      <v-card-actions>
        <v-btn
          color="pshs-blue"
          dark
          width="100%"
          type="button"
          :loading="$data.$meta.loading"
          @click="submit"
        >
          {{ isPasswordSent ? 'Back To Login' : 'Reset Password' }}
        </v-btn>
      </v-card-actions>
      <v-container v-if="isPasswordSent">
        <v-card-text class="my-0 py-0 text-center">
          Did not receive the email? Check your spam filter,
        </v-card-text>
        <v-card-text
          class="my-0 py-0 text-center blue--text"
          :style="`cursor: ${timeLeft > 0 ? 'default' : 'pointer'};`"
          @click="resend"
        >
          or resend link in <span class="font-weight-bold">{{ formattedTimeLeft }}</span>
        </v-card-text>
      </v-container>
      <router-link
        v-else
        class="d-flex justify-center"
        :to="{name: 'Login'}"
      >
        <v-card-text
          class="text-center blue--text"
        >
          Go Back to Login
        </v-card-text>
      </router-link>
    </v-card>
  </div>
</template>

<script>
import { validationMixin, custom, validationErrors } from '@/utils/validations'
import { metaMixin } from '@/meta'
import password from '@/utils/webapi/password'

export default {
  name: 'PassReset',
  mixins: [validationMixin, metaMixin],
  data: () => ({
    email: '',
    isPasswordSent: false,
    timeLimit: 180,
    timePassed: 0,
    timerInterval: null,
    invalidEmailMessage: null,
    $meta: {
      loading: false
    }
  }),
  validations: {
    email: custom.email
  },
  computed: {
    ...validationErrors,
    cardTitle () {
      return this.isPasswordSent ? 'Check your Email' : 'Forgot Password'
    },
    cardMessage () {
      return this.isPasswordSent ? 'We have sent password recover instructions to your email'
        : 'Enter the email address associated with your account and we’ll send you a link to reset your password.'
    },
    formattedTimeLeft () {
      const timeLeft = this.timeLeft

      const minutes = Math.floor(timeLeft / 60)

      let seconds = timeLeft % 60

      if (seconds < 10) {
        seconds = `0${seconds}`
      }

      return `${minutes}:${seconds}`
    },
    timeLeft () {
      return this.timeLimit - this.timePassed
    }
  },
  watch: {
    timeLeft (newVal) {
      if (newVal <= 0) {
        clearInterval(this.timerInterval)
      }
    }
  },
  created () {
    const { username } = this.$route.params
    if (username) {
      this.email = username
    }
  },
  methods: {
    resend () {
      if (this.timeLeft > 0) {
        return
      }
      this.isPasswordSent = false
      this.submit()
      this.timePassed = 0
    },
    startTimer () {
      this.timerInterval = setInterval(() => (this.timePassed += 1), 1000)
    },
    async submit () {
      if (this.isPasswordSent) {
        this.$router.push({ name: 'Login' })
        return
      }
      const { $meta } = this.$data
      this.$v.$touch()
      if (!this.$v.$invalid) {
        $meta.loading = true
        const resp = await password.request.reset(this.email)
        const { error } = await resp.json()
        resp && ($meta.loading = false)

        if (error && error.includes('credentials not found')) {
          this.invalidEmailMessage = ['Invalid email address']
          return
        }

        if (!resp.ok) {
          this.$store.commit({
            type: 'customDialog/SET_STATE',
            isSuccess: false,
            message: error,
            show: true
          })
          return
        }

        this.isPasswordSent = true
        this.startTimer()
        this.$v.$reset()
      }
    }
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
