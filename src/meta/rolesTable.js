/***
 * File name: rolesTable.js
 *
 * Program Description:
 * List of user roles/privileges within the system
 *
 * Used for hiding action buttons and contents to unauthorized users
 *
 */
import roleCollection from '../features/Roles/lookups/rolesTable'
const { entries: [entry] } = roleCollection
const { children: roleSections } = entry
const allRoles = roleSections.reduce((acc, val) => {
  acc.push(...val.children)
  return acc
}, [])
export default {
  entries: allRoles
}
