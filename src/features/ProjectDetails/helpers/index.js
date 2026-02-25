export const parseCsv = (data, type) => {
  // Turns data into array of arrays
  let p = ''
  let row = ['']
  let ret = [row]
  let i = 0
  let r = 0
  let s = true
  let l
  for (l of data) {
    if (l === '"') {
      if (s && l === p) row[`${i}`] += l
      s = !s
    } else if (l === (type === 'csv' ? ',' : '\t') && s) l = row[++i] = ''
    else if (l === '\n' && s) {
      if (p === '\r') row[`${i}`] = row[`${i}`].slice(0, -1)
      row = ret[++r] = [l = '']
      i = 0
    } else row[`${i}`] += l
    p = l
  }

  // Turns array of arrays into object array
  const headers = ret.shift()
  ret = ret.filter(item => item.length > 1)
  const results = []
  ret.forEach(row => {
    const obj = {}
    row.forEach((item, i) => {
      obj[`${headers[`${i}`]}`] = item
    })
    results.push(obj)
  })
  return results
}
