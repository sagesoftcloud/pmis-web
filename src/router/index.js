/***
 * File name: form.js
 *
 * Program description:
 * This file indicates all possible routes that can be accessed by the user.
 * It handles all routes and navigation handlers to navigate to the specified
 * page upon entering the page.
 *
 * Code details in specific:
 * This file uses route guard (https://router.vuejs.org/guide/advanced/navigation-guards.html#in-component-guards)
 * And Vue Router https://router.vuejs.org/guide/#html
 * beforeRouteEnter: Responsible for redirecting the user to the main page
 * if the user will access the application on another browser window.
 *
*/

import Vue from 'vue'
import VueRouter from 'vue-router'

Vue.use(VueRouter)

const routes = [
  {
    path: '',
    component: function () {
      return import(/* webpackChunkName: "guest" */ '../features/Login/components/Guest.vue')
    },
    children: [
      {
        path: '/',
        redirect: {
          name: 'Login'
        }
      },
      {
        path: '/login',
        name: 'Login',
        component: function () {
          return import(/* webpackChunkName: "login" */ '../features/Login/components/Login.vue')
        },
        meta: {
          title: 'Login Page',
          metaTags: [
            {
              name: 'description',
              content: 'Login to Web Application'
            }
          ]
        }
      },
      {
        path: '/passreset',
        name: 'PassReset',
        component: function () {
          return import(/* webpackChunkName: "pass-reset" */ '../components/security/PassReset.vue')
        }
      },
      {
        path: '/passreset/:username',
        name: 'PassResetWithUser',
        component: function () {
          return import(/* webpackChunkName: "pass-reset" */ '../components/security/PassReset.vue')
        }
      },
      {
        path: 'passwordreset',
        name: 'ExamineeSecurity',
        component: function () {
          return import(/* webpackChunkName: "security" */ '../components/security/Security.vue')
        }
      },
      {
        path: '/error/:errortype',
        name: 'Error',
        component: function () {
          return import(/* webpackChunkName: "error-page" */ '../components/etc/ErrorPage.vue')
        }
      },
      {
        path: '/user/password/reset',
        name: 'PassResetLink',
        component: function () {
          return import(/* webpackChunkName: "pass-reset-link" */ '../components/security/PassResetLink.vue')
        }
      }
    ]
  },
  {
    path: '/admin',
    name: 'Admin',
    component: function () {
      return import(/* webpackChunkName: "admin" */ '../features/Main/components/Admin.vue')
    },
    children: [
      {
        path: 'profile',
        name: 'MyProfile',
        component: function () {
          return import(/* webpackChunkName: "profile" */ '../features/AccountManagement/components/UserProfile.vue')
        }
      },
      {
        path: 'dashboard',
        name: 'DashboardMain',
        component: function () {
          return import(/* webpackChunkName: "dashboard" */ '../features/Dashboard/components/DashboardMain.vue')
        }
      },
      {
        path: 'project',
        name: 'ProjectDetailsMain',
        meta: {
          title: 'Project Details'
        },
        component: function () {
          return import(/* webpackChunkName: "project" */ '../features/ProjectDetails/components/ProjectDetailsMain.vue')
        }
      },
      {
        path: 'project/:operation/:id',
        name: 'ProjectDetailsView',
        meta: {
          title: 'Project Details'
        },
        component: function () {
          return import(/* webpackChunkName: "project" */ '../features/ProjectDetails/components/ProjectDetailsView.vue')
        }
      },
      {
        path: 'security',
        name: 'AdminSecurity',
        component: function () {
          return import(/* webpackChunkName: "security" */ '../components/security/Security.vue')
        }
      },
      {
        path: 'user',
        name: 'UsersMain',
        meta: {
          title: 'Users'
        },
        component: function () {
          return import(/* webpackChunkName: "profile" */ '../features/Users/components/UserDetailsMain.vue')
        }
      },
      {
        path: 'role',
        name: 'RolesMain',
        meta: {
          title: ''
        },
        component: function () {
          return import(/* webpackChunkName: "roles" */ '../features/Roles/components/RolesMain.vue')
        }
      },
      {
        path: 'documents/:dataTab',
        name: 'FinanceDetailsMain',
        meta: {
          title: 'Finance'
        },
        component: function () {
          return import(/* webpackChunkName: "master-data" */ '../features/Finance/components/FinanceDetailsMain.vue')
        },
        beforeEnter (to, from, next) {
          const validDataTabs = ['finance']

          if (validDataTabs.includes(to.params.dataTab)) {
            next()
          } else {
            next({
              name: 'Error',
              params: {
                errorType: '404'
              }
            })
          }
        }
      },
      {
        path: 'documents/finance/:operation/:id',
        name: 'FinanceDetailsView',
        meta: {
          title: 'Finance Details'
        },
        component: function () {
          return import(/* webpackChunkName: "project" */ '../features/Finance/components/FinancePage.vue')
        }
      },
      {
        path: 'master/:dataTab',
        name: 'MasterDataMain',
        meta: {
          title: ''
        },
        component: function () {
          return import(/* webpackChunkName: "master-data" */ '../features/MasterData/components/MasterDataMain.vue')
        },
        beforeEnter (to, from, next) {
          const validDataTabs = ['division', 'projectType', 'deactivate', 'itemType', 'equipment', 'campus', 'supplier']

          if (validDataTabs.includes(to.params.dataTab)) {
            next()
          } else {
            next({
              name: 'Error',
              params: {
                errorType: '404'
              }
            })
          }
        }
      }
    ]
  },
  {
    path: '*',
    name: 'NotFound',
    component: function () {
      return import('../features/Main/components/NotFound.vue')
    }
  }
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.VUE_APP_PREFIX || '',
  routes
})

Vue.mixin({
  beforeRouteEnter (to, from, next) {
    next(async vm => {
      await vm.$s.ready
      const { userRole } = vm.$s
      if (!userRole.includes('guest')) {
        if (to.fullPath.includes('admin')) {
          next({ path: to.fullPath })
        } else {
          if (!from.name || from.redirectedFrom === '/') {
            next({ name: 'DashboardMain' })
          }
        }
        return
      }

      if (to.fullPath.includes('admin')) {
        next({ name: 'NotFound' })
      }
    })
  }
})

export default router
