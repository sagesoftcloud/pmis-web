<template>
  <v-container class="d-flex justify-end">
    <Avatar
      ref="avatar"
      class="my-auto"
      :size="avatarSize"
      :url="refAvatarImage || $_getImageDetails({profilePicture, _id}, 'profilePicture')"
      :zoom="zoom"
      :place-holder="`${firstName[0]}${lastName[0]}`"
    />

    <div
      class="mx-2"
      :style="{ margin: 'auto 0' }"
    >
      <p class="mb-0 font-weight-bold text-uppercase text-body-2">
        {{ `${firstName} ${lastName}` }}
      </p>
      <p class="mb-0 text-caption">
        {{ role || userRoleDisplay }}
      </p>
    </div>

    <v-menu offset-y>
      <template v-slot:activator="{ on, attrs }">
        <v-btn
          icon
          v-bind="attrs"
          v-on="on"
        >
          <v-icon>
            mdi-chevron-down
          </v-icon>
        </v-btn>
      </template>
      <v-list>
        <router-link
          :to="{name: 'MyProfile'}"
        >
          <v-list-item>
            <v-list-item-title>View Profile</v-list-item-title>
          </v-list-item>
        </router-link>
        <v-list-item
          @click="() => {
            $s.destroySession(),
            removeOverdueCookie()
          }"
        >
          <v-list-item-title>Logout</v-list-item-title>
        </v-list-item>
      </v-list>
    </v-menu>
  </v-container>
</template>

<script>
import { mapFields } from 'vuex-map-fields'
import Avatar from '@/components/etc/Avatar'
import fileInputMixin from '@/mixins/fileInputMixin'
import Cookies from 'js-cookie'

export default {
  name: 'HeaderAvatar',
  components: {
    Avatar
  },
  mixins: [
    fileInputMixin
  ],
  data: () => ({
    isMounted: false
  }),
  computed: {
    ...mapFields('profile', {
      _id: 'info._id',
      firstName: 'info.firstName',
      middleName: 'info.middleName',
      lastName: 'info.lastName',
      userRole: 'info.userRole',
      role: 'info.role',
      profilePicture: 'info.profilePicture',
      zoom: 'info.zoom',
      profilePictureUrl: 'info.profilePictureUrl'
    }),
    userRoleDisplay () {
      if (this.$store.hasModule('users')) {
        let userRole = []

        if (Array.isArray(this.userRole)) {
          userRole = this.userRole
        } else {
          userRole = this.userRole ? [`${this.userRole}`] : []
        }

        return userRole.join(', ')
      }

      return ''
    },
    refAvatarImage () {
      if (!this.isMounted) return
      return this.$refs.avatar.image
    },
    // to consider lg screen
    avatarSize () {
      return this.$vuetify.breakpoint.name === 'xl' ? 50 : 40
    }
  },
  beforeDestroy () {
    this.$store.dispatch('profile/reset')
  },
  mounted () {
    this.isMounted = true
  },
  methods: {
    removeOverdueCookie () {
      Cookies.remove('hideOverdue')
    }
  }
}
</script>
