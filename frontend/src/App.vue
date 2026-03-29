<script setup>
import { RouterView } from 'vue-router'
import NavBar from './components/NavBar.vue'
</script>

<template>
  <!-- O esqueleto mestre do ecossistema Vue -->
  <NavBar />
  <RouterView />
</template>

<style>
/* CSS Reset Minimalista global extra */
#app {
  width: 100vw;
  min-height: 100vh;
  margin: 0;
  padding: 0;
}
</style>
