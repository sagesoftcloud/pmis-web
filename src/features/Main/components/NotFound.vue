<template>
  <v-container
    class="fill-height"
    fluid
  >
    <v-row
      align="center"
      justify="center"
      style="height: 60vh"
      dense
      class=""
    >
      <v-col
        cols="4"
        class="overflow"
      >
        <v-card
          flat
        >
          <p
            :class="errorTitle"
          >
            Error 404
          </p>
          <p class="text-xl-h5 text-lg-h6 font-weight-regular">
            Page not found.
          </p>
          <v-btn
            color="primary"
            @click="goBack"
          >
            Go Back
          </v-btn>
        </v-card>
      </v-col>
      <v-col
        cols="4"
      >
        <v-card
          flat
          overflow-x-visible
        >
          <v-img
            :src="require('@/assets/not_found.svg')"
            max-height="350"
            contain
          />
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  name: 'NotFound',
  computed: {
    errorTitle () {
      const xl = 'text-xl-h1'
      const lg = 'text-lg-h2'
      return `${xl} ${lg} mb-0 text-no-wrap font-weight-black`
    }
  },
  methods: {
    goBack () {
      const { userRole } = this.$s
      if (userRole.includes('guest')) {
        this.$router.push({ name: 'Login' })
        return
      }
      this.$router.go(-1)
    }
  }
}
</script>
