/***
 * File name: rolesTable.js
 *
 * Program Description:
 * List of user roles/privileges within the system
 *
 * Used for hiding action buttons and contents to unauthorized users
 *
 */

export default {
  entries: [
    {
      name: 'Select to grant account access',
      value: 'all',
      children: [
        {
          name: 'Account Management',
          value: 'accountAdmin',
          children: [
            {
              name: 'Verify Email',
              value: 'verifyEmail',
              module: 'Account Administration',
              default: true,
              shown: false
            },
            {
              name: 'Request Change of Password',
              value: 'requestChangePassword',
              module: 'Account Administration',
              default: false,
              shown: true
            },
            {
              name: 'Change Password',
              value: 'changePassword',
              module: 'Account Administration',
              default: false,
              shown: true
            },
            {
              name: 'Request Reset of Password',
              value: 'requestResetPassword',
              module: 'Account Administration',
              default: false,
              shown: true
            },
            {
              name: 'Reset Password',
              value: 'resetPassword',
              module: 'Account Administration',
              default: false,
              shown: true
            },
            {
              name: 'Forgot Password',
              value: 'forgotPassword',
              module: 'Account Administration',
              default: true,
              shown: false
            },
            {
              name: 'Update Own Profile',
              value: 'updateOwnProfile',
              module: 'Account Administration',
              default: false,
              shown: true
            },

            {
              name: 'Post Own Profile Picture',
              value: 'postOwnProfilePicture',
              module: 'Account Administration',
              default: true,
              shown: false
            },
            {
              name: 'Get Own Profile Picture',
              value: 'getOwnProfilePicture',
              module: 'Account Administration',
              default: true,
              shown: false
            },
            {
              name: 'Delete Own Profile Picture',
              value: 'deleteOwnProfilePicture',
              module: 'Account Administration',
              default: true,
              shown: false
            }
          ]
        },
        {
          name: 'User Management',
          value: 'userManagement',
          children: [
            {
              name: 'Create User',
              value: 'createUsers',
              module: 'Account Administration',
              default: false,
              shown: true
            },
            {
              name: 'View All Users',
              value: 'readUsers',
              module: 'Account Administration',
              default: false,
              shown: true
            },
            {
              name: 'View User by User Role',
              value: 'readUserByUserRole',
              module: 'Account Administration',
              default: false,
              shown: true
            },
            {
              name: 'Update User by User Role',
              value: 'updateUserByUserRole',
              module: 'Account Administration',
              default: false,
              shown: true
            },
            {
              name: 'Recover User by User Role',
              value: 'activateUserByUserRole',
              module: 'Account Administration',
              default: false,
              shown: false
            },
            {
              name: 'Deactivate User by User Role',
              value: 'deactivateUserByUserRole',
              module: 'Account Administration',
              default: false,
              shown: false
            },
            {
              name: 'Archive User by User Role',
              value: 'softDeleteUserByUserRole',
              module: 'Account Administration',
              default: false,
              shown: true
            }
          ]
        },
        {
          name: 'Roles and Access',
          value: 'roles',
          children: [
            {
              name: 'View All User Roles',
              value: 'viewAllRoles',
              module: 'Roles and Access',
              default: false,
              shown: true
            },
            {
              name: 'View Roles Summary',
              value: 'viewRolesSummary',
              module: 'Roles and Access',
              default: false,
              shown: true
            },
            {
              name: 'View Role',
              value: 'viewRole',
              module: 'Roles and Access',
              default: false,
              shown: true
            },
            {
              name: 'Create User Role',
              value: 'createRole',
              module: 'Roles and Access',
              default: false,
              shown: true
            },
            {
              name: 'Update User Role',
              value: 'updateRole',
              module: 'Roles and Access',
              default: false,
              shown: true
            },
            {
              name: 'Archive/Recover User Role',
              value: 'multipleOperateRole',
              module: 'Roles and Access',
              default: false,
              shown: true
            }
          ]
        },
        {
          name: 'Project',
          value: 'project',
          children: [
            {
              name: 'Create Project',
              value: 'postProject',
              module: 'Master Data',
              default: false
            },
            {
              name: 'View All Project',
              value: 'viewAllProject',
              module: 'Master Data',
              default: false
            },
            {
              name: 'View Project',
              value: 'viewProject',
              module: 'Master Data',
              default: false
            },
            {
              name: 'Update Project',
              value: 'patchProject',
              module: 'Master Data',
              default: false
            },
            {
              name: 'Delete Project',
              value: 'deleteProject',
              module: 'Master Data',
              default: false
            },
            {
              name: 'Create Project Task',
              value: 'postProjectTask',
              module: 'Master Data',
              default: false
            },
            {
              name: 'View All Project Task',
              value: 'viewAllProjectTask',
              module: 'Master Data',
              default: false
            },
            {
              name: 'View Project Task',
              value: 'viewProjectTask',
              module: 'Master Data',
              default: false
            },
            {
              name: 'Update Project Task',
              value: 'patchProjectTask',
              module: 'Master Data',
              default: false
            },
            {
              name: 'Delete Project Task',
              value: 'deleteProjectTask',
              module: 'Master Data',
              default: false
            },
            {
              name: 'Create Line Item Budget/Bill of Quantity',
              value: 'postLineItemBudget',
              module: 'Line Item Budget',
              default: false
            },
            {
              name: 'View All Line Item Budget/Bill of Quantity',
              value: 'viewAllLineItemBudget',
              module: 'Line Item Budget',
              default: false
            },
            {
              name: 'View Line Item Budget/Bill of Quantity',
              value: 'viewLineItemBudget',
              module: 'Line Item Budget',
              default: false
            },
            {
              name: 'Update Line Item Budget/Bill of Quantity',
              value: 'patchLineItemBudget',
              module: 'Line Item Budget',
              default: false
            },
            {
              name: 'Delete Line Item Budget/Bill of Quantity',
              value: 'deleteLineItemBudget',
              module: 'Line Item Budget',
              default: false
            },
            {
              name: 'Create Actual Expenses',
              value: 'postActualExpenses',
              module: 'Actual Expenses',
              default: false
            },
            {
              name: 'View All Actual Expenses',
              value: 'viewAllActualExpenses',
              module: 'Actual Expenses',
              default: false
            },
            {
              name: 'View Actual Expenses',
              value: 'viewActualExpenses',
              module: 'Actual Expenses',
              default: false
            },
            {
              name: 'Update Actual Expenses',
              value: 'patchActualExpenses',
              module: 'Actual Expenses',
              default: false
            },
            {
              name: 'Delete Actual Expenses',
              value: 'deleteActualExpenses',
              module: 'Actual Expenses',
              default: false
            },
            {
              name: 'View Overdue Notification',
              value: 'viewOverdueNotification',
              module: 'Overdue Notification',
              default: false
            },
            {
              name: 'Set Overdue Notification',
              value: 'setOverdueNotification',
              module: 'Overdue Notification',
              default: false
            }
          ]
        },
        {
          name: 'Master Data',
          value: 'masterData',
          children: [
            {
              name: 'Create Division',
              value: 'postDepartment',
              module: 'Master Data',
              default: false
            },
            {
              name: 'View All Division',
              value: 'viewAllDepartment',
              module: 'Master Data',
              default: false
            },
            {
              name: 'View Division',
              value: 'viewDepartment',
              module: 'Master Data',
              default: false
            },
            {
              name: 'Update Division',
              value: 'patchDepartment',
              module: 'Master Data',
              default: false
            },
            {
              name: 'Delete Division',
              value: 'deleteDepartment',
              module: 'Master Data',
              default: false
            },
            {
              name: 'Create Equipment',
              value: 'postEquipment',
              module: 'Equipment',
              default: false
            },
            {
              name: 'View All Equipment',
              value: 'viewAllEquipment',
              module: 'Equipment',
              default: false
            },
            {
              name: 'View Equipment',
              value: 'viewEquipment',
              module: 'Equipment',
              default: false
            },
            {
              name: 'Update Equipment',
              value: 'patchEquipment',
              module: 'Equipment',
              default: false
            },
            {
              name: 'Delete Equipment',
              value: 'deleteEquipment',
              module: 'Equipment',
              default: false
            },
            {
              name: 'View All Deactivation Reasons',
              value: 'viewConfigurations',
              module: 'Master Data',
              default: false
            },
            {
              name: 'Create / Delete Deactivation Reasons',
              value: 'patchConfigurations',
              module: 'Master Data',
              default: false
            },
            {
              name: 'Create Item Type',
              value: 'postItemType',
              module: 'Master Data',
              default: false
            },
            {
              name: 'View All Item Types',
              value: 'viewAllItemType',
              module: 'Master Data',
              default: false
            },
            {
              name: 'View Item Type',
              value: 'viewItemType',
              module: 'Master Data',
              default: false
            },
            {
              name: 'Update Item Type',
              value: 'patchItemType',
              module: 'Master Data',
              default: false
            },
            {
              name: 'Delete Item Type',
              value: 'deleteItemType',
              module: 'Master Data',
              default: false
            },
            {
              name: 'Create Campus',
              value: 'postCampus',
              module: 'Campus',
              default: false
            },
            {
              name: 'View All Campus',
              value: 'viewAllCampus',
              module: 'Campus',
              default: false
            },
            {
              name: 'View Campus',
              value: 'viewCampus',
              module: 'Campus',
              default: false
            },
            {
              name: 'Update Campus',
              value: 'patchCampus',
              module: 'Campus',
              default: false
            },
            {
              name: 'Delete Campus',
              value: 'deleteCampus',
              module: 'Campus',
              default: false
            },
            {
              name: 'Create Project Type',
              value: 'postProjectType',
              module: 'ProjectType',
              default: false
            },
            {
              name: 'View All Project Type',
              value: 'viewAllProjectType',
              module: 'EquipProjectTypement',
              default: false
            },
            {
              name: 'View Project Type',
              value: 'viewProjectType',
              module: 'ProjectType',
              default: false
            },
            {
              name: 'Update Project Type',
              value: 'patchProjectType',
              module: 'ProjectType',
              default: false
            },
            {
              name: 'Delete Project Type',
              value: 'deleteProjectType',
              module: 'ProjectType',
              default: false
            },
            {
              name: 'Create Supplier',
              value: 'postSupplier',
              module: 'Supplier',
              default: false
            },
            {
              name: 'View All Supplier',
              value: 'viewAllSupplier',
              module: 'Supplier',
              default: false
            },
            {
              name: 'View Supplier',
              value: 'viewSupplier',
              module: 'Supplier',
              default: false
            },
            {
              name: 'Update Supplier',
              value: 'patchSupplier',
              module: 'Supplier',
              default: false
            },
            {
              name: 'Delete Supplier',
              value: 'deleteSupplier',
              module: 'Supplier',
              default: false
            }
          ]
        },
        {
          name: 'Reports',
          value: 'reports',
          children: [
            {
              name: 'Generate Audit Log Report',
              value: 'postAuditLogReport',
              module: 'Master Data',
              default: false
            },
            {
              name: 'Generate Project Monitoring Report',
              value: 'postProjectReport',
              module: 'Master Data',
              default: false
            },
            {
              name: 'Generate Finance Report',
              value: 'postFinanceReport',
              module: 'Master Data',
              default: false
            }
          ]
        },
        {
          name: 'Finance',
          value: 'finance',
          children: [
            {
              name: 'View All Finance',
              value: 'viewAllFinance',
              module: 'Finance',
              default: false
            },
            {
              name: 'View Finance',
              value: 'viewFinance',
              module: 'Finance',
              default: false
            },
            {
              name: 'Obligate Finance',
              value: 'obligateFinance',
              module: 'Finance',
              default: false
            },
            {
              name: 'Add Disbursement Finance',
              value: 'addDisbursementFinance',
              module: 'Finance',
              default: false
            },
            {
              name: 'Add Checks Finance',
              value: 'addChecksFinance',
              module: 'Finance',
              default: false
            },
            {
              name: 'Upload Finance Document',
              value: 'uploadFinanceDocument',
              module: 'Finance',
              default: false
            },
            {
              name: 'Download Finance Document',
              value: 'downloadFinanceDocument',
              module: 'Finance',
              default: false
            },
            {
              name: 'Set To Completed Finance',
              value: 'setToCompletedFinance',
              module: 'Finance',
              default: false
            },
            {
              name: 'Delete Finance Document',
              value: 'deleteFinanceDocument',
              module: 'Finance',
              default: false
            },
            {
              name: 'Restore Finance',
              value: 'restoreFinance',
              module: 'Finance',
              default: false
            }
          ]
        }
      ]
    }
  ]
}
