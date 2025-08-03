<template>
  <div>
    <h1>Todo List</h1>
    
    <input v-model="newTask" @keyup.enter="addTask" placeholder="Yeni görev ekle" />
    <button @click="addTask">Ekle</button>
    
    <ul>
      <li v-for="(task, index) in tasks" :key="index">
        {{ task }}
        <button @click="removeTask(index)">Sil</button>
      </li>
    </ul>
  </div>
</template>

<script>
export default {
  data() {
    return {
      newTask: '',
      tasks: []
    }
  },
  methods: {
    addTask() {
      if(this.newTask.trim() !== '') {
        this.tasks.push(this.newTask.trim());
        this.newTask = '';
      }
    },
    removeTask(index) {
      this.tasks.splice(index, 1);
    }
  }
}
</script>

<style scoped>
input {
  padding: 8px;
  margin-right: 8px;
}
button {
  padding: 6px 12px;
  cursor: pointer;
}
li {
  margin: 8px 0;
}
</style>