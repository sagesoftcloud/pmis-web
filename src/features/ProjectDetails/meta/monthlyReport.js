/***
 * File name: monthlyReport.js
 *
 * Program Description:
 * This file contains all the static meta data for monthly report components
 *
 */
const data = {
  defaultFields: [
    'problems',
    'remarks'
  ],
  additionalFields: [
    'numberOfExtensionDays',
    'extensionBasis',
    'suspensionTime',
    'revisedContractAmount',
    'revisedContractDuration',
    'revisedTargetCompletionDate',
    'variationOrder'
  ],
  fields: [
    {
      label: 'Reporting Month',
      name: 'reportingMonth'
    },
    {
      label: 'Cumulative Planned % Accomplishment (latest)',
      name: 'cumulativePlanned'
    },
    {
      label: 'Cumulative Actual % Accomplishment (latest)',
      name: 'cumulativeActual'
    },
    {
      label: 'Variance (Actual vs. Planned, +/-, latest )',
      name: 'variance'
    },
    {
      label: 'Revised Contract Amount (PhP), if any',
      name: 'revisedContractAmount'
    },
    {
      label: 'Revised Contract Duration (CD), if any',
      name: 'revisedContractDuration'
    },
    {
      label: 'Revised Target Completion Date, if any',
      name: 'revisedTargetCompletionDate'
    },
    {
      label: 'Variation Order (Php), if any',
      name: 'variationOrder'
    },
    {
      label: 'Granted No. of Days for Extension',
      name: 'numberOfExtensionDays'
    },
    {
      label: 'Basis for Grant of Extension',
      name: 'extensionBasis'
    },
    {
      label: 'Time of Suspension',
      name: 'suspensionTime'
    },
    {
      label: 'Potential/ Current Problems* to be incurred',
      name: 'problems'
    },
    {
      label: 'Other Remarks',
      name: 'remarks'
    }
  ]
}
export default data
