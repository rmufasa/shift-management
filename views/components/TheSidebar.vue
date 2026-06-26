<template>
  <div class="sidebar-container">
    <div :class="['sidebar', { collapsed }]">
      <div class="toggle-button" @click="toggleSidebar">
        <div class="arrow-circle">
          <svg 
            v-if="!collapsed" 
            xmlns="http://www.w3.org/2000/svg" 
            width="16" 
            height="16" 
            fill="white" 
            viewBox="0 0 24 24">
            <path d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
          </svg>
          <svg 
            v-else 
            xmlns="http://www.w3.org/2000/svg" 
            width="16" 
            height="16" 
            fill="white" 
            viewBox="0 0 24 24">
            <path d="M8.59 16.59 13.17 12 8.59 7.41 10 6l6 6-6 6z"/>
          </svg>
        </div>
      </div>

      <img
        class="profile-img"
        src="/assets/logo.png"
        alt="Profile"
        v-if="!collapsed"
      />
      <div class="nav-items">
        <button class="nav-item-2" v-for="item in navItems" :key="item.text" @click="navigateTo(item.route)">
          <div class="icon-s" v-html="item.icon"></div>
          <div class="text" v-if="!collapsed">{{ item.text }}</div>
        </button>
      </div>
      <div class="logout-button" @click="logout">
        <div class="icon-s">
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="6" y="3" width="12" height="18" rx="2" ry="2" stroke="white" />
            <circle cx="14" cy="12" r="1" fill="white" />
          </svg>
        </div>
        <div class="text" v-if="!collapsed">Logout</div>
      </div>
    </div>
  </div>
</template>

<script>
import Cookies from 'js-cookie';

export default {
  name: "TheSidebar",
  data() {
    return {
      collapsed: true,
      navItems: [
        {
          text: "Home",
          route: "/directorhome", 
          icon: `<svg xmlns='http://www.w3.org/2000/svg' height='20' viewBox='0 0 24 24' width='20' fill='#ffffff'><path d='M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z'/></svg>`
        },
        {
          text: "Pedidos",
          route: "/requests",
          icon: `<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='#ffffff'><path d='M10 2h4a2 2 0 0 1 2 2v2h4a1 1 0 0 1 1 1v3H3V7a1 1 0 0 1 1-1h4V4a2 2 0 0 1 2-2zm0 4h4V4h-4v2zM3 10h18v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-9z'/></svg>`
        },
        {
          text: "UCS",
          route: "/courses",
          icon: `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' fill='#ffffff' viewBox='0 0 24 24'><path d='M2.5 6.5l2 2L7.5 5M2.5 12.5l2 2L7.5 11M2.5 18.5l2 2L7.5 17'/><path d='M9 6.5h8v1.5H9V6.5zm0 6h8v1.5H9v-1.5zm0 6h8v1.5H9v-1.5z'/></svg>`
        },
        {
          text: "Alunos",
          route: "/students", 
          icon: `<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' fill='#ffffff' viewBox='0 0 24 24'><path d='M17 7H7v10h10V7zM9 9h6v6H9V9z' /><path d='M3 13h2v-2H3v2zm16-2v2h2v-2h-2zM11 3h2v2h-2V3zm0 16h2v2h-2v-2zM4.22 5.64l1.41 1.41 1.41-1.41-1.41-1.41L4.22 5.64zM17.95 18.36l1.41-1.41-1.41-1.41-1.41 1.41 1.41 1.41zM18.36 4.22l-1.41 1.41 1.41 1.41 1.41-1.41-1.41-1.41zM5.64 17.95l1.41-1.41-1.41-1.41-1.41 1.41 1.41 1.41z'/></svg>`
        },
      ]
    };
  },
  methods: {
    toggleSidebar() {
      this.collapsed = !this.collapsed;
    },
    navigateTo(route) {
      this.$router.push(route);
    },
    logout() {
      console.log('Logging out...');
	  Cookies.remove('user');
      this.$router.push('/login');
    }

  }
};
</script>

