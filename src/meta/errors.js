/***
 * File name: errors.js
 *
 * Program Description:
 * This file contains all the pre defined errors in the system
 *
 */
const errors = {
  generic: 'There was a problem processing your request. Please try again later.',
  updateProfile: 'There was a problem updating your profile. Please try again',
  fetchProfile: 'There was a problem fetching your profile.',
  incorrectEmail: 'You have entered an invalid email address. Please try again.',
  accountLocked: 'Account Locked. You can try to login again after 60 minutes.',
  currentlyLoggedIn: 'You are currently logged in on another device. Do you want to log out all of your existing sessions?',
  incorrectCredentials: 'Login Failed. Username or password is incorrect'
}

export default errors
