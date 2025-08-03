<template>
  <div>
    
    <!-- Kullanıcı Giriş Yapmamışsa -->
    <div v-if="!user" class="auth-container">
      <div v-if="authMode === 'login'">
        <h2 class="auth-title">Giriş Yap</h2>
        <input class="auth-input" v-model="email" placeholder="E-posta" />
        <input class="auth-input" v-model="password" type="password" placeholder="Şifre" />
        <div class="auth-buttons">
          <button class="auth-button login" @click="login">Giriş Yap👍🏻</button>
        </div>
        <p class="auth-switch-text">
  Hesabınız yok mu? 
  <a href="#" class="auth-switch-link" @click.prevent="authMode = 'register'">Kayıt Ol☑️</a>
</p>

      </div>

      <div v-else>
        <h2 class="auth-title">Kayıt Ol</h2>
        <input class="auth-input" v-model="email" placeholder="E-posta" />
        <input class="auth-input" v-model="password" type="password" placeholder="Şifre" />
        <div class="auth-buttons">
          <button class="auth-button register" @click="register">Kayıt Ol</button>
        </div>
        <p class="auth-switch-text">Zaten hesabınız var mı? <a href="#" class="auth-switch-link" @click.prevent="authMode = 'login'">Giriş Yap</a></p>

      </div>
    </div>

    <!-- Kullanıcı Giriş Yapmışsa -->
    <div v-else>
      <div class="header-bar">
        <h2 class="welcome-message">Merhaba {{ user.email }}</h2>
      </div>

      <!-- Filtreleme -->
      <div class="filter-section">
        <label for="filter">Filtre:</label>
        <select v-model="filterStatus" id="filter">
          <option value="all">Hepsi</option>
          <option value="completed">Tamamlananlar</option>
          <option value="pending">Tamamlanmayanlar</option>
        </select>
      </div>

      <!-- Yeni Görev Ekleme -->
      <input v-model="newTask" class="task-input" placeholder="Yeni görev" />
      <select v-model="newPriority" class="task-select">
        <option disabled value="">Öncelik Seç</option>
        <option value="Yüksek">Yüksek</option>
        <option value="Orta">Orta</option>
        <option value="Düşük">Düşük</option>
      </select>
      <input type="date" v-model="newDate" />
      <button class="task-button" @click="addTask">Ekle➕</button>

      <!-- Bugünkü Görevler -->
      <h3>GÖREVLER🗒️✏️</h3>

      <div class="progress-container" v-if="tasks.length > 0">
  <div class="progress-bar" :style="{ width: dailyProgress + '%', backgroundColor: dailyProgress === 100 ? '#4caf50' : '#2196f3' }"></div>
  <p class="progress-text">{{ dailyProgress }}% tamamlandı</p>
</div>


      <ul>
        <li v-for="task in dailyTasks" :key="task.id">{{ task.text }}</li>
      </ul>

      <!-- Görev Listesi -->
      <transition-group name="fade" tag="ul">
  <li v-for="task in filteredTasks" :key="task.id">
    <input type="checkbox" v-model="task.completed" @change="toggleComplete(task)" />
    <span>
      {{ task.text }} ({{ task.priority }})  
      - {{ formatDate(task.dueDate) }}
    </span>
    <button class="delete-btn" @click="deleteTask(task.id)">×</button>
  </li>
</transition-group>
   <footer class="footer">
        <div class="footer-content">
          <p><strong>Görev Takip Uygulaması</strong> ile işlerinizi kolayca organize edin, önceliklendirin ve zamanında tamamlayın.</p>
          <p>İletişim: <a href="mailto:goreviletisim@gmail.com">gorevtakip@gmail.com</a> | Telefon: <a href="tel:+905339803453">0533 980 34 53</a></p>
          <div class="legal-links">
            <a href="#">Gizlilik Politikası</a> | <a href="#">Kullanım Koşulları</a> | <a href="#">Yardım Merkezi</a>
          </div>
          <p class="copyright">© 2025 Görev Takip Uygulaması. Tüm hakları saklıdır.</p>
        </div>
      </footer>

    </div>
  </div>
</template>


<script setup>
import { ref, computed, onMounted, watchEffect  } from 'vue';
import { auth, db } from '../firebase'; // doğru yol olduğuna emin ol
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from 'firebase/auth';
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
  query,
  where,
} from 'firebase/firestore';

function formatDate(date) {
  if (!date) return '';

  // Firestore Timestamp ise .toDate() ile çevir
  const d = date.toDate ? date.toDate() : new Date(date);

  return d.toLocaleDateString('tr-TR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}


// Auth state
const email = ref('');
const password = ref('');
const user = ref(null);
const newDate = ref('');
const authMode = ref("login"); // Giriş / Kayıt modu


// Task state
const newTask = ref('');
const newPriority = ref('');
const tasks = ref([]);
const filterStatus = ref('all');


const dailyProgress = computed(() => {
  if (tasks.value.length === 0) return 0;
  const completedCount = tasks.value.filter(task => task.completed).length;
  return Math.round((completedCount / tasks.value.length) * 100);
});



// Kayıt Ol
const register = async () => {
  try {
    const result = await createUserWithEmailAndPassword(auth, email.value, password.value);
    user.value = result.user;
    fetchTasks();
  } catch (err) {
    alert(err.message);
  }
};

// Giriş Yap
const login = async () => {
  try {
    const result = await signInWithEmailAndPassword(auth, email.value, password.value);
    user.value = result.user;
    fetchTasks();
  } catch (err) {
    alert(err.message);
  }
};

// Çıkış Yap
const logout = async () => {
  await signOut(auth);
  user.value = null;
  tasks.value = [];
};

// Görevleri Çek
const fetchTasks = async () => {
  if (!user.value) return;
  const q = query(collection(db, 'tasks'), where('userId', '==', user.value.uid));
  const querySnapshot = await getDocs(q);
  tasks.value = querySnapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      createdAt: data.createdAt ? data.createdAt.toDate() : new Date(0) // Timestamp ise JS Date'e çevir
    }
  });
};


// Görev Ekle
const addTask = async () => {
  if (!newTask.value || !newPriority.value || !newDate.value) {
    alert("Tüm alanları doldurun.");
    return;
  }

    const task = {
    text: newTask.value,
    priority: newPriority.value,
    completed: false,
    userId: user.value.uid,
    createdAt: new Date(), // şu anki tarih
    dueDate: new Date(newDate.value) // seçilen görev tarihi
  };

 
const docRef = await addDoc(collection(db, 'tasks'), task);
  tasks.value.push({ ...task, id: docRef.id });

  newTask.value = '';
  newPriority.value = '';
  newDate.value = '';
};
const dailyTasks = computed(() => {
  const today = new Date().toISOString().split('T')[0];
  return tasks.value.filter(task =>
    task.dueDate?.toDate?.().toISOString().startsWith(today)
  );
});

// Görev Tamamlandı
const toggleComplete = async (task) => {
  const taskRef = doc(db, 'tasks', task.id);
  await updateDoc(taskRef, {
    completed: task.completed
  });
};

// Görev Sil
const deleteTask = async (id) => {
  await deleteDoc(doc(db, 'tasks', id));
  tasks.value = tasks.value.filter(t => t.id !== id);
};

// Filtrelenmiş Görevler
const filteredTasks = computed(() => {
  if (filterStatus.value === 'completed') {
    return tasks.value.filter(task => task.completed);
  } else if (filterStatus.value === 'pending') {
    return tasks.value.filter(task => !task.completed);
  }
  return tasks.value;
});

const sortedTasks = computed(() => {
  return [...filteredTasks.value].sort((a, b) => {
    // Önceliğe göre azalan sıralama
    return priorityOrder[b.priority] - priorityOrder[a.priority];
  });
});


watchEffect(() => {
  console.log("Bugünkü görevler:", dailyTasks.value); // <- Buraya ekliyorsun

  if (Notification.permission === "granted" && dailyTasks.value.length > 0) {
    const task = dailyTasks.value[0];
    new Notification("Bugünkü Görev", {
      body: task.text
    });
  }
});


// Auth durumu takip
onMounted(() => {
  console.log('onMounted çalıştı');
  onAuthStateChanged(auth, (currentUser) => {
    user.value = currentUser;
    console.log('Current user:', user.value);
    if (user.value) {
      fetchTasks();
    }
  });
});

onMounted(() => {
  if (Notification.permission !== "granted") {
    Notification.requestPermission();
  }
});



</script>
<style scoped>

.delete-btn {
  background: transparent;
  border: none;
  color: #e91e63; /* Pembe ton */
  font-weight: bold;
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0 6px;
  line-height: 1;
  user-select: none;
  transition: color 0.2s ease;
}

.delete-btn:hover {
  color: #ad1457; /* Daha koyu pembe */
}


.auth-container {
  max-width: 400px;
  margin: 0 auto;
  padding: 30px;
  border: 2px solid #e91e63;
  border-radius: 15px;
  text-align: center;
  background-color: #fce4ec;
}

.auth-input {
  width: 100%;
  padding: 12px;
  font-size: 1.1rem;
  margin-bottom: 15px;
  border-radius: 8px;
  border: 1px solid #ccc;
}

.auth-buttons {
  display: flex;
  justify-content: center;
  gap: 15px;
}

.auth-button {
  padding: 10px 20px;
  font-size: 1.1rem;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: 0.3s;
}

.auth-button.login {
  background-color: #1976d2;
  color: white;
}

.auth-button.register {
  background-color: #e91e63;
  color: white;
}

.auth-button:hover {
  opacity: 0.85;
}
.auth-title {
  color: #4a148c; /* koyu mor */
  font-size: 1.8rem;
  font-weight: bold;
  margin-bottom: 20px;
}
.task-input {
  font-size: 1.2rem;
  padding: 10px;
  width: 250px;
  margin: 5px;
  border-radius: 8px;
  border: 1px solid #ccc;
}

.task-select {
  font-size: 1.2rem;
  padding: 10px;
  margin: 5px;
  border-radius: 8px;
  border: 1px solid #ccc;
}

.task-button {
  font-size: 1.1rem;
  padding: 10px 20px;
  margin: 5px;
  background-color: #e91e63;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: bold;
}

.task-button:hover {
  background-color: #c2185b;
}

.welcome-message {
  background-color: #e91e63;
  color: white;
  padding: 10px 20px;
  border-radius: 12px;
  display: inline-block;
  user-select: none;
  font-weight: 600;
  font-size: 2rem; /* büyütüldü */
  margin-bottom: 10px;
}

.logout-button {
  font-size: 1rem;
  padding: 8px 16px;
  background-color: #2196f3; /* Mavi */
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: bold;
  cursor: pointer;
  transition: 0.2s;
}

.logout-button:hover {
  background-color: #1976d2; /* Daha koyu mavi */
}


.filter-section {
  margin: 15px 0;
  font-size: 1.2rem;
}

.filter-section select {
  font-size: 1.2rem;
  padding: 8px 12px;
  border-radius: 8px;
  margin-left: 10px;
}

.auth-switch-text {
  margin-top: 12px;
  font-size: 14px;
  color: #333;
  text-align: center;
}

.auth-switch-link {
  color: #e91e63; /* pembe tonu */
  font-weight: bold;
  margin-left: 6px;
  cursor: pointer;
  transition: 0.3s;
}

.auth-switch-link:hover {
  color: #ad1457;
  text-decoration: underline;
}
.progress-container {
  width: 100%;
  background-color: #ddd;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 10px;
}

.progress-bar {
  height: 20px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 14px;
  text-align: center;
  margin-top: 4px;
  font-weight: bold;
  color: #333;
}
.fade-enter-active, .fade-leave-active {
  transition: all 0.4s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
.footer {
  width: 100%;
  background-color: #e91e63; /* Açık pembe arka plan */
  border-top: 3px solid #ad1457; /* Koyu pembe üst çizgi */
  color: white;
  font-weight: 600;
  font-size: 1rem;
  padding: 10px 0; /* İnce yükseklik */
  box-sizing: border-box;
  text-align: center;
  user-select: none;
  position: relative; /* Sayfa akışında doğal */
  display: flex;
  justify-content: center;
  gap: 60px; /* İletişim ve telefon arası boşluk */
  flex-wrap: wrap; /* Küçük ekranlarda alt satıra geçer */
  font-family: Arial, sans-serif;
}

.footer p {
  margin: 0;
  padding: 0 10px;
}

.footer a {
  color: #fff;
  text-decoration: underline;
  transition: color 0.3s ease;
}

.footer a:hover {
  color: #ad1457;
}




</style>
