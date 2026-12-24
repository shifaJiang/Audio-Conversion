<template>
  <div class="waveform">
    <i
      v-for="index in props.wavedata"
      :key="index"
      :style="{ '--delay': `${(index - 1) / props.wavedata}s` }"
    ></i>
  </div>
</template>

<script setup lang="ts">
import {defineProps} from "vue"

const props = defineProps<{
  wavedata: number
}>()
</script>

<style lang="scss" scoped>

</style>
