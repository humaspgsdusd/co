// State Management
let activities = JSON.parse(localStorage.getItem('activities')) || [
    {
        id: Date.now(),
        title: "Musyawarah Besar 2026",
        category: "Rapat",
        date: "2026-01-15",
        description: "Rapat tahunan untuk membahas program kerja dan pemilihan pengurus baru.",
        imageUrl: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
        fileName: "laporan_mubes.pdf"
    },
    {
        id: Date.now() + 1,
        title: "Bakti Sosial Ramadhan",
        category: "Sosial",
        date: "2026-03-10",
        description: "Kegiatan berbagi paket sembako dan buka puasa bersama anak yatim.",
        imageUrl: "https://images.unsplash.com/photo-1593113598332-cd288d649433?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
        fileName: "dokumentasi_baksos.docx"
    }
];

// DOM Elements
const activitiesGrid = document.getElementById('activitiesGrid');
const activityForm = document.getElementById('activityForm');
const adminModal = document.getElementById('adminModal');
const mobileMenu = document.getElementById('mobileMenu');
const searchInput = document.getElementById('searchInput');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderActivities();
    setupEventListeners();
});

function setupEventListeners() {
    // Mobile Menu Toggle
    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });

    // Modal Open/Close
    const openModal = () => {
        adminModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    };
    const closeModal = () => {
        adminModal.classList.add('hidden');
        document.body.style.overflow = 'auto';
        activityForm.reset();
        document.getElementById('editId').value = '';
        document.getElementById('modalTitle').innerText = 'Tambah Kegiatan';
    };

    document.getElementById('adminBtn').addEventListener('click', openModal);
    document.getElementById('adminBtnMobile').addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        openModal();
    });
    document.getElementById('closeModalBtn').addEventListener('click', closeModal);
    document.getElementById('closeModalOverlay').addEventListener('click', closeModal);

    // Form Submission (Add/Edit)
    activityForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveActivity();
        closeModal();
    });

    // Search Functionality
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = activities.filter(act => 
            act.title.toLowerCase().includes(searchTerm) || 
            act.description.toLowerCase().includes(searchTerm) ||
            act.category.toLowerCase().includes(searchTerm)
        );
        renderActivities(filtered);
    });
}

// Render Activities
function renderActivities(data = activities) {
    if (data.length === 0) {
        activitiesGrid.innerHTML = `
            <div class="col-span-full py-20 text-center">
                <i class="fas fa-calendar-times text-6xl text-gray-200 mb-4"></i>
                <p class="text-gray-400">Tidak ada kegiatan ditemukan.</p>
            </div>
        `;
        return;
    }

    activitiesGrid.innerHTML = data.map(act => `
        <div class="bg-white rounded-2xl overflow-hidden shadow-lg border border-gray-100 activity-card group">
            <div class="relative h-52 overflow-hidden">
                <img src="${act.imageUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'}" 
                     alt="${act.title}" 
                     class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
                <div class="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-blue-600 shadow-sm">
                    ${act.category}
                </div>
            </div>
            <div class="p-6">
                <div class="flex items-center text-xs text-gray-400 mb-3">
                    <i class="far fa-calendar-alt mr-2"></i>
                    ${formatDate(act.date)}
                </div>
                <h3 class="text-xl font-bold text-gray-900 mb-3 leading-tight">${act.title}</h3>
                <p class="text-gray-600 text-sm mb-4 line-clamp-3">${act.description}</p>
                
                ${act.fileName ? `
                    <div class="flex items-center p-2 bg-blue-50 rounded-lg mb-4">
                        <i class="fas fa-file-alt text-blue-500 mr-2"></i>
                        <span class="text-xs font-medium text-blue-700 truncate">${act.fileName}</span>
                    </div>
                ` : ''}

                <div class="flex justify-between items-center pt-4 border-t border-gray-50">
                    <div class="flex space-x-2">
                        <button onclick="editActivity(${act.id})" class="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button onclick="deleteActivity(${act.id})" class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition" title="Hapus">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                    <button class="text-blue-600 font-bold text-sm hover:underline">Detail <i class="fas fa-arrow-right ml-1"></i></button>
                </div>
            </div>
        </div>
    `).join('');
}

// Save Activity (Create/Update)
function saveActivity() {
    const editId = document.getElementById('editId').value;
    const title = document.getElementById('title').value;
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;
    const description = document.getElementById('description').value;
    const imageUrl = document.getElementById('imageUrl').value;
    const fileInput = document.getElementById('fileInput');
    
    let fileName = '';
    if (fileInput.files.length > 0) {
        fileName = fileInput.files[0].name;
    }

    if (editId) {
        // Update
        const index = activities.findIndex(a => a.id == editId);
        activities[index] = {
            ...activities[index],
            title, category, date, description, imageUrl,
            fileName: fileName || activities[index].fileName
        };
    } else {
        // Create
        const newActivity = {
            id: Date.now(),
            title, category, date, description, imageUrl, fileName
        };
        activities.unshift(newActivity);
    }

    localStorage.setItem('activities', JSON.stringify(activities));
    renderActivities();
}

// Edit Activity
window.editActivity = (id) => {
    const act = activities.find(a => a.id == id);
    if (!act) return;

    document.getElementById('editId').value = act.id;
    document.getElementById('title').value = act.title;
    document.getElementById('category').value = act.category;
    document.getElementById('date').value = act.date;
    document.getElementById('description').value = act.description;
    document.getElementById('imageUrl').value = act.imageUrl || '';
    
    document.getElementById('modalTitle').innerText = 'Edit Kegiatan';
    adminModal.classList.remove('hidden');
};

// Delete Activity
window.deleteActivity = (id) => {
    if (confirm('Apakah Anda yakin ingin menghapus kegiatan ini?')) {
        activities = activities.filter(a => a.id != id);
        localStorage.setItem('activities', JSON.stringify(activities));
        renderActivities();
    }
};

// Helper: Format Date
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
}
