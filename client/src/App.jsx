import { useState, useEffect } from 'react';

import { getTasks, deleteTask } from './services/tasks.service';

import { TaskForm } from './components/TaskForm';
import { TaskList } from './components/TaskList';
import { TaskItem } from './components/TaskItem';

import styles from './App.module.css';
import './App.css';

function App() {
  const [task, setTask] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    async function loadTasks() {
      try {
        setLoading(true);
        const tasks = await getTasks(debouncedSearch || undefined);
        setTasks(tasks);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }
    loadTasks();
  }, [debouncedSearch]);

  if (error) {
    return <div>Error: {error}</div>;
  }

  const handleDelete = async (id) => {
    try {
      await deleteTask(id);
      setTasks(prevTasks => prevTasks.filter(t => t.id !== id));
    }
    catch (error) {
      console.error(error);
    }
  };

  const handleEdit = async (id) => {
    setTask(tasks.find(t => t.id === id));
  };

  const handleCancel = () => {
    setTask(null);
  };

  return (
    <>
      <h1 className={styles.title}>My awesome todo list</h1>

      <TaskForm key={task?.id} task={task} setTasks={setTasks} />

      <input
        className={styles.search}
        type="search"
        placeholder="Rechercher par titre..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <div className={styles.empty}>Chargement...</div>
      ) : tasks.length === 0 ? (
        <div className={styles.empty}>Aucune tâche trouvée.</div>
      ) : (
        <TaskList>
          {tasks.map((task) => (
            <TaskItem key={task.id} task={task} onEdit={handleEdit} onDelete={handleDelete} onCancel={handleCancel} />
          ))}
        </TaskList>
      )}
    </>
  )
}

export default App
