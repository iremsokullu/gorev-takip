<template>
  <div class="auth">
    <h2>Giriş Yap</h2>
    <input type="email" v-model="email" placeholder="E-posta" />
    <input type="password" v-model="password" placeholder="Şifre" />
    <button @click="login">Giriş Yap</button>
    <p v-if="errorMessage">{{ errorMessage }}</p>
  </div>
</template>

<script>
import { auth } from '../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';

export default {
  data() {
    return {
      email: '',
      password: '',
      errorMessage: '',
    };
  },
  methods: {
    async login() {
      try {
        await signInWithEmailAndPassword(auth, this.email, this.password);
        this.$router.push('/home');
      } catch (error) {
        this.errorMessage = error.message;
      }
    },
  },
};
</script>