<!--
- File name: DateTimeModal.vue
-
- Program description:
- This component contains time picker modal
- needed to change the value of any field that requires
- time or date as value
-->

<template>
  <v-dialog
    ref="dateTimeModal"
    v-model="dialog"
    persistent
    width="290px"
  >
    <template v-slot:activator="{ on, attrs }">
      <v-text-field
        v-model="timeFormatted"
        :label="label"
        class="required-field"
        :append-icon="(type==='time') ? 'mdi-clock-time-four-outline' : 'mdi-calendar-blank'"
        readonly
        v-bind="attrs"
        :dense="dense"
        :disabled="disabled"
        :outlined="outlined"
        :error-messages="errorMessages"
        @click="setTime"
        v-on="on"
        @input="validation"
      />
    </template>
    <v-time-picker
      v-if="dialog && type==='time'"
      v-model="time"
      full-width
      :min="min"
      :max="max"
    >
      <v-spacer />
      <v-btn
        text
        color="primary"
        @click="dialog = false"
      >
        Cancel
      </v-btn>
      <v-btn
        text
        color="primary"
        @click="saveValue(time)"
      >
        OK
      </v-btn>
    </v-time-picker>

    <v-date-picker
      v-else-if="dialog && type==='date'"
      v-model="time"
      full-width
      :min="min"
      :max="max"
    >
      <v-spacer />
      <v-btn
        text
        color="primary"
        @click="dialog = false"
      >
        Cancel
      </v-btn>
      <v-btn
        text
        color="primary"
        @click="saveValue(time)"
      >
        OK
      </v-btn>
    </v-date-picker>
  </v-dialog>
</template>

<script>
import moment from 'moment-timezone'
export default {
  props: {
    dateTimeFormat: { type: String, default: 'YYYY/MM/DD' },
    destination: { type: String, default: undefined },
    type: { type: String, default: 'time' },
    value: { type: String, default: undefined },
    label: { type: String, default: undefined },
    min: { type: String, default: undefined },
    max: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    outlined: { type: Boolean, default: false },
    dense: { type: Boolean, default: false },
    validation: { type: Function, default: null },
    errorMessages: { type: Array, default: null }
  },
  data: () => ({
    dialog: false,
    time: null
  }),
  computed: {
    timeFormatted () {
      if (this.type === 'time') {
        return moment(new Date(this.value)).tz('Asia/Manila').format('HH:mm')
      }
      return moment(this.value).tz('Asia/Manila').format(this.dateTimeFormat)
    }
  },
  methods: {
    setTime () {
      this.time = this.type === 'time' ? this.timeFormatted
        : moment(this.value).tz('Asia/Manila').format('YYYY-MM-DD')
    },
    saveValue (val) {
      this.$emit('save', this.destination, val)
      this.dialog = false
    }
  }
}
</script>

<style>

</style>
