import { createRouter, createWebHistory } from 'vue-router';
import Register from '../views/Register.vue';
import Login from '../views/Login.vue';
import Home from '../views/Home.vue';

const routes = [
  { path: '/', redirect: '/home' },  // login yerine home'ya yönlendir
  { path: '/register', component: Register },
  { path: '/login', component: Login },
  { path: '/home', component: Home },
];


const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;