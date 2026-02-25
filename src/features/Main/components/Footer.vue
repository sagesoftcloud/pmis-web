<!--
- File name: Footer.vue
-
- Program description:
- This component renders the footer displayed across the system.
-->
<template>
  <v-footer
    app
    color="pshs-sky-blue"
    flat
    elevation="5"
    :height="layout.height"
  >
    <span class="text-xl-h6 text-lg-subtitle-2 font-weight-regular">
      Copyright &copy; {{ this.$metaData.app.copyright }}
    </span>
  </v-footer>
</template>

<script>

export default {
  name: 'Footer',
  computed: {
    // to consider lg screen
    layout () {
      const container = {
        xl: {
          height: '60'
        },
        lg: {
          height: '40'
        }
      }
      if (!container[`${this.$vuetify.breakpoint.name}`]) {
        container[`${this.$vuetify.breakpoint.name}`] = {}
      }
      return container[`${this.$vuetify.breakpoint.name}`]
    }
  },
  methods: {}
}
</script>
