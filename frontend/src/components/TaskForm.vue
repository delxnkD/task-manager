<template>
    <div>
        <form @submit.prevent.stop="submit">
            <div class="dialog-content">
                <label for="title"></label>
                <input type="text" name="title" placeholder="Title ... " v-model="title">
                <label for="status"></label>
                <select name="status" id="status" v-model="status">
                    <option value="open">Open</option>
                    <option value="in progress">In Progress</option>
                    <option value="done">Done</option>
                </select>
                <label for="description"></label>
                <textarea name="description" id="description" cols="30" rows="10" v-model="description"></textarea>
            </div>
            <div id="footer" class="dialog-footer">
                <button type="submit" style="margin-right: 1rem;">OK</button>
                <button type="reset" @click="cancel">Cancel</button>
            </div>
        </form>
    </div>
</template>
<script>
export default {
    data() {
        return {
            title: this.task ? this.task.title : '',
            description: this.task ? this.task.description : '',
            status: this.task ? this.task.status : 'open'
        }
    },

    props: {
        task: {}
    },

    methods: {
        submit() {
            if (this.title.length < 4 ) {
                return;
            }
            this.$emit('submit', { title: this.title, description: this.description, status: this.status});
            this.resetValues();
        },

        cancel() {
            this.resetValues();
            this.$emit('canceled');
        },

        resetValues() {
            this.title = this.task?.title;
            this.description = this.task?.description;
            this.status = this.task?.status;
        }
    },
    
}
</script>

<style scoped>
.dialog-content {
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.dialog-content input,
.dialog-content select,
.dialog-content textarea {
    padding: 0.75rem;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    font-size: 1rem;
    font-family: inherit;
    transition: border-color 0.2s ease-in-out;
}

.dialog-content input:focus,
.dialog-content select:focus,
.dialog-content textarea:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.dialog-content textarea {
    resize: vertical;
    min-height: 100px;
}

.dialog-footer {
    padding: 1rem 1.5rem;
    border-top: 1px solid #e5e7eb;
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
    background-color: #f9fafb;
    border-radius: 0 0 10px 10px;
}

.dialog-footer button {
    padding: 0.5rem 1rem;
    border: none;
    border-radius: 6px;
    font-size: 0.9rem;
    cursor: pointer;
    transition: background-color 0.2s ease-in-out;
}

.dialog-footer button[type="submit"] {
    background-color: #3b82f6;
    color: white;
}

.dialog-footer button[type="submit"]:hover {
    background-color: #2563eb;
}

.dialog-footer button[type="reset"] {
    background-color: #6b7280;
    color: white;
}

.dialog-footer button[type="reset"]:hover {
    background-color: #4b5563;
}
</style>