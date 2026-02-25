import { required, maxLength } from 'vuelidate/lib/validators'

const fieldValidations = {
  username: {
    required
  },
  password: {
    maxLength: maxLength(100),
    required
  }
}

export default fieldValidations
