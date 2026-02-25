<!--
- File name: DateModal.vue
-
- Program description:
- This component contains time picker modal
- needed to change the value of any field that requires
- date as value
-->

<template>
  <v-menu
    ref="menu"
    v-model="value"
    :close-on-content-click="false"
    :return-value.sync="date"
    transition="scale-transition"
    offset-y
    min-width="auto"
  >
    <template v-slot:activator="{ on, attrs }">
      <v-text-field
        v-model="date"
        :label="label"
        prepend-icon="mdi-calendar"
        readonly
        :disabled="disabled"
        :outlined="outlined"
        v-bind="attrs"
        v-on="on"
      />
    </template>
    <v-date-picker
      v-model="date"
      no-title
      scrollable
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
        @click="$refs.menu.save(date)"
      >
        OK
      </v-btn>
    </v-date-picker>
  </v-menu>
</template>

<script>
export default {
  props: {
    value: { type: String, default: undefined },
    label: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    outlined: { type: Boolean, default: false },
    validation: { type: Function, default: null },
    errorMessages: { type: Array, default: null }
  },
  data: () => ({
    dialog: false,
    date: (new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10)
  }),
  methods: {
    // setTime () {
    //   this.time = this.value
    // },
    // saveValue (val) {
    //   this.$emit('save', val)
    //   this.dialog = false
    // }
  }
}
</script>

<style>

</style>
