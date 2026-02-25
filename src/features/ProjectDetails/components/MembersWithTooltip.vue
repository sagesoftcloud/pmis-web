<!--
- File name: MembersWithTooltip.vue
-
- Program description:
- Component for displaying a
- list of members on a project
-->

<template>
  <v-container class="pa-0">
    <v-tooltip
      v-for="(member, index) in members"
      :key="member._id"
      bottom
      color="#E9E9E9"
      nudge-bottom="10"
    >
      <template v-slot:activator="{ on, attrs }">
        <span
          :class="index > 0 ? 'ml-n3' : ''"
          v-bind="attrs"
          v-on="on"
          @click="onViewMembers()"
        >
          <Avatar
            :url="$_getImageDetails(member,'picture')"
            :place-holder="$_getPlaceholder(member)"
          />
        </span>
      </template>
      <v-container class="pa-0">
        <p class="mb-0 member__name">
          {{ member.name }}
        </p>
        <p class="mb-0 member__email">
          {{ member.email }}
        </p>
      </v-container>
    </v-tooltip>
  </v-container>
</template>

<script>
import projectMixin from '../mixins'
import fileInputMixin from '@/mixins/fileInputMixin'
import Avatar from '../../../components/etc/Avatar.vue'

export default {
  name: 'MembersWithTooltip',
  components: {
    Avatar
  },
  mixins: [
    projectMixin,
    fileInputMixin
  ],
  props: {
    members: {
      type: Array,
      default: () => []
    }
  },
  methods: {
    onViewMembers () {
      this.$emit('view-members')
    }
  }
}
</script>

<style scoped>
  .v-tooltip__content::before {
    content: "";
    position: absolute;
    bottom: 100%;
    left: 40%;
    width: 10px;
    height: 10px;
    border-bottom: 15px solid #E9E9E9;
    border-left: 15px solid transparent;
    border-right: 15px solid transparent;
  }

  .member__name {
    color: black;
  }

  .member__email {
    color: #737373;
    font-size: 12px;
  }

  .v-avatar {
    cursor: pointer;
  }

  .v-tooltip__content.menuable__content__active {
    opacity: 1!important;
  }

</style>
