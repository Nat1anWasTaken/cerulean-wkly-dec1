<script setup lang="ts">
// AUC ruler shared by the C2ST slides: it is the explainer on P5 and becomes
// the heatmap's colour key on P6 (same view-transition-name, so it moves).
withDefaults(defineProps<{ height?: string }>(), { height: '15rem' })
</script>

<template>
  <div class="auc" style="view-transition-name: auc-scale" :style="{ height }">
    <div class="auc-bar" />
    <div class="auc-labels">
      <span><b>1.0</b>一眼分出來</span>
      <span><b>0.75</b></span>
      <span><b>0.5</b>分不出來</span>
    </div>
  </div>
</template>

<style scoped>
.auc {
  display: flex;
  gap: 0.7rem;
  align-items: stretch;
}

.auc-bar {
  width: 0.9rem;
  border-radius: 99px;
  background: linear-gradient(to top, #f1f3f4, #aecbfa 45%, #1967d2);
}

.auc-labels {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: var(--google-muted);
  font-size: 14px;
  line-height: 1.2;
}

.auc-labels b {
  display: block;
  color: var(--google-ink);
  font-size: 18px;
  font-weight: 600;
}
</style>
