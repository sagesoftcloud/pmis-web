/***
 * File name: tables.js
 *
 * Program Description:
 * Table header configuration for tables on the system
 *
 */
const tables = {
  admin: {
    userRole: 'admin',
    columns: [
      { value: 'email', text: 'Email', sortable: true },
      { value: 'fullName', text: 'Name', sortable: true },
      { value: 'userRole', text: 'Role', sortable: true },
      { value: 'agency.name', text: 'Agency Name', sortable: true },
      { value: 'userType', text: 'UserType', sortable: true },
      { value: '_status', text: 'Status', sortable: true },
      { value: 'actions', text: 'Actions', sortable: false, align: 'center' }
    ]
  },
  roles: {
    table: [
      { value: 'label', text: 'Role', sortable: true },
      { value: 'roleType', text: 'Role Type', sortable: true },
      { value: 'actions', text: 'Actions', sortable: false, align: 'end' }
    ],
    archived: [
      { value: 'label', text: 'Role', sortable: true },
      { value: 'roleType', text: 'Role Type', sortable: true },
      { value: 'statusUpdatedBy.name', text: 'Archived By', sortable: true },
      { value: 'dateUpdated', text: 'Archive Date', sortable: true },
      { value: 'actions', text: 'Actions', sortable: false, align: 'end' }
    ]
  }
}

export default tables
