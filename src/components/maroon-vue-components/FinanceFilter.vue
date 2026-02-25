<template>
  <div class="pa-0 d-flex">
    <v-select
      :value="campus"
      class="flex-grow-1 mx-5"
      style="width: 200px;"
      clearable
      label="Campus"
      dense
      hide-details
      :items="campusItems"
      :menu-props="menuProps"
      outlined
      @input="onFilter('campus', $event)"
    />
    <v-select
      :value="status"
      class="flex-grow-1 mr-3"
      style="width: 200px;"
      clearable
      label="Status"
      dense
      hide-details
      :items="statusItems"
      :menu-props="menuProps"
      outlined
      @input="onFilter('status', $event)"
    />
  </div>
</template>

<script>
import { mapFields } from 'vuex-map-fields'
import { mapGetters } from 'vuex'

export default {
  name: 'FinanceFilter',
  data: () => ({
    campus: null,
    status: null,
    statusItems: [
      'For Budget',
      'For Accounting',
      'For Cashier',
      'Completed'
    ],
    menuProps: {
      offsetY: true
    }
  }),
  computed: {
    ...mapFields('finance', ['campusItems']),
    ...mapGetters('page', {
      shouldResetFilterFields: 'getShouldResetFilterFields'
    })
  },
  watch: {
    shouldResetFilterFields (newVal) {
      if (newVal) {
        this.campus = null
        this.status = null
        this.$store.commit({
          type: 'page/set',
          shouldResetFilterFields: false
        })
      }
    }
  },
  methods: {
    onFilter (filterName, $event) {
      this[`${filterName}`] = $event

      this.$emit('filter', {
        campus: this.campus,
        status: this.status,
        [`${filterName}`]: $event
      })
    }
  }
}
</script>
