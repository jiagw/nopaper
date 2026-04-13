<template>
  <div id="app">
    <InspectionScoreForm />
  </div>
</template>

<script>
import InspectionScoreForm from './components/InspectionScoreForm.vue'

export default {
  name: 'App',
  components: {
    InspectionScoreForm,
  },
}
</script>

<style>
#app {
  font-family: 'Segoe UI', 'Microsoft YaHei', Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
  margin: 0;
  min-height: 100vh;
  background: #f0f2f5;
}
</style>
