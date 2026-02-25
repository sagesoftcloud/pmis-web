<!--
- File name: Drawer.vue
-
- Program description:
- This component displays the navigation drawer used in the system.
- It is being rendered in the Dashboard.vue component.
-->
<template>
  <v-navigation-drawer
    :value="showDrawer"
    clipped
    app
    :width="layout.width"
    color="pshs-dark-blue"
    :style="navStyle"
  >
    <div />
    <v-list>
      <slot />
    </v-list>
  </v-navigation-drawer>
</template>

<script>

export default {
  name: 'Drawer',
  props: {
    title: {
      type: String,
      default: undefined
    },
    subtitle: {
      type: String,
      default: undefined
    },
    show: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    showDrawer () {
      return this.show
    },
    navStyle () {
      const container = {
        xl: 'calc(100% - 180px)',
        lg: 'calc(100% - 115px)'
      }

      if (!container[`${this.$vuetify.breakpoint.name}`]) {
        container[`${this.$vuetify.breakpoint.name}`] = '100%'
      }
      return {
        maxHeight: `${container[`${this.$vuetify.breakpoint.name}`]} !important`,
        zIndex: 3
      }
    },
    profileView () {
      const view = { name: 'ProfileView' }
      return view
    },
    // to consider lg screen
    layout () {
      const container = {
        xl: {
          width: 350
        },
        lg: {
          width: 290
        }
      }
      if (!container[`${this.$vuetify.breakpoint.name}`]) {
        container[`${this.$vuetify.breakpoint.name}`] = {}
      }
      return container[`${this.$vuetify.breakpoint.name}`]
    }
  }
}
</script>
