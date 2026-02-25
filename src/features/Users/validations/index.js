import { required, email, numeric } from 'vuelidate/lib/validators'
import { mobileNumber } from '@/utils/validations/custom'

const fieldValidations = {
  firstName: {
    required
  },
  middleName: {

  },
  lastName: {
    required
  },
  employeeId: {
    required,
    numeric
  },
  position: {
    required
  },
  email: {
    required,
    email
  },
  role: {
    required
  },
  employeeType: {
    required
  },
  immediateSupervisor: {
    required
  },
  department: {
    required
  },
  dateOfEmployment: {
    required
  },
  dateOfBirth: {
    required
  },
  mobileNumber: {
    required,
    mobileNumber
  }
}

export default fieldValidations
