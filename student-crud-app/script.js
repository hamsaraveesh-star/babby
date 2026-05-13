// --- SUPABASE CONFIGURATION ---
// PASTE YOUR SUPABASE PROJECT DETAILS HERE
const SUPABASE_URL = 'https://tnsrmjatzynapyqvjjit.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRuc3JtamF0enluYXB5cXZqaml0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcyOTQ1MTYsImV4cCI6MjA5Mjg3MDUxNn0.0KzgdD6rqVYz3jO91uTmvG41G0B8goT9RZIXtrRO4UU';

// Initialize Supabase Client
const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// --- DOM ELEMENTS ---
const studentForm = document.getElementById('student-form');
const studentList = document.getElementById('student-list');
const submitBtn = document.getElementById('submit-btn');
const recordIdInput = document.getElementById('record-id');
const notification = document.getElementById('notification');

// --- APP STATE ---
let isEditing = false;

// --- FUNCTIONS ---

// 1. Show Status Message
function showStatus(message, type = 'success') {
    notification.textContent = message;
    notification.className = `status-msg show status-${type}`;

    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// 2. Fetch all students
async function fetchStudents() {
    try {
        const { data, error } = await _supabase
            .from('students')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        renderStudents(data);
    } catch (err) {
        console.error('Error fetching data:', err.message);
        showStatus('Failed to load student data', 'error');
    }
}

// 3. Render students to table
function renderStudents(students) {
    studentList.innerHTML = '';

    if (students.length === 0) {
        studentList.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #94a3b8; padding: 2rem;">No records found.</td></tr>';
        return;
    }

    students.forEach(student => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.student_id}</td>
            <td style="font-weight: 600;">${student.full_name}</td>
            <td>${student.email}</td>
            <td>${student.course}</td>
            <td>${student.semester}</td>
            <td>
                <div class="actions">
                    <button class="btn-edit" onclick="handleEdit('${student.id}')">Edit</button>
                    <button class="btn-delete" onclick="handleDelete('${student.id}')">Delete</button>
                </div>
            </td>
        `;
        studentList.appendChild(row);
    });
}

// 4. Handle Form Submission (Create or Update)
studentForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = {
        student_id: document.getElementById('student_id').value,
        full_name: document.getElementById('full_name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        course: document.getElementById('course').value,
        semester: document.getElementById('semester').value,
        address: document.getElementById('address').value
    };

    try {
        submitBtn.disabled = true;
        submitBtn.innerText = 'Processing...';

        if (isEditing) {
            // Update Existing Record
            const recordId = recordIdInput.value;
            const { error } = await _supabase
                .from('students')
                .update(formData)
                .eq('id', recordId);

            if (error) throw error;
            showStatus('Student record updated successfully!');
        } else {
            // Create New Record
            const { error } = await _supabase
                .from('students')
                .insert([formData]);

            if (error) throw error;
            showStatus('New student added successfully!');
        }

        resetForm();
        fetchStudents();
    } catch (err) {
        console.error('Error saving data:', err.message);
        showStatus('Error: ' + err.message, 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerText = isEditing ? 'Update Student Record' : 'Add Student Record';
    }
});

// 5. Handle Edit Click
window.handleEdit = async (id) => {
    try {
        const { data, error } = await _supabase
            .from('students')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;

        // Populate Form
        document.getElementById('student_id').value = data.student_id;
        document.getElementById('full_name').value = data.full_name;
        document.getElementById('email').value = data.email;
        document.getElementById('phone').value = data.phone;
        document.getElementById('course').value = data.course;
        document.getElementById('semester').value = data.semester;
        document.getElementById('address').value = data.address;

        // Setup State
        recordIdInput.value = data.id;
        isEditing = true;
        submitBtn.innerText = 'Update Student Record';
        submitBtn.classList.add('editing');

        // Scroll to form
        window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (err) {
        console.error('Error fetching student:', err.message);
        showStatus('Error loading record', 'error');
    }
};

// 6. Handle Delete Click
window.handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this record?')) return;

    try {
        const { error } = await _supabase
            .from('students')
            .delete()
            .eq('id', id);

        if (error) throw error;
        showStatus('Record deleted successfully');
        fetchStudents();
    } catch (err) {
        console.error('Error deleting:', err.message);
        showStatus('Failed to delete record', 'error');
    }
};

// 7. Reset Form
function resetForm() {
    studentForm.reset();
    recordIdInput.value = '';
    isEditing = false;
    submitBtn.innerText = 'Add Student Record';
}

// Initial Load
document.addEventListener('DOMContentLoaded', fetchStudents);
