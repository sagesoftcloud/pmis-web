/**
 * downloadCsv function
 * options.headers - accepts array of arrays for the csv headers
 * eg.
 * const headers = [
        ['Audit Logs'],
        ['Author', 'Email', 'Collection', 'Date', 'User Role', 'Actions']
      ]
 *
 * options.contents
 * accepts function to arrange data in csv table
 * eg.
 * const contents = (data) => ([
        data.email,
        data.author,
        data.collection,
        data.date,
        data.userRole && data.userRole.toString(),
        data.description
      ])
 * options.fileName
 * accepts string for the csv file name
 */

import { downloadFile } from '@/utils/helpers'
import { csvFormatRows } from 'd3-dsv'
import JSPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

const sortByDate = (report, options) => {
  if (!options.sortByDate) return
  /**
   * sortByDate: {
   *  dateColumnName: 'date column name',
   *  asc: 'true or don't include if you want descending'
   * }
   */
  const { sortByDate: { dateColumnName, asc } } = options
  report.sort((a, b) => {
    const container = {
      asc: new Date(a[`${dateColumnName}`]) - new Date(b[`${dateColumnName}`]),
      dsc: new Date(b[`${dateColumnName}`]) - new Date(a[`${dateColumnName}`])
    }
    return container[`${asc ? 'asc' : 'dsc'}`]
  })
}

export const downloadCsv = (report, options) => {
  sortByDate(report, options)
  const csvString = csvFormatRows([
    ...options.headers
  ].concat(report.map(data => ([
    ...options.contents(data)
  ]))))

  const blob = new Blob([csvString], { type: 'text/comma-separated-values;charset=utf-8;' })
  downloadFile(blob, `${options.fileName}.csv`)
}

export const downloadPdfTable = (options, columns, report, fileName = 'report', title, columnStyles = {}, fontSize = 12) => {
  sortByDate(report, options)
  const doc = new JSPDF(options.jspdfOptions)
  doc.text(`${title.label}`, title.x, title.y)
  doc.setFontSize(fontSize)
  autoTable(doc, {
    margin: { top: 70, bottom: 70 },
    columns,
    body: report,
    columnStyles
  })
  doc.save(`${fileName}.pdf`)
}
