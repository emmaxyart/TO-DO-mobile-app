# EmTask 📝

EmTask is a beautiful, modern to-do list application built with React Native and Expo. It features a premium design with support for both Light & Dark modes, advanced task filtering, robust data safety, and smart reminders.

## ✨ Features

### Premium Efficiency
- ✏️ **Edit & Update** - Tap any task to modify its details, date, or status instantly
- 🔔 **Smart Reminders** - Set a due date and time, and EmTask will notify you locally when it's time
- 🌗 **Light & Dark Mode** - Seamlessly switch themes to match your preference or environment
- 🔍 **Smart Filters** - Quickly focus on **All**, **Pending**, or **Completed** tasks
- ✅ **Rich Task Details** - Add titles, detailed descriptions, and precise due dates/times
- 🗑️ **Trash Bin & Restore** - Safely recover deleted tasks from a dedicated Trash Bin
- 💾 **Auto-Save** - Everything is persisted instantly using AsyncStorage

### Modern Design
- 🎨 **Adaptive UI** - Interfaces that look great in both dark and light themes using a curated color system
- 💅 **Vector Icons** - High-quality Ionicons for a polished look
- 📱 **Smooth Animations** - Tactile feedback on interactions
- 🧩 **Modal Workflows** - Distraction-free creation and management interfaces

## 🚀 Getting Started

### Installation

1. Navigate to the project directory:
```bash
cd modern-todo-app
```

2. Install dependencies:
```bash
npm install
```

3. Start the app:
```bash
npm start
```

## 📱 How to Use

### Creating & Editing
- **Create**: Tap the **+** button.
- **Edit**: Tap anywhere on a task card (except the checkbox) to open the **Edit Modal**.
- **Complete**: Tap the checkbox to toggle status.

### Reminders
- When creating or editing a task, set a **Due Date** and **Time**.
- A notification will automatically fire on your device at that time!

### Filtering & Context
- **Tabs**: Switch between `All`, `Pending`, and `Completed` tabs.
- The "New Task" button automatically respects your current tab (e.g., adding to "Completed" if you are on that tab).

### Restoring Context
- Tap the **Trash Icon** in the top header.
- View all deleted tasks.
- Tap **Restore** (Refresh icon) to bring a task back.
- Tap **Delete Forever** (Red Trash) to permanently remove it.

---

### Best Practices Implemented
- **Immutability**: React state concepts followed for all data updates.
- **Theme Hooks**: Dynamic styling system based on state.
- **Data Safety**: "Soft Delete" pattern allows full recovery of mistakes.
- **Local Notifications**: Integrated with system permissions for reliable alerts.
