<!--
- File name: ErrorPage.vue
-
- Program description:
- Used to display the error pages for the following:<template>
- * maintenance - /error/maintenance
- * not found - /error/404
- * linkexpired - /error/linkexpired
-->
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
            {{ message.title }}
          </p>
          <p class="text-xl-h5 text-lg-h6 font-weight-regular">
            {{ message.subtitle }}
          </p>
          <router-link
            v-if="errorType === 'linkexpired'"
            class="nav-link justify-center"
            :to="{name: 'Login'}"
          >
            <v-btn color="primary">
              Back to Login
            </v-btn>
          </router-link>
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
            :src="message.image"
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
  props: {},
  data: () => ({
  }),
  computed: {
    message () {
      const container = {
        maintenance: {
          title: 'System is under maintenance.',
          subtitle: 'We are preparing to serve you better.',
          image: require('@/assets/maintenance.svg')
        },
        404: {
          title: 'Error 404',
          subtitle: 'Page not found.',
          image: require('@/assets/not_found.svg')
        },
        linkexpired: {
          title: 'Link is not valid anymore.',
          subtitle: 'Oops! This invite URL is not valid anymore.',
          image: require('@/assets/warning.svg')
        }
      }
      return container[`${this.$route.params.errortype}`]
    },
    errorType () {
      return this.$route.params.errortype
    },
    errorTitle () {
      const xl = `text-xl-${this.errorType === '404' ? 'h1' : 'h4'}`
      const lg = `text-lg-${this.errorType === '404' ? 'h2' : 'h5'}`
      return `${xl} ${lg} mb-0 text-no-wrap font-weight-black`
    }
  }
}
</script>

<style scoped>
  .overflow {
    z-index: 1;
  }
</style>
