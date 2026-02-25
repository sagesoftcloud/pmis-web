export default {
  methods: {
    $_formatNumericTableItem (item, additionalString = '') {
      if (!item) return ''
      const formattedNumber = this.formatNumberWithCommas(item, true)
      return !additionalString
        ? formattedNumber
        : `${formattedNumber}${additionalString}`
    },
    $_sumOfFields (key) {
      // compute total of given key
      const { billingInformation } = this.billingInformation
      const total = billingInformation.reduce((acc, curr) => acc + (curr[`${key}`] || 0), 0)

      return this.$_formatNumericTableItem(total, key === 'cumulativeAccomplishment' && '%') || '0.00'
    }
  }
}
