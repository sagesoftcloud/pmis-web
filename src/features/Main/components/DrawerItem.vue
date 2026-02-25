<!--
- File name: DrawerItem.vue
-
- Program description:
- This component renders the drawer items set in the navigation bar of the
- system.
- It allows the navigation drawer to set the icon and label of the page and
  navigate to a different page/form upon clicking the item.
-->
<template>
  <router-link
    class="nav-link"
    :to="href"
  >
    <v-list-item
      link
      :active-class="activeClass"
      :value="href"
    >
      <v-list-item-action v-if="icon">
        <v-icon
          color="white"
          :size="layout.iconSize"
        >
          {{ icon }}
        </v-icon>
      </v-list-item-action>
      <v-list-item-content>
        <v-list-item-title
          class="white--text text-xl-h6"
          :class="`text-wrap ${indent} ${labelClass || layout.fontWeight}`"
        >
          {{ label }}
        </v-list-item-title>
      </v-list-item-content>
    </v-list-item>
  </router-link>
</template>

<script>
export default {
  name: 'DrawerItem',
  props: {
    icon: { type: String, default: undefined },
    label: { type: String, default: undefined },
    href: { type: Object, default: undefined },
    indent: { type: String, default: undefined },
    grouped: { type: Boolean, default: false },
    activeClass: { type: String, default: 'style' },
    labelClass: { type: String, default: undefined }
  },
  computed: {
    // to consider lg screen
    layout () {
      const lightText = this.grouped && 'font-weight-light'
      const container = {
        xl: {
          iconSize: '35',
          fontWeight: lightText || 'font-weight-regular'
        },
        lg: {
          iconSize: '30',
          fontWeight: lightText || 'font-weight-medium'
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

<style scoped>
  .style {
    background-color: rgb(255, 255, 255, 0.3);
    color: black;
  }

  .drawer--active {
    /* background-color: transparent; */
    background-color: rgba(255, 255, 255, 0.1);
    font-weight: 300 !important;
  }
</style>
