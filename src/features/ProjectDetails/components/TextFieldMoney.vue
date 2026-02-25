<template>
  <div>
    <v-text-field
      :label="label"
      :value="number"
      :placeholder="placeholder"
      :readonly="readonly"
      :disabled="disabled"
      :outlined="outlined"
      :dense="dense"
      :hide-details="hideDetails"
      :error="error"
      :error-messages="errorMessages"
      :rules="rules"
      :clearable="clearable"
      :background-color="backgroundColor"
      :prefix="options.prefix"
      :suffix="options.suffix"
      v-bind="properties"
      @keyup="machineFormat"
      @keypress="keyPress"
      @blur="blur"
      @focus="focus"
    />
  </div>
</template>

<script>
export default {
  model: { prop: 'value', event: 'update' },
  props: {
    value: {
      type: [String, Number],
      default: '0'
    },
    label: {
      type: String,
      default: ''
    },
    placeholder: {
      type: String,
      default: undefined
    },
    readonly: {
      type: Boolean,
      default: false
    },
    dense: {
      type: Boolean,
      default: false
    },
    error: {
      type: Boolean,
      default: false
    },
    hideDetails: {
      type: [Boolean, String],
      default: false
    },
    errorMessages: {
      type: [Array, String],
      default: () => []
    },
    rules: {
      type: [Array, String],
      default: () => []
    },
    disabled: {
      type: Boolean,
      default: false
    },
    outlined: {
      type: Boolean,
      default: false
    },
    clearable: {
      type: Boolean,
      default: false
    },
    backgroundColor: {
      type: String,
      default: 'transparent'
    },
    valueWhenIsEmpty: {
      type: String,
      default: ''
    },
    valueOptions: {
      type: Object,
      default: function () {
        return {
          min: 0,
          minEvent: 'SetValueMin'
        }
      }
    },
    options: {
      type: Object,
      default: function () {
        return {
          locale: 'pt-BR',
          prefix: '',
          suffix: '',
          length: 11,
          precision: 2
        }
      }
    },
    properties: {
      type: Object,
      default: function () {
        return {}
      }
    }
  },
  data () {
    return {
      number: ''
    }
  },
  watch: {
    value: {
      handler (value) {
        this.number = this.humanFormat(value)
      },
      immediate: true
    },
    valueWhenIsEmpty: {
      handler (value) {
        if (!this.value) {
          if (value) {
            this.number = this.humanFormat(value)
          }
        }
      },
      immediate: true
    }
  },
  methods: {
    humanFormat: function (number) {
      if (isNaN(number)) {
        number = ''
      } else {
        number = Number(number).toLocaleString(this.options.locale, {
          maximumFractionDigits: this.options.precision,
          minimumFractionDigits: this.options.precision
        })
      }
      return number
    },
    async machineFormat ($event) {
      let number = $event.target.value
      let caretPos = $event.target.selectionStart
      const originalLen = number.length
      if (number) {
        number = this.cleanNumber(number)
        number = number.padStart(parseInt(this.options.precision) + 1, '0')
        number =
          number.substring(
            0,
            number.length - parseInt(this.options.precision)
          ) +
          '.' +
          number.substring(
            number.length - parseInt(this.options.precision),
            number.length
          )
        if (isNaN(number)) {
          number = this.valueWhenIsEmpty
        }
      } else {
        number = this.valueWhenIsEmpty
      }
      if (this.options.precision === 0) {
        number = this.cleanNumber(number)
      }
      this.$emit('update', number)
      this.$emit('input', number)
      number = number !== null && number !== ''
        ? this.humanFormat(number.toString())
        : this.valueWhenIsEmpty
      this.number = number
      $event.target.value = number

      caretPos = number.length - originalLen + caretPos
      $event.target.setSelectionRange(caretPos, caretPos)
    },
    keyPress ($event) {
      const keyCode = $event.keyCode ? $event.keyCode : $event.which
      if (keyCode < 48 || keyCode > 57) {
        $event.preventDefault()
      }
      if (this.targetLength()) {
        $event.preventDefault()
      }
    },
    cleanNumber: function (value) {
      let result = ''
      if (value) {
        let flag = false
        const arrayValue = value.toString().split('')
        for (var i = 0; i < arrayValue.length; i++) {
          if (this.isInteger(arrayValue[`${i}`])) {
            if (!flag) {
              if (arrayValue[`${i}`] !== '0') {
                result = result + arrayValue[`${i}`]
                flag = true
              }
            } else {
              result = result + arrayValue[`${i}`]
            }
          }
        }
      }
      return result
    },
    isInteger (value) {
      let result = false
      if (Number.isInteger(parseInt(value))) {
        result = true
      }
      return result
    },
    targetLength () {
      if (
        Number(this.cleanNumber(this.value).length) >=
        Number(this.options.length)
      ) {
        return true
      } else {
        return false
      }
    },
    blur () {
      if (
        (this.value && this.value.length === 0) ||
        parseFloat(this.value) <= this.valueOptions.min
      ) {
        this.$emit(
          this.valueOptions.minEvent || 'SetValueMin',
          this.valueOptions.min
        )
      }
      if (
        this.valueOptions.max &&
        parseFloat(this.value) >= this.valueOptions.max
      ) {
        this.$emit(
          this.valueOptions.maxEvent || 'SetValueMax',
          this.valueOptions.max
        )
      }
      this.$emit('blur')
    },
    focus ($event) {
      const valLen = $event.target.value.length
      $event.target.setSelectionRange(valLen, valLen)
    }
  }
}
</script>
