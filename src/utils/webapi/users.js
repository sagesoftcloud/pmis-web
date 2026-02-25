/***
 * File name: master.js
 *
 * Program description:
 * This file uses the baseUrl method and the specified functions inside the
 * rest file in order to send requests from the web application to the server.
 *
 * This file is focused on the requests related to the user features
*/
import { baseUrl } from '@/settings'
import { get, patch, post } from '@/utils/rest'

const users = {
  allUsers: (query) => get(`${baseUrl}/admin/users/${query}`),
  userList: (query, userRole) => get(`${baseUrl}/admin/users/${userRole}${query}`),
  removeUser: (_id, userRole, action, info) => patch(`${baseUrl}/admin/user/${userRole}/${_id}/${action}`, info),
  getUser: (userRole, _id) => get(`${baseUrl}/admin/user/${userRole}/${_id}`),
  deactivateUser: (userRole, _id, reason) => patch(`${baseUrl}/admin/user/${userRole}/${_id}/deactivate`, reason),
  activateUser: (userRole, _id) => patch(`${baseUrl}/admin/user/${userRole}/${_id}/activate`),
  createUser: (info) => post(`${baseUrl}/admin/users/`, { info }),
  createApplication: (info) => post(`${baseUrl}/createApplication`, { info }),
  patchUser: (userRole, _id, info) => patch(`${baseUrl}/admin/user/${userRole}/${_id}`, { info }),
  resetPassword: (username) => post(`${baseUrl}/user/password/requestreset`, { username }),
  profile: () => get(`${baseUrl}/user/myprofile`),
  updateProfile: (newInfo) => patch(`${baseUrl}/user/myprofile`, { info: newInfo }),
  softdeleteuser: (userRole, _id) => patch(`${baseUrl}/admin/user/${userRole}/${_id}/delete`),
  multiplesoftdeleteuser: (ids) => post(`${baseUrl}/admin/user/multiple/delete`, ids),
  roles: {
    get: (query) => get(`${baseUrl}/config/roleaccess${query}`),
    view: (userRole) => get(`${baseUrl}/config/roleaccess/${userRole}`),
    create: (info) => post(`${baseUrl}/config/roleaccess`, info),
    update: (roleName, info) => patch(`${baseUrl}/config/roleaccess/${roleName}`, info),
    delete: (roleName) => post(`${baseUrl}/config/roleaccess/${roleName}/archived`),
    activate: (roleName) => post(`${baseUrl}/config/roleaccess/${roleName}/active`),
    viewSummary: (module) => get(`${baseUrl}/config/roleaccess/summary${module ? `?module=${module}` : ''}`),
    notifyNewRole: (info) => post(`${baseUrl}/adminNotify/newRole`, info),
    multipleLogin: (info) => post(`${baseUrl}/adminNotify/multipleLogin`, info)
  },
  verifyEmail: (query) => get(`${baseUrl}/user/account/verify/email${query}`),
  generateBackupCodes: (username) => post(`${baseUrl}/user/password/generatebackupcodes`, { username }),
  overdueNotification: () => get(`${baseUrl}/overdueNotification`),
  overdueReminderUpdate: (info) => patch(`${baseUrl}/overdueNotification`, info)
}

export default users
