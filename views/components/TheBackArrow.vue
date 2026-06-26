<template>
    <div class="back-arrow" @click="goBack">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="rgba(92, 184, 192, 1)"
        width="32"
        height="32"
      >
        <path d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
      </svg>
    </div>
</template>
  
<script>
export default {
    name: "TheBackArrow",
    methods: {
      goBack() {
        this.$router.back();
      },
    },
};
</script>
  