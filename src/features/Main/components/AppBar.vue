<!--
- File name: AppBar.vue
-
- Program description:
- This component renders the App Bar and the menu buttons of the whole system.
-
-->
<template>
  <v-app-bar
    app
    color="pshs-sky-blue"
    clipped-left
    fixed
    :height="layout.height"
    elevation="10"
  >
    <v-container class="d-flex mx-0">
      <v-app-bar-nav-icon
        v-if="showDrawer"
        class="mr-3 align-self-center"
        @click.stop="$emit('click:drawer')"
      />
      <v-avatar
        class="my-auto"
        tile
        :size="layout.avatarSize"
      >
        <v-img
          :src="`${$metaData.app.logo}`"
          contain
          height="80"
          width="80"
        />
      </v-avatar>
      <div
        class="header__left"
        :class="layout.headerMargin"
      >
        <v-toolbar-title
          class="text-xl-h6 text-lg-subtitle-2 font-weight-bold"
        >
          {{ $metaData.app.title.toUpperCase() }}
        </v-toolbar-title>
        <v-toolbar-title
          class="text-xl-subtitle-1 text-lg-caption font-weight-bold"
        >
          {{ $metaData.app.subtitle }}
        </v-toolbar-title>
      </div>
    </v-container>
    <v-container
      v-if="$route.path.includes('/admin')"
      class="flex-grow-1"
    >
      <HeaderAvatar />
    </v-container>
    <slot name="menu" />
  </v-app-bar>
</template>

<script>
import HeaderAvatar from './HeaderAvatar.vue'

export default {
  name: 'AppBar',
  components: {
    HeaderAvatar
  },
  props: {
    showDrawer: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    // to consider lg screen
    layout () {
      const container = {
        xl: {
          height: '120',
          avatarSize: '100',
          headerMargin: ''
        },
        lg: {
          height: '75',
          avatarSize: '50',
          headerMargin: 'ml-2'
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
  .header {
    display: flex;
    justify-content: flex;
    align-items: center;
    flex-wrap: wrap;
  }

  .app-bar {
    display: flex;
    justify-content:center;
    align-items: stretch;
  }

  .header__left {
    margin: auto 0;
  }

</style>
