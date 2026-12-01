<script setup lang="ts">
import { STEP_PRESETS } from '../utils/presets'

defineProps<{ compact?: boolean, current?: number[] }>()
</script>

<template>
  <StepStrip :steps="STEP_PRESETS.regmix" prefix="regmix" :compact="compact" :current="current" mode="appear" />
</template>
