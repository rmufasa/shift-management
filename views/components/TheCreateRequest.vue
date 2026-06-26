<template>
    <div class="create-request" @click="goCreate">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        width="32"
        height="32"
      >
        <!-- Agora usamos stroke diretamente -->
        <path d="M12 5v14m-7-7h14" stroke="rgba(92, 184, 192, 1)" stroke-width="2" stroke-linecap="round"/>
      </svg>
    </div>
  </template>
  
  <script>
  export default {
    name: "TheCreateRequest",
    methods: {
      goCreate() {
        this.$router.push('/studentrequest');
      }
    }
  };
  </script>