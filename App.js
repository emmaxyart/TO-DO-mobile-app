import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Alert,
  Modal,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';

const STORAGE_KEY = '@todo_tasks_v5';
const TRASH_KEY = '@todo_trash_v5';
const THEME_KEY = '@todo_theme_v5';

// Theme Definitions
const themes = {
  dark: {
    bg: '#0F0F0F',
    card: '#1A1A1A',
    text: '#FFFFFF',
    textSec: '#8B8B8B',
    border: '#262626',
    accent: '#6C5CE7',
    danger: '#FF4757',
    success: '#00B894',
    input: '#262626',
    modalOverlay: 'rgba(0,0,0,0.8)',
  },
  light: {
    bg: '#F5F7FA',
    card: '#FFFFFF',
    text: '#2D3436',
    textSec: '#636E72',
    border: '#E0E0E0',
    accent: '#6C5CE7',
    danger: '#FF4757',
    success: '#00B894',
    input: '#F0F2F5',
    modalOverlay: 'rgba(0,0,0,0.4)',
  },
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [trash, setTrash] = useState([]);
  const [filter, setFilter] = useState('all');
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Modals
  const [modalVisible, setModalVisible] = useState(false);
  const [trashModalVisible, setTrashModalVisible] = useState(false);

  // Form State
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date());
  const [taskStatus, setTaskStatus] = useState('pending');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const theme = isDarkMode ? themes.dark : themes.light;

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    saveData();
  }, [tasks, trash, isDarkMode]);

  useEffect(() => {
    if (modalVisible && !editingId) {
      if (filter === 'completed') {
        setTaskStatus('completed');
      } else {
        setTaskStatus('pending');
      }
    }
  }, [modalVisible, filter, editingId]);

  const loadData = async () => {
    try {
      const savedTasks = await AsyncStorage.getItem(STORAGE_KEY);
      const savedTrash = await AsyncStorage.getItem(TRASH_KEY);
      const savedTheme = await AsyncStorage.getItem(THEME_KEY);

      if (savedTasks) setTasks(JSON.parse(savedTasks));
      if (savedTrash) setTrash(JSON.parse(savedTrash));
      if (savedTheme !== null) setIsDarkMode(JSON.parse(savedTheme));
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const saveData = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      await AsyncStorage.setItem(TRASH_KEY, JSON.stringify(trash));
      await AsyncStorage.setItem(THEME_KEY, JSON.stringify(isDarkMode));
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const handleSaveTask = () => {
    if (title.trim() === '') {
      Alert.alert('Required', 'Please enter a task title.');
      return;
    }

    if (editingId) {
      // Update existing
      setTasks(tasks.map(t =>
        t.id === editingId
          ? {
            ...t,
            title: title.trim(),
            description: description.trim(),
            date: date.toISOString(),
            completed: taskStatus === 'completed',
          }
          : t
      ));
    } else {
      // Create New
      const newTask = {
        id: Date.now().toString(),
        title: title.trim(),
        description: description.trim(),
        date: date.toISOString(),
        completed: taskStatus === 'completed',
        createdAt: new Date().toISOString(),
      };
      setTasks([newTask, ...tasks]);
    }

    setModalVisible(false);
    resetForm();
  };

  const openEditModal = (task) => {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description);
    setDate(new Date(task.date));
    setTaskStatus(task.completed ? 'completed' : 'pending');
    setModalVisible(true);
  };

  const openNewTaskModal = () => {
    setEditingId(null);
    resetForm();
    setModalVisible(true);
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setDate(new Date());
    setTaskStatus('pending');
  };

  const toggleTask = (id) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const moveToTrash = (id) => {
    const taskToDelete = tasks.find((t) => t.id === id);
    if (taskToDelete) {
      const taskWithDeletedDate = { ...taskToDelete, deletedAt: new Date().toISOString() };
      setTrash([taskWithDeletedDate, ...trash]);
      setTasks(tasks.filter((t) => t.id !== id));
    }
  };

  const restoreFromTrash = (id) => {
    const taskToRestore = trash.find((t) => t.id === id);
    if (taskToRestore) {
      const { deletedAt, ...restoredTask } = taskToRestore;
      setTasks([restoredTask, ...tasks]);
      setTrash(trash.filter((t) => t.id !== id));
    }
  };

  const deletePermanently = (id) => {
    Alert.alert('Delete Permanently', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          setTrash(trash.filter((t) => t.id !== id));
        }
      }
    ]);
  };

  const formatDate = (isoString) => {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'pending') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[styles.headerTitle, { color: theme.text }]}>EmTask</Text>
            <Text style={[styles.headerSubtitle, { color: theme.textSec }]}>
              {tasks.filter(t => !t.completed).length} pending tasks
            </Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              style={[styles.iconBtn, { backgroundColor: theme.card }]}
              onPress={() => setIsDarkMode(!isDarkMode)}
            >
              <Ionicons name={isDarkMode ? "sunny" : "moon"} size={22} color={theme.text} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.iconBtn, { backgroundColor: theme.card }]}
              onPress={() => setTrashModalVisible(true)}
            >
              <Ionicons name="trash-outline" size={22} color={theme.text} />
              {trash.length > 0 && <View style={styles.badge} />}
            </TouchableOpacity>
          </View>
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterContainer}>
          {['all', 'pending', 'completed'].map((f) => (
            <TouchableOpacity
              key={f}
              style={[
                styles.filterTab,
                filter === f && { backgroundColor: theme.card }
              ]}
              onPress={() => setFilter(f)}
            >
              <Text style={[
                styles.filterText,
                { color: filter === f ? theme.accent : theme.textSec }
              ]}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Task List */}
      <FlatList
        data={filteredTasks}
        renderItem={({ item }) => (
          <TaskItem
            task={item}
            theme={theme}
            onToggle={() => toggleTask(item.id)}
            onEdit={() => openEditModal(item)}
            onDelete={() => moveToTrash(item.id)}
            formatDate={formatDate}
          />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="layers-outline" size={64} color={theme.textSec} />
            <Text style={[styles.emptyText, { color: theme.text }]}>No {filter} tasks</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.accent }]}
        onPress={openNewTaskModal}
      >
        <Ionicons name="add" size={32} color="#FFF" />
      </TouchableOpacity>

      {/* Create/Edit Task Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={[styles.modalOverlay, { backgroundColor: theme.modalOverlay }]}
        >
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                {editingId ? 'Edit Task ✏️' : 'New Task'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={theme.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.formContainer}>
              <Text style={[styles.label, { color: theme.textSec }]}>Title</Text>
              <TextInput
                style={[styles.input, { backgroundColor: theme.input, color: theme.text, borderColor: theme.border }]}
                placeholder="What needs to be done?"
                placeholderTextColor={theme.textSec}
                value={title}
                onChangeText={setTitle}
                autoFocus={!editingId}
              />

              <Text style={[styles.label, { color: theme.textSec }]}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea, { backgroundColor: theme.input, color: theme.text, borderColor: theme.border }]}
                placeholder="Add details..."
                placeholderTextColor={theme.textSec}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
              />

              <Text style={[styles.label, { color: theme.textSec }]}>Status</Text>
              <View style={[styles.statusContainer, { backgroundColor: theme.input, borderColor: theme.border }]}>
                <TouchableOpacity
                  style={[styles.statusOption, taskStatus === 'pending' && { backgroundColor: theme.card }]}
                  onPress={() => setTaskStatus('pending')}
                >
                  <Text style={[styles.statusText, { color: taskStatus === 'pending' ? theme.accent : theme.textSec }]}>Pending</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.statusOption, taskStatus === 'completed' && { backgroundColor: theme.card }]}
                  onPress={() => setTaskStatus('completed')}
                >
                  <Text style={[styles.statusText, { color: taskStatus === 'completed' ? theme.success : theme.textSec }]}>Completed</Text>
                </TouchableOpacity>
              </View>

              <Text style={[styles.label, { color: theme.textSec }]}>Due Date</Text>
              <View style={styles.dateTimeRow}>
                <TouchableOpacity
                  style={[styles.dateSelector, { flex: 1, backgroundColor: theme.input, borderColor: theme.border }]}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Ionicons name="calendar-outline" size={20} color={theme.accent} />
                  <Text style={[styles.dateText, { color: theme.text }]}>{date.toLocaleDateString()}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.dateSelector, { flex: 1, backgroundColor: theme.input, borderColor: theme.border }]}
                  onPress={() => setShowTimePicker(true)}
                >
                  <Ionicons name="time-outline" size={20} color={theme.accent} />
                  <Text style={[styles.dateText, { color: theme.text }]}>
                    {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </TouchableOpacity>
              </View>

              {showDatePicker && (
                <DateTimePicker
                  value={date}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={(event, selectedDate) => {
                    setShowDatePicker(false);
                    if (selectedDate) {
                      const newDate = new Date(date);
                      newDate.setFullYear(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
                      setDate(newDate);
                    }
                  }}
                  minimumDate={new Date()}
                />
              )}

              {showTimePicker && (
                <DateTimePicker
                  value={date}
                  mode="time"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={(event, selectedDate) => {
                    setShowTimePicker(false);
                    if (selectedDate) {
                      const newDate = new Date(date);
                      newDate.setHours(selectedDate.getHours(), selectedDate.getMinutes());
                      setDate(newDate);
                    }
                  }}
                />
              )}

              <TouchableOpacity
                style={[
                  styles.submitButton,
                  { backgroundColor: taskStatus === 'completed' ? theme.success : theme.accent }
                ]}
                onPress={handleSaveTask}
              >
                <Text style={styles.submitButtonText}>
                  {editingId ? 'Update Task' : (taskStatus === 'completed' ? 'Save as Completed' : 'Create Task')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Trash Modal */}
      <Modal
        animationType="slide"
        visible={trashModalVisible}
        presentationStyle="pageSheet"
        onRequestClose={() => setTrashModalVisible(false)}
      >
        <View style={[styles.trashContainer, { backgroundColor: theme.bg }]}>
          <View style={[styles.trashHeader, { borderBottomColor: theme.border }]}>
            <Text style={[styles.trashTitle, { color: theme.text }]}>Trash Bin</Text>
            <TouchableOpacity onPress={() => setTrashModalVisible(false)}>
              <Text style={[styles.doneText, { color: theme.accent }]}>Done</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={trash}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
            renderItem={({ item }) => (
              <View style={[styles.trashCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={styles.trashContent}>
                  <Text style={[styles.taskTitle, { color: theme.text }]}>{item.title}</Text>
                  <Text style={[styles.dateText, { color: theme.textSec }]}>Deleted: {formatDate(item.deletedAt)}</Text>
                </View>
                <View style={styles.trashActions}>
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: theme.accent + '20' }]}
                    onPress={() => restoreFromTrash(item.id)}
                  >
                    <Ionicons name="refresh" size={20} color={theme.accent} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: theme.danger + '20' }]}
                    onPress={() => deletePermanently(item.id)}
                  >
                    <Ionicons name="trash" size={20} color={theme.danger} />
                  </TouchableOpacity>
                </View>
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="trash-bin-outline" size={64} color={theme.textSec} />
                <Text style={[styles.emptyText, { color: theme.text }]}>Trash is empty</Text>
              </View>
            }
          />
        </View>
      </Modal>
    </View>
  );
}

const TaskItem = ({ task, theme, onToggle, onEdit, onDelete, formatDate }) => {
  const [scaleAnim] = useState(new Animated.Value(1));

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.98, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, friction: 3, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={[
      styles.taskItem,
      {
        backgroundColor: theme.card,
        borderColor: theme.border,
        transform: [{ scale: scaleAnim }]
      }
    ]}>
      {/* Click Content to Edit */}
      <TouchableOpacity
        style={styles.taskContent}
        onPress={onEdit}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.7}
      >
        <TouchableOpacity style={[
          styles.checkbox,
          { borderColor: theme.textSec },
          task.completed && { backgroundColor: theme.accent, borderColor: theme.accent }
        ]}
          onPress={onToggle} // Separate toggle hit area
          hitSlop={10}
        >
          {task.completed && <Ionicons name="checkmark" size={16} color="#FFF" />}
        </TouchableOpacity>

        <View style={styles.textWrapper}>
          <Text style={[
            styles.taskTitle,
            { color: theme.text },
            task.completed && { color: theme.textSec, textDecorationLine: 'line-through' }
          ]} numberOfLines={1}>
            {task.title}
          </Text>
          {task.description ? (
            <Text style={[styles.taskDesc, { color: theme.textSec }]} numberOfLines={1}>
              {task.description}
            </Text>
          ) : null}
          <View style={styles.metaRow}>
            <Ionicons name="calendar-outline" size={12} color={theme.textSec} />
            <Text style={[styles.taskDate, { color: theme.textSec }]}>{formatDate(task.date)}</Text>
          </View>
        </View>
      </TouchableOpacity>

      <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
        <Ionicons name="trash-outline" size={20} color={theme.textSec} />
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 50,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -1,
  },
  headerSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 4,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(120,120,128,0.1)',
    padding: 4,
    borderRadius: 16,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 12,
  },
  filterText: {
    fontWeight: '600',
    fontSize: 13,
  },
  badge: {
    position: 'absolute',
    top: 10,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF4757',
  },
  listContainer: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  taskItem: {
    borderRadius: 18,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  taskContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  textWrapper: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  taskDesc: {
    fontSize: 13,
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  taskDate: {
    fontSize: 12,
  },
  deleteButton: {
    padding: 8,
    marginLeft: 8,
  },
  fab: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  // Modal & Form
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 24,
    paddingTop: 20,
    minHeight: '75%',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '800',
  },
  formContainer: {
    gap: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderRadius: 14,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  statusContainer: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 14,
    borderWidth: 1,
  },
  statusOption: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 11,
  },
  statusText: {
    fontWeight: '600',
    fontSize: 14,
  },
  dateTimeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '500',
  },
  submitButton: {
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 16,
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  // Trash
  trashContainer: {
    flex: 1,
    paddingTop: 20,
  },
  trashHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
  },
  trashTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  doneText: {
    fontSize: 16,
    fontWeight: '600',
  },
  trashCard: {
    borderRadius: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
  },
  trashContent: {
    flex: 1,
  },
  trashActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
