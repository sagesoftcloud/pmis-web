export default {
  methods: {
    $_ganttChart_getMonths () {
      return [
        { name: 'January', number: '01', days: 31 },
        { name: 'February', number: '02', days: 28 },
        { name: 'March', number: '03', days: 31 },
        { name: 'April', number: '04', days: 30 },
        { name: 'May', number: '05', days: 31 },
        { name: 'June', number: '06', days: 30 },
        { name: 'July', number: '07', days: 31 },
        { name: 'August', number: '08', days: 31 },
        { name: 'September', number: '09', days: 30 },
        { name: 'October', number: '10', days: 31 },
        { name: 'November', number: '11', days: 30 },
        { name: 'December', number: '12', days: 31 }
      ]
    }
  }
}
