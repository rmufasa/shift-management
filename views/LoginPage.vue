<template>
	<ThePopUp v-if="showPopUp" :message="successMessage" />

    <div class="margin-right"></div>
    <div class="margin-left"></div>

    <div class="login-container">
  
      <div class="login-box">

        <div class="logo-login"></div>
  
        <!-- ID Field -->
        <div class="input-group">
            <label for="user-id">Email</label>
            <div class="input-box">
                <input type="text" id="id" v-model="login.email" placeholder="Type your email..." required />
            </div>
        </div>
  
        <!-- Password Field -->
        <div class="input-group">
            <label for="password">Password</label>
            <div class="input-box">
                <input type="password" id="password" v-model="login.password" placeholder="Type your password..." required />
            </div>
        </div>
  
        <!-- Error Message -->
        <span v-if="errorMessage" class="error-msg">
            {{ errorMessage }}</span>
  
        <!-- Confirm Button -->
        <TheButton @click="handleLogin">Confirmar</TheButton>
      </div>
    </div>
</template>
  
<script>
import TheButton from './components/TheButton.vue';
import ThePopUp from './components/ThePopUp.vue';
import { getUser } from './../src/api.js'; 
import Cookies from 'js-cookie';

export default {
    data() {
        return {
			login: {
				email:"",
				password:""
			},
			errorMessage: '',
			successMessage: '',
			showPopUp: false,
        };
    },
    components: {
        TheButton,
		ThePopUp
    },
    methods: {
		async handleLogin() {
			try {
				const user = await getUser( this.login.email, this.login.password );

				Cookies.set( 'user', JSON.stringify( user ), { expires: 7 } );

				this.successMessage = user.role === 'director'
					? `Welcome, Director ${ user.name }!`
					: `Welcome, ${ user.name }!`;

				this.showPopUp = true;

				setTimeout( () => {
					this.showPopUp = false;
					this.$router.push( user.role === 'director' ? '/directorhome' : '/studenthome' );
				}, 2500 );

			} catch ( error ) {
				this.errorMessage = error;
			}
		}
    },
};
</script>