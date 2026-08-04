<script setup lang="ts">
import { ref } from 'vue'
import { glossaryEntries } from '../glossary'

const props = defineProps<{
  term: string
}>()

const entry = glossaryEntries[props.term]
const show = ref(false)

function onMouseEnter() {
  show.value = true
}
function onMouseLeave() {
  show.value = false
}
</script>

<template>
  <span
    class="glossary-term"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
  >
    <span class="glossary-word">{{ term }}</span>
    <span v-if="show && entry" class="glossary-tooltip">
      <span v-if="entry.phonetic" class="glossary-phonetic">{{ entry.phonetic }}</span>
      <span class="glossary-desc">{{ entry.desc }}</span>
    </span>
  </span>
</template>
