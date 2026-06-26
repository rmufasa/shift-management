<template>
    <!--<img alt="UniTimely logo" src="./../public/assets/logo.png">-->
    <RouterView :key="$route.fullPath" />
</template>

<script>
    import { RouterView } from 'vue-router';
    import './../router/index.js'
    export default {
        name: 'App',
        components: {
            RouterView
        }
    }
</script>