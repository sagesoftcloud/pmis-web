<!--
- File name: Guest.vue
-
- Program description:
- Dashboard for guest users.
- Uses Dashboard component
-->
<template>
  <Dashboard :show-drawer="false">
    <template v-slot:content>
      <router-view @alert="bubbleAlert($event)" />
    </template>
  </Dashboard>
</template>

<script>
import Dashboard from '../../Main/components/Dashboard.vue'

export default {
  name: 'Guest',
  components: {
    Dashboard
  }
}
</script>
