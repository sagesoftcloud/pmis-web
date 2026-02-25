<template>
  <v-card
    width="425px"
    class="pa-5 mx-auto mt-10"
    max-height="650px"
    rounded="lg"
  >
    <div>
      <v-icon
        class="d-flex justify-center text-h3"
        color="pshs-blue"
      >
        {{ icon }}
      </v-icon>
    </div>
    <v-card-title class="justify-center text-h4 font-weight-bold">
      {{ title }}
    </v-card-title>
    <v-card-text class="text-center black--text">
      {{ text }}
    </v-card-text>

    <v-card-actions>
      <v-btn
        color="pshs-blue"
        dark
        block
        @click="buttonFunction"
      >
        {{ buttonText }}
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
export default {
  name: 'AfterSubmit',
  props: {
    title: {
      type: String,
      default: ''
    },
    text: {
      type: String,
      default: ''
    },
    icon: {
      type: String,
      default: ''
    },
    buttonText: {
      type: String,
      default: ''
    },
    buttonFunction: {
      type: Function,
      default: () => ({})
    }
  }
}
</script>

<style>

</style>
