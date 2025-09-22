<template>
    <article class="task-card">
        <section class="task-header">
           <p class="task-title">{{ task.title }}</p>
           <div class="task-actions">
               <button class="edit-button" @click="editTask">Edit</button>
               <button class="delete-button" @click="showDeleteConfirmation">Delete</button>
           </div>
        </section>
        <section>
            <span>{{ task.description }}</span>
        </section>
        
        <!-- Delete Confirmation Dialog -->
        <dialog ref="deleteDialog" class="delete-confirmation-dialog" @close="cancelDelete">
            <div class="dialog-content">
                <h3>Confirm Deletion</h3>
                <p>Are you sure you want to delete the task "{{ task.title }}"?</p>
                <p class="warning-text">This action cannot be undone.</p>
                <div class="dialog-buttons">
                    <button class="confirm-button" @click="confirmDelete">Yes, Delete</button>
                    <button class="cancel-button" @click="cancelDelete">Cancel</button>
                </div>
            </div>
        </dialog>

        <!-- Edit Task Dialog -->
        <dialog ref="editDialog" class="dialog-box" @close="cancelEdit">
            <div class="dialog-header">
                <h2>Edit Task</h2>
            </div>
            <TaskForm :task="task" @submit="submitEdit" @canceled="cancelEdit"></TaskForm>
        </dialog>
    </article>
</template>
<script>
import TaskForm from '@/components/TaskForm.vue';
import { api } from '@/api/auth';

export default {
    props: {
        task: {},
    },

    components: {
        TaskForm
    },

    methods: {
        editTask() {
            this.$refs.editDialog.showModal();
        },

        async submitEdit(updatedTask) {
            try {
                await api.put(`${import.meta.env.VITE_API_URL}/tasks/${this.task.id}`, updatedTask);
                this.$refs.editDialog.close();
                this.$emit('refresh'); // Refresh the task list
            } catch (err) {
                console.error('Error updating task:', err);
                // Could add error handling/notification here
            }
        },

        cancelEdit() {
            this.$refs.editDialog.close();
        },

        showDeleteConfirmation() {
            this.$refs.deleteDialog.showModal();
        },

        confirmDelete() {
            this.$refs.deleteDialog.close();
            this.$emit('delete', this.task.id);
        },

        cancelDelete() {
            this.$refs.deleteDialog.close();
        }
    }
}
</script>
<style>
    .task-card {
        display: flex;
        flex-direction: column;
        background-color: hsla(194, 74%, 69%, 0.3);
        padding: .5rem;
        margin: .25rem;
        border-radius: 10px;
        border: 1px solid rgba(85, 85, 200, 0.787);
        max-height: 300px;
        overflow: auto;
    }

    .task-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 1rem;
        margin-bottom: 0.5rem;
    }

    .task-actions {
        display: flex;
        gap: 0.5rem;
        flex-shrink: 0;
    }

    .task-description {
        text-overflow: ellipsis;
    }

    .task-title {
        font-weight: bold;
        margin: 0;
        flex-grow: 1;
        word-wrap: break-word;
    }

    .edit-button {
        background-color: #3b82f6;
        color: #fff; 
        border: none; 
        border-radius: 5px; 
        cursor: pointer; 
        padding: 0.25rem 0.5rem;
        font-size: 0.8rem;
    }

    .edit-button:hover {
        background-color: #2563eb;
    }

    .delete-button {
        background-color: #ff4d4d;
        color: #fff; 
        border: none; 
        border-radius: 5px; 
        cursor: pointer; 
        padding: 0.25rem 0.5rem;
        font-size: 0.8rem;
    }

    .delete-button:hover {
        background-color: #e60000; /* Darker red background color on hover */
    }

    /* Delete Confirmation Dialog Styles */
    .delete-confirmation-dialog {
        border: none;
        border-radius: 10px;
        padding: 0;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        max-width: 400px;
        width: 90%;
    }

    .delete-confirmation-dialog::backdrop {
        background-color: rgba(0, 0, 0, 0.5);
    }

    .dialog-content {
        padding: 1.5rem;
        text-align: center;
    }

    .dialog-content h3 {
        margin: 0 0 1rem 0;
        color: #dc2626;
        font-size: 1.2rem;
    }

    .dialog-content p {
        margin: 0.5rem 0;
        color: #374151;
    }

    .warning-text {
        color: #dc2626;
        font-weight: bold;
        font-size: 0.9rem;
    }

    .dialog-buttons {
        display: flex;
        gap: 1rem;
        justify-content: center;
        margin-top: 1.5rem;
    }

    .confirm-button {
        background-color: #dc2626;
        color: white;
        border: none;
        padding: 0.5rem 1rem;
        border-radius: 5px;
        cursor: pointer;
        font-weight: bold;
    }

    .confirm-button:hover {
        background-color: #b91c1c;
    }

    .cancel-button {
        background-color: #6b7280;
        color: white;
        border: none;
        padding: 0.5rem 1rem;
        border-radius: 5px;
        cursor: pointer;
    }

    .cancel-button:hover {
        background-color: #4b5563;
    }

    /* Edit Dialog Styles */
    .dialog-box {
        border: none;
        border-radius: 10px;
        padding: 0;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        max-width: 500px;
        width: 90%;
    }

    .dialog-box::backdrop {
        background-color: rgba(0, 0, 0, 0.5);
    }

    .dialog-header {
        background-color: #f3f4f6;
        padding: 1rem;
        border-radius: 10px 10px 0 0;
        border-bottom: 1px solid #e5e7eb;
    }

    .dialog-header h2 {
        margin: 0;
        color: #374151;
        font-size: 1.2rem;
    }
</style>