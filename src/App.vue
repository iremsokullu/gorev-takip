<template>
  <div id="app" :data-theme="theme">
    <header class="app-header">
  <div class="header-left">
    <img src="/logo.png" alt="Uygulama Logosu" class="app-logo" />
    <h1 class="app-title">Görev Takip Uygulaması</h1>
  </div>

  <div class="header-right">
    <button v-if="user" class="logout-button" @click="logout">Çıkış Yap🚪</button>
    <button class="theme-toggle" @click="toggleTheme">
      {{ theme === 'dark' ? 'Açık Mod' : 'Koyu Mod' }}
    </button>
  </div>
</header>


    <router-view />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

// Firebase auth importları
import { auth } from './firebase'  // senin firebase config yolun
import { onAuthStateChanged, signOut } from 'firebase/auth';

const theme = ref('light');
const user = ref(null);  // kullanıcı durumu

const toggleTheme = () => {
  theme.value = theme.value === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', theme.value);
  localStorage.setItem('theme', theme.value);
};

// Çıkış yap fonksiyonu
const logout = async () => {
  try {
    await signOut(auth);
    user.value = null;
  } catch (error) {
    alert('Çıkış yaparken hata oluştu: ' + error.message);
  }
};

onMounted(() => {
  // Tema ayarları
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) {
    theme.value = savedTheme;
  } else {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    theme.value = prefersDark ? 'dark' : 'light';
  }
  document.documentElement.setAttribute('data-theme', theme.value);

  // Firebase Auth durumunu dinle
  onAuthStateChanged(auth, (currentUser) => {
    user.value = currentUser;
  });
});
</script>


<style>
/* Temalar için değişkenler */
:root {
  --bg-color: #ffffff;
  --text-color: #213547;
  --header-bg: #e91e63; /* pembe */
}

[data-theme="dark"] {
  --bg-color: #242424;
  --text-color: rgba(255, 255, 255, 0.87);
  --header-bg: #c2185b; /* koyu pembe/mor */
}

/* Genel gövde stilleri */
body {
  background-color: var(--bg-color);
  color: var(--text-color);
  transition: background-color 0.3s ease, color 0.3s ease;
}

/* Header arka planı tema değişkeni */
.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: space-between; /* ortadan iki uca ayır */
  padding: 20px 40px;
  background-color: var(--header-bg);
  z-index: 1000;
  box-sizing: border-box;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
  height: 100px;
}
.header-left {
  display: flex;
  align-items: center;
  gap: 15px;
}


/* Logo */
.app-logo {
  height: 40px;
  width: auto;
  display: block;
}

/* Başlık */
.app-title {
  font-weight: 700;
  font-size: 2.8rem;
  color: white;
  margin: 0;
  user-select: none;
  line-height: 1.2;
}

/* İçerik header altından başlasın */
#app {
  padding-top: 110px;
}

/* Tema değiştirme butonu */
.theme-toggle {
  margin-left: 20px;
  padding: 6px 12px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  background-color: white;
  color: #e91e63;
  font-weight: 600;
  transition: background-color 0.3s ease, color 0.3s ease;
}

.theme-toggle:hover {
  background-color: #fce4ec;
}
</style>
