<!--
- File name: DateField.vue
-
- Program description:
- This component displays a field
- for picking dates
-->

<template>
  <v-menu
    v-model="isFieldOpened"
    :close-on-content-click="false"
    :nudge-right="40"
    transition="scale-transition"
    offset-y
    min-width="290px"
  >
    <template v-slot:activator="{ on, attrs }">
      <v-text-field
        v-model="computedModel"
        :clearable="isClearable"
        append-icon="mdi-calendar"
        :label="label"
        :outlined="isOutlined"
        :class="dateClass"
        readonly
        :dense="isDense"
        :loading="loading"
        :disabled="disabled"
        :error-messages="errorMessages"
        v-bind="attrs"
        @blur="onBlur()"
        @click:prepend="isFieldOpened = true"
        v-on="on"
      />
    </template>
    <v-date-picker
      ref="pickerRef"
      v-model="computedModel"
      :min="useMinDate ? minDate : undefined"
      :max="useMaxDate ? maxDate : undefined"
      @input="isFieldOpened = false"
    />
  </v-menu>
</template>

<script>
export default {
  name: 'DateField',
  props: {
    dateValue: {
      type: String,
      default: undefined
    },
    appendIcon: {
      type: String,
      default: 'mdi-calendar'
    },
    label: {
      type: String,
      default: undefined
    },
    errorMessages: {
      type: Array,
      default: undefined
    },
    loading: {
      type: Boolean,
      default: false
    },
    useMinDate: {
      type: Boolean,
      default: false
    },
    minDateValue: {
      type: String,
      default: undefined
    },
    useMaxDate: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    isOutlined: {
      type: Boolean,
      default: true
    },
    dateClass: {
      type: String,
      default: 'required-field'
    },
    isClearable: {
      type: Boolean,
      default: false
    },
    isDense: {
      type: Boolean,
      default: false
    }
  },
  data: () => ({
    isFieldOpened: false,
    maxDate: (new Date()).toISOString().slice(0, 10)
  }),
  computed: {
    computedModel: {
      get () {
        return this.dateValue
      },
      set (newVal) {
        this.$emit('input', newVal)
      }
    },
    minDate () {
      return this.minDateValue || (new Date()).toISOString().slice(0, 10)
    }
  },
  methods: {
    onBlur () {
      this.$emit('blur')
    }
  }
}
</script>
