<!--
- File name: BackButtonIcon.vue
-
- Program description:
- Component used for displaying the
- back button in the page
-->

<template>
  <v-tooltip
    bottom
    color="#E9E9E9"
    nudge-bottom="10"
  >
    <template v-slot:activator="{ on, attrs }">
      <v-btn
        class="text-capitalize"
        color="black"
        outlined
        icon
        :style="{ border: '3px solid black' }"
        v-bind="attrs"
        v-on="on"
        @click="onBack()"
      >
        <v-icon
          size="30"
          color="black"
        >
          mdi-arrow-left
        </v-icon>
      </v-btn>
    </template>
    <span class="black--text">
      {{ tooltipText }}
    </span>
  </v-tooltip>
</template>

<script>
export default {
  name: 'BackButtonIcon',
  props: {
    tooltipText: {
      type: String,
      default: 'Back to List View'
    }
  },
  methods: {
    onBack () {
      this.$emit('back')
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
</style>
