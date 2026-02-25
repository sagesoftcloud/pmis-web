<!--
- File name: ProfileForm.vue
- Program description:
- Displays the User Details fields.
-
- Includes:
- ProfileEdit
- ChangePassword
- ProfileLeftColumn
- ProfileRightColumn
-->
<template>
  <v-col>
    <v-card
      outlined
      color="rgba(0,0,0,0.0)"
    >
      <v-card-title class="text-h4 font-weight-bold">
        Profile
      </v-card-title>
    </v-card>
    <v-card
      class="pa-5 mx-5"
    >
      <profile-picture
        :dialog="pictureDialog"
        :user-id="userId"
        :img="profilePictureUrl"
        :img-size="zoom"
        @close="closePictureDialog"
        @delete="deletePicture"
        @update="updatePicture($event)"
      />
      <v-row class="pb-5">
        <v-spacer />
        <v-card-actions>
          <v-col>
            <ProfileEdit />
          </v-col>
          <v-col>
            <ChangePassword />
          </v-col>
        </v-card-actions>
      </v-row>

      <v-row>
        <v-col
          sm="5"
        >
          <v-row
            class="profile d-flex justify-center mb-5"
          >
            <div
              width="230"
              style="position: relative;"
            >
              <ProfileLeftColumn
                :user-data="info"
              />

              <v-btn
                class="mx-2 profile-button"
                color="rgba(190, 190, 190, 0.5)"
                fab
                dark
                small
                absolute
                @click="pictureDialog = true"
              >
                <v-icon dark>
                  mdi-camera
                </v-icon>
              </v-btn>
            </div>
          </v-row>
        </v-col>
        <ProfileRightColumn
          :user-data="info"
        />
      </v-row>
    </v-card>
  </v-col>
</template>

<script>
import { mapFields } from 'vuex-map-fields'
import ProfileEdit from '@/components/modals/ProfileEdit'
import ProfileRightColumn from '@/components/etc/ProfileRightColumn'
import ProfileLeftColumn from '@/components/etc/ProfileLeftColumn'
import ChangePassword from './ChangePassword.vue'
import ProfilePicture from '@/components/modals/ProfilePicture'
import moment from 'moment-timezone'
import { fileUploadForm } from '@/utils/helpers'
import crud from '@/rest/crud'
import users from '@/utils/webapi/users'

export default {
  components: {
    ProfileEdit,
    ProfilePicture,
    ProfileRightColumn,
    ProfileLeftColumn,
    ChangePassword
  },
  data: () => ({
    pictureDialog: false
  }),
  computed: {
    ...mapFields('profile', {
      info: 'info',
      userId: 'info._id',
      firstName: 'info.firstName',
      middleName: 'info.middleName',
      lastName: 'info.lastName',
      label: 'info.label',
      employeeId: 'info.employeeId',
      userStatus: 'info._status',
      profilePicture: 'info.profilePicture',
      zoom: 'info.zoom',
      profilePictureUrl: 'info.profilePictureUrl'
    }),
    isViewing () {
      return this.operation === 'view' || this.profileView
    }
  },
  methods: {
    formatDate (date) {
      return moment(date).tz('Asia/Manila').format('LL')
    },
    async updatePicture (e) {
      this.info.profilePicture = e.file
      const dataForm = await fileUploadForm(['profilePicture'], this.info)
      let resp = await crud('attachment/user').createForm(dataForm, {}, this.userId, 'profilePicture')

      if (resp.ok) {
        const { entry } = await resp.json()
        this.getPictureUrl(this.userId, entry.profilePicture)
        resp = await this.updateProfile(e.zoom)
        // const data = await resp.json()
      } else {
        this.$store.dispatch('showAlert', {
          message: resp.error,
          type: 'error'
        })
      }
    },
    async updateProfile (zoom = 100) {
      const resp = await users.updateProfile({ zoom })
      const data = await resp.json()

      this.$store.dispatch('profile/get')
      this.$store.dispatch({
        type: 'customDialog/showDialog',
        isSuccess: resp.ok,
        message: resp.ok ? (zoom > 100 ? 'Image saved successfully.' : 'No changes has been made.') : data.error,
        callback: resp.ok ? this.closePictureDialog : () => {}
      })
    },
    async deletePicture () {
      if (this.profilePicture) {
        const { fieldname, filename } = this.profilePicture
        const resp = await crud(`attachment/user/${this.userId}/${fieldname}/${filename}`).delete()
        const data = resp.json()

        const successCallback = () => {
          this.profilePictureUrl = ''
          this.closePictureDialog()
        }
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: resp.ok,
          message: resp.ok ? 'Image deleted successfully.' : data.error || data.message,
          callback: resp.ok ? successCallback : () => {}
        })
      }
    },
    closePictureDialog () {
      this.pictureDialog = false
    },
    async getPictureUrl (id, file) {
      const { fieldname, filename } = file
      const resp = await crud(`attachment/user/${id}/${fieldname}/${filename}`).get()
      const data = await resp.json()
      this.profilePictureUrl = data.file
    }
  }
}
</script>

<style scoped>
.profile-button {
  right: 10px;
  top: 130px;
  color: rgba(0, 0, 0, 0.5)
}
</style>
