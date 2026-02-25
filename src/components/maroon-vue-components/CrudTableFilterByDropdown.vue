<template>
  <div class="pa-0 d-flex">
    <v-select
      :value="year"
      class="flex-grow-1 mx-5"
      clearable
      label="Select Year"
      dense
      hide-details
      :items="yearItems"
      :menu-props="menuProps"
      outlined
      @input="onFilter('year', $event)"
    />
    <v-select
      :value="quarter"
      class="flex-grow-1 mr-5"
      clearable
      label="Select Quarter"
      dense
      hide-details
      :disabled="!year"
      :items="quarterItems"
      :menu-props="menuProps"
      outlined
      @input="onFilter('quarter', $event)"
    />
    <v-autocomplete
      :value="projectType"
      class="flex-grow-1"
      clearable
      label="Select Project Type"
      dense
      hide-details
      item-text="name"
      item-value="name"
      :items="projectTypeItems"
      :menu-props="menuProps"
      outlined
      @input="onFilter('projectType', $event)"
    />
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { mapFields } from 'vuex-map-fields'

export default {
  name: 'CrudTableFilterByDropdown',
  props: {
    yearItems: {
      type: Array,
      default: () => []
    }
  },
  data: () => ({
    year: null,
    quarter: null,
    projectType: null,
    quarterItems: [
      { value: '1', text: 'Quarter One' },
      { value: '2', text: 'Quarter Two' },
      { value: '3', text: 'Quarter Three' },
      { value: '4', text: 'Quarter Four' }
    ],
    menuProps: {
      offsetY: true
    }
  }),
  computed: {
    ...mapGetters('page', {
      shouldResetFilterFields: 'getShouldResetFilterFields'
    }),
    ...mapFields('project', {
      projectTypeItems: 'projectTypeItems'
    })
  },
  watch: {
    shouldResetFilterFields (newVal) {
      if (newVal) {
        this.year = null
        this.quarter = null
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

      if (filterName === 'year' && !$event) {
        this.quarter = null
      }

      this.$emit('filter', {
        year: this.year,
        quarter: this.quarter,
        [`${filterName}`]: $event
      })
    }
  }
}
</script>
