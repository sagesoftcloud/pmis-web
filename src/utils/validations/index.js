/***
 * File name: index.js
 *
 * Program description:
 * This file uses the vuelidate module with added features
 * It sets all validations for each object per field, and returns error
 * messages when a condition has not been met.
 *
*/
import { validationMixin } from 'vuelidate'
import { requiredIf, required, minLength, email, numeric, alphaNum, maxLength, sameAs, minValue } from 'vuelidate/lib/validators'
import { oneOf, isNameLike, minDate, maxDate, charactersOnly, mobileNumber } from './custom'
import validationErrors from './errors'

const getDate = (days, months, years) => {
  var date = new Date()
  date.setDate(date.getDate() + days)
  date.setMonth(date.getMonth() + months)
  date.setFullYear(date.getFullYear() + years)
  return date
}

const custom = {
  email: {
    email,
    required,
    maxLength: maxLength(50)
  },
  users: {
    firstName: {
      required,
      maxLength: maxLength(100),
      isNameLike
    },
    middleName: {
      maxLength: maxLength(30)
    },
    lastName: {
      required,
      maxLength: maxLength(50),
      isNameLike
    },
    email: {
      email,
      required,
      maxLength: maxLength(50)
    },
    role: {
      required
    },
    employeeType: {
      required
    },
    dateOfEmployment: {
      required
    },
    position: {
      required
    },
    employeeId: {
      required
    },
    department: {
      required
    },
    immediateSupervisor: {
      required
    },
    dateOfBirth: {
      required
    },
    mobileNumber: {
      required,
      mobileNumber
    },
    password: {
      required
    },
    confirmPassword: {
      required,
      sameAs: sameAs('password')
    },
    cellphoneNumber: {
      numeric,
      minLength: minLength(11)
    },
    sex: {
      required
    }
  },
  proctor: {
    organization: {
      required: requiredIf(({ isExternalProctor }) => isExternalProctor)
    },
    region: {
      required: requiredIf(({ isExternalProctor }) => isExternalProctor)
    },
    province: {
      required: requiredIf(({ isExternalProctor }) => isExternalProctor)
    },
    town: {
      required: requiredIf(({ isExternalProctor }) => isExternalProctor)
    }
  },
  modifyScore: {
    answers: {
      $each: {
        score: {
          points: {
            required,
            minValue: minValue(0),
            numeric
          }
        }
      }
    }
  },
  deactivateAccountReason: {
    required: requiredIf(({ active }) => active)
  },
  reason: {
    required
  },
  emails: {
    $each: {
      email,
      maxLength: maxLength(50)
    }
  },
  contactNumber: {
    numeric,
    minLength: minLength(11)
  },
  location: {
    code: {
      numeric,
      minLength: minLength(9),
      maxLength: maxLength(9)
    },
    name: {
      required
    },
    type: {
      required
    },
    jurisdiction: {},
    order: {
      numeric
    }
  },
  certification: {
    certificationName: {
      required
    },
    certificationDescription: {
      required
    },
    badges: {
      required
    },
    certificationImage: {
      required
      // maxSize: maxSize(10)
    }
  },
  badge: {
    name: {
      required
    },
    badgeType: {
      required
    },
    description: {},
    badgeImage: {
      required
      // maxSize: maxSize(3)
    }
  },
  examPassword: {
    required
  },
  oldPassword: {
    minLength: minLength(8),
    maxLength: maxLength(100),
    required
  },
  password: {
    minLength: minLength(8),
    maxLength: maxLength(100),
    required
  },
  confirmPassword: {
    minLength: minLength(8),
    maxLength: maxLength(100),
    required,
    sameAs: sameAs('password')
  },
  dateOfBirth: {
    required,
    minDate: minDate(getDate(0, 0, -20).toISOString().substr(0, 10)),
    maxDate: maxDate(getDate(0, 0, -7).toISOString().substr(0, 10))
  },
  telephone: {
    numeric,
    required,
    minLength: minLength(7),
    maxLength: maxLength(11)
  },
  mobile: {
    required,
    numeric,
    minLength: minLength(9),
    maxLength: maxLength(11)
  },
  sex: {
    required,
    oneOf: oneOf(['male', 'female'])
  },
  zipCode: {
    numeric,
    maxLength: maxLength(4)
  },
  houseNo: {
    alphaNum,
    maxLength: maxLength(30)
  },
  street: {
    maxLength: maxLength(30),
    isNameLike
  },
  barangay: {
    maxLength: maxLength(30),
    isNameLike
  },
  city: {
    required
  },
  province: {
    required
  },
  region: {
    required
  },
  label: {
    charactersOnly,
    minLength: minLength(5),
    // required: requiredIf(({ operation }) => operation !== 'create')
    required
  },
  dateOfEmployment: {
    required
  },
  rejectReason: {
    required,
    minLength: minLength(5)
  },
  rejectApplication: {
    rejectReason: {
      required: requiredIf(({ showRejectInput }) => showRejectInput)
    }
  }
}

export {
  validationMixin,
  custom,
  validationErrors
}
