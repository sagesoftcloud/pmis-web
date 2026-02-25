<!--
- File name: DisplayAvatarField.vue
-
- Program description:
- Component used for displaying avatars
- in project details page
-->

<template>
  <v-container class="pa-0">
    <p
      v-if="fieldName"
      class="mb-0 font-weight-bold"
    >
      {{ fieldName }}:
    </p>
    <div>
      <Avatar
        v-for="(member, index) in members"
        :key="index"
        :avatar-class="index > 0 ? 'ml-n3' : ''"
        :place-holder="$_getPlaceholder(member)"
        :url="member.profilePictureUrl || $_getImageDetails(member, hasPictureField(member) ? 'picture' : 'url')"
      />
    </div>
  </v-container>
</template>

<script>
import Avatar from '../../../../components/etc/Avatar.vue'
import projectMixin from '../../mixins'
import fileInputMixin from '@/mixins/fileInputMixin'

export default {
  name: 'DisplayAvatarField',
  components: {
    Avatar
  },
  mixins: [
    projectMixin,
    fileInputMixin
  ],
  props: {
    fieldName: {
      type: String,
      default: undefined
    },
    members: {
      type: Array,
      default: () => []
    }
  },
  methods: {
    hasPictureField (item) {
      return Object.keys(item).includes('picture')
    }
  }
}
</script>
