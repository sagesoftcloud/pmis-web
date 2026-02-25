<!--
- File name: MembersField.vue
-
- Program description:
- Component for selecting members when
- creating or editing project
-->

<template>
  <div class="pa-0">
    <p class="font-weight-bold mb-2">
      Members:
      <v-progress-linear
        v-if="loading"
        indeterminate
        color="primary"
      />
    </p>
    <template
      v-for="(member, index) in memberValues"
      class="pa-0 d-flex"
    >
      <Avatar
        v-if="!member.isHeader"
        :key="member._id"
        :avatar-class="index > 0 ? 'ml-n3' : ''"
        :url="$_getImageDetails(member, hasPictureField(member) ? 'picture' : 'url')"
        :place-holder="$_getPlaceholder(member)"
      />
    </template>
    <v-btn
      v-if="!isAddingMember"
      class="ml-2"
      icon
      height="24"
      width="24"
      :disabled="disabled"
      outlined
      @click="onAddMembers()"
    >
      <v-icon>
        mdi-plus
      </v-icon>
    </v-btn>
    <v-autocomplete
      v-else
      :value="memberValues"
      :items="membersDropdown"
      multiple
      outlined
      item-text="name"
      return-object
      @blur="onBlur()"
    >
      <template #selection="{ }">
        <p />
      </template>
      <template #item="{ item, on, attrs }">
        <v-list-item
          v-bind="attrs"
          v-on="on"
          @click="onSelectMember(item, attrs)"
        >
          <div class="d-flex">
            <Avatar
              :url="$_getImageDetails(item, hasPictureField(item) ? 'picture' : 'url')"
              avatar-class="ml-5"
              :place-holder="$_getPlaceholder(item)"
            />
            <p
              class="mb-0"
              :class="item.department ? 'font-weight-bold' : 'ml-5'"
            >
              {{ getDisplay(item) }}
            </p>
          </div>
        </v-list-item>
      </template>
    </v-autocomplete>
  </div>
</template>

<script>
import Avatar from '../../../../components/etc/Avatar.vue'
import projectMixin from '../../mixins'
import fileInputMixin from '@/mixins/fileInputMixin'

export default {
  name: 'MembersField',
  components: {
    Avatar
  },
  mixins: [
    projectMixin,
    fileInputMixin
  ],
  props: {
    memberValues: {
      type: Array,
      default: () => []
    },
    membersDropdown: {
      type: Array,
      default: () => []
    },
    didCancel: {
      type: Boolean,
      default: false
    },
    loading: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    isInfrastructureType: {
      type: Boolean,
      default: false
    }
  },
  data: () => ({
    isAddingMember: false
  }),
  watch: {
    didCancel (newVal) {
      if (newVal) {
        this.isAddingMember = false
      }
    }
  },
  methods: {
    onAddMembers () {
      this.isAddingMember = !this.isAddingMember
    },
    onSelectMember ($event, attrs) {
      this.$emit('member-select', { $event, attrs })
    },
    onBlur () {
      this.isAddingMember = !this.isAddingMember
    },
    hasPictureField (item) {
      return Object.keys(item).includes('picture')
    },
    getDisplay (item) {
      if (item.department) {
        return item.department
      }

      return item.name || item.fullName
    }
  }
}
</script>

<style scoped.>
  .btn__header {
    pointer-events: none;
  }
</style>
