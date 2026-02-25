<!--
- File name: Dashboard.vue
-
- Program description:
- Should display the dashboard of the system.
-->
<template>
  <v-app id="inspire">
    <AppBar
      :show-drawer="showDrawer"
      @click:drawer="$data.$drawer = !$data.$drawer"
    />
    <Drawer
      v-if="true && $route.path.includes('/admin')"
      :show="$data.$drawer"
      :title="drawerTitle"
      :subtitle="drawerSubtitle"
    >
      <slot name="drawer" />
    </Drawer>
    <v-main>
      <span
        class="bg"
        :class="getMainDisplayClass"
      />
      <slot name="content" />
    </v-main>
    <Footer />
  </v-app>
</template>

<script>
import AppBar from './AppBar.vue'
import Footer from './Footer.vue'
import Drawer from './Drawer.vue'
import { metaMixin } from '@/meta'

export default {
  name: 'App',
  components: {
    AppBar,
    Footer,
    Drawer
  },
  mixins: [metaMixin],
  props: {
    showDrawer: {
      type: Boolean,
      default: false
    },
    drawerTitle: {
      type: String,
      default: undefined
    },
    drawerSubtitle: {
      type: String,
      default: undefined
    }
  },
  data: () => ({
    $drawer: false
  }),
  computed: {
    getMainDisplayClass () {
      const useWhiteBackground = ['Error']
      const routeName = this.$route.name || ''

      if (useWhiteBackground.includes(routeName)) {
        return 'white--background'
      }

      return ''
    }
  }
}
</script>
<style scoped>
  .bg {
    width: 100%;
    height: 100%;
    position: fixed;
    bottom: 0;
    right: 0;
    background-color:  #e5e5e5;
  }

  .white--background {
    background-color: white;
  }
</style>
