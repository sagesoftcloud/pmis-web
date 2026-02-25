<!--
- File name: ProfileLeftColumn.vue
-
- Program description:
- This component displays the user's
- avatar, name, role, and employee ID
- on the left side of the profile page
-->

<template>
  <v-container>
    <div class="d-flex justify-center">
      <Avatar
        :size="170"
        :url="$_getImageDetails(userData, 'profilePicture')"
        :zoom="userData.zoom"
        :image-dimension="300"
        :store-url="true"
        :place-holder="`${userData.firstName[0]}${userData.lastName[0]}`"
      />
    </div>

    <p class="d-flex justify-center text-h5 font-weight-bold mb-0 mt-5">
      {{ userData.firstName }} {{ userData.middleName || '' }} {{ userData.lastName }}
    </p>
    <p class="d-flex justify-center mb-5">
      {{ userData.label || '-------' }}
    </p>
    <p class="d-flex justify-center mb-0">
      Employee ID: {{ userData.employeeId || '-------' }}
    </p>
  </v-container>
</template>

<script>
import Avatar from '@/components/etc/Avatar'
import fileInputMixin from '@/mixins/fileInputMixin'

export default {
  name: 'ProfileLeftColumn',
  components: {
    Avatar
  },
  mixins: [
    fileInputMixin
  ],
  props: {
    userData: {
      type: Object,
      default: () => ({})
    }
  }
}
</script>

<style>

</style>
