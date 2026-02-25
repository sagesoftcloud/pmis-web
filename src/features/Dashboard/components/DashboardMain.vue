<!--
- File name: DashboardMain.vue
-
- Program description:
- This component displays a page that contains
- the status overview and the tables of
- assigned and overdue projects
-
- Includes:
- StatusOverview
- AssignedProjects
- OverdueProjects
- OverdueNotification
-->

<template>
  <v-container>
    <v-card
      class="pa-5"
      color="transparent"
      elevation="0"
    >
      <v-card-title class="text-h4 font-weight-bold pl-0">
        Dashboard
      </v-card-title>
    </v-card>
    <v-container>
      <v-row>
        <v-col
          class="pa-0"
          cols="12"
        >
          <StatusOverview />
        </v-col>
      </v-row>
      <v-row>
        <v-col
          class="pa-0"
          cols="6"
        >
          <AssignedProjects />
        </v-col>
        <v-col
          class="pa-0"
          cols="6"
        >
          <OverdueProjects />
        </v-col>
      </v-row>
    </v-container>
    <OverdueNotification />
  </v-container>
</template>

<script>
import dashboardStore from '../store'

import StatusOverview from './StatusOverview.vue'
import AssignedProjects from './AssignedProjects.vue'
import OverdueProjects from './OverdueProjects.vue'
import OverdueNotification from '../../OverdueNotification/components/OverdueNotification.vue'

export default {
  name: 'DashboardMain',
  components: {
    StatusOverview,
    AssignedProjects,
    OverdueNotification,
    OverdueProjects
  },
  beforeCreate () {
    if (!this.$store.hasModule('dashboard')) {
      this.$store.registerModule('dashboard', dashboardStore)
    }
  },
  async created () {
    await this.$store.dispatch({
      type: 'dashboard/getList',
      model: 'dashboard'
    })
    await this.$store.dispatch({
      type: 'dashboard/getList',
      model: 'dashboard/overdue'
    })
  },
  destroyed () {
    this.$store.commit({
      type: 'dashboard/reset'
    })

    this.$store.unregisterModule('dashboard')
  }
}
</script>
