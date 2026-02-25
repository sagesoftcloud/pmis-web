/***
 * File name: index.js
 *
 * Program description:
 * State management for the Master Data
 *
 * Code details in specific:
 * Initial state of the desired data to store is passed to initState
*/
import initState from '../../../store/utils'

const masterState = initState({
  didPressEditButton: false,
  didPressViewButton: false,
  showUserModal: false,
  showDeactivationModal: false,
  _id: '',
  fullName: '',
  firstName: '',
  middleName: '',
  lastName: '',
  suffix: '',
  email: '',
  createdBy: '',
  updatedBy: '',
  dateCreated: '',
  dateUpdated: '',
  _status: 'active',
  role: '',
  userRole: ['admin'],
  userType: 'Internal',
  profilePicture: '',
  profilePictureUrl: '',
  department: '',
  position: '',
  zoom: 100,
  immediateSupervisor: '',
  label: '',
  employeeType: '',
  employeeId: '',
  dateOfEmployment: '',
  dateOfBirth: '',
  mobileNumber: '(+63)',
  deactivationReason: '',
  shouldReloadTable: false
})

export default masterState
