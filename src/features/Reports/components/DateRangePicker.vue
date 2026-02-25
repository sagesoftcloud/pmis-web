<!--
- File name: DateRangePicker.vue
- Program description:
- this component displays a field
- for picking a range of dates
- in the Reports module
-->

<template>
  <v-menu
    ref="menu"
    v-model="menu"
    :close-on-content-click="false"
    :return-value.sync="dates"
    transition="scale-transition"
    offset-y
    min-width="auto"
  >
    <template v-slot:activator="{ on, attrs }">
      <v-text-field
        v-model="dateRangeText"
        class="required-field"
        label="Date Range"
        prepend-icon="mdi-calendar"
        :placeholder="placeholder"
        readonly
        clearable
        v-bind="attrs"
        :error-messages="errorMessages"
        :disabled="disabled"
        @blur="onBlur()"
        v-on="on"
        @click:clear="dates = []"
      />
    </template>
    <v-date-picker
      v-model="dates"
      range
      no-title
      scrollable
      :width="pickerWidth"
      :max="(new Date()).toISOString().slice(0, 10)"
    >
      <v-spacer />
      <v-btn
        text
        color="primary"
        @click="menu = false"
      >
        Cancel
      </v-btn>
      <v-btn
        text
        color="primary"
        @click="dates.length === 2 && $refs.menu.save(dates)"
      >
        OK
      </v-btn>
    </v-date-picker>
  </v-menu>
</template>

<script>

import moment from 'moment'
moment.defaultFormat = 'YYYY-MM-DD'

export default {
  name: 'DateRangePicker',
  props: {
    value: {
      type: Array,
      default: null
    },
    errorMessages: {
      type: Array,
      default: undefined
    },
    placeholder: {
      type: String,
      default: ''
    },
    pickerWidth: {
      type: String,
      default: '290'
    },
    rangeLimit: {
      type: Number,
      default: 7
    },
    hasRangeLimit: {
      type: Boolean,
      default: true
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data: () => ({
    menu: false
  }),
  computed: {
    dates: {
      get () {
        return this.value
      },
      set (newVal) {
        this.$emit('input', newVal)
      }
    },
    dateRangeText: {
      get () {
        return this.dates.join(' to ')
      },
      set (val) {
        return val
      }
    }
  },
  watch: {
    menu (newValue) {
      this.$emit('menu', newValue)
    },
    dates () {
      if (!this.hasRangeLimit) return
      const dateRange = [...this.dates]
      if (dateRange.length !== 2) return
      const computeDays = (operation) => moment(dateRange[0])[`${operation}`]((this.rangeLimit - 1), 'days').format()
      if (moment(dateRange[1]).diff(moment(dateRange[0]), 'days') < 0) {
        const to = moment(dateRange[0])
        const from = moment(dateRange[1])
        const days = to.diff(from, 'days')
        if (days < this.rangeLimit) {
          this.dates = dateRange.sort()
          return
        }
        const newDay = computeDays('subtract')
        this.dates = [newDay, dateRange[0]]
      } else {
        const to = moment(dateRange[1])
        const from = moment(dateRange[0])
        const days = to.diff(from, 'days')
        if (days >= this.rangeLimit) {
          const newDay = computeDays('add')
          this.dates = [dateRange[0], newDay]
        }
      }
    }
  },
  methods: {
    onBlur () {
      this.$emit('blur')
    }
  }
}
</script>
