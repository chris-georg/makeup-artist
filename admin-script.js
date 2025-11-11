// admin-script.js
// Admin Dashboard Functionality

// API Base URL
const API_BASE = window.location.hostname === 'localhost' ? 'http://localhost:5000/api' : 'https://beauty-backend-yf63.onrender.com/api'; // Replace with your deployed backend URL

// Admin data loaded from backend
let adminData = {
  services: [],
  gallery: [],
  testimonials: [],
  settings: {},
  activity: []
};

// DOM Elements
const adminLogin = document.getElementById('admin-login');
const adminDashboard = document.getElementById('admin-dashboard');
const loginForm = document.getElementById('login-form');
const logoutBtn = document.getElementById('logout-btn');
const navLinks = document.querySelectorAll('.nav-link');
const adminSections = document.querySelectorAll('.admin-section');

// Modal Elements
const serviceModal = document.getElementById('service-modal');
const testimonialModal = document.getElementById('testimonial-modal');
const confirmModal = document.getElementById('confirm-modal');
const closeButtons = document.querySelectorAll('.close');

// Form Elements
const serviceForm = document.getElementById('service-form');
const testimonialForm = document.getElementById('testimonial-form');
const settingsForm = document.getElementById('settings-form');

// Buttons
const addServiceBtn = document.getElementById('add-service-btn');
const addTestimonialBtn = document.getElementById('add-testimonial-btn');
const addImageBtn = document.getElementById('add-image-btn');
const cancelServiceBtn = document.getElementById('cancel-service');
const cancelTestimonialBtn = document.getElementById('cancel-testimonial');
const confirmYesBtn = document.getElementById('confirm-yes');
const confirmNoBtn = document.getElementById('confirm-no');

// Other Elements
const uploadArea = document.getElementById('upload-area');
const imageUpload = document.getElementById('image-upload');

// State variables
let currentServiceId = null;
let currentTestimonialId = null;
let deleteCallback = null;

// Initialize the admin dashboard
document.addEventListener('DOMContentLoaded', function() {
  // Check if user is already logged in
  if (localStorage.getItem('adminLoggedIn') === 'true') {
    showDashboard();
  }

  // Event Listeners
  loginForm.addEventListener('submit', handleLogin);
  logoutBtn.addEventListener('click', handleLogout);
  
  // Navigation
  navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const targetId = this.getAttribute('href').substring(1);
      switchSection(targetId);
    });
  });
  
  // Service Management
  addServiceBtn.addEventListener('click', () => openServiceModal());
  serviceForm.addEventListener('submit', handleServiceSubmit);
  cancelServiceBtn.addEventListener('click', () => closeServiceModal());
  
  // Testimonial Management
  addTestimonialBtn.addEventListener('click', () => openTestimonialModal());
  testimonialForm.addEventListener('submit', handleTestimonialSubmit);
  cancelTestimonialBtn.addEventListener('click', () => closeTestimonialModal());
  
  // Gallery Management
  uploadArea.addEventListener('click', () => imageUpload.click());
  uploadArea.addEventListener('dragover', handleDragOver);
  uploadArea.addEventListener('drop', handleDrop);
  imageUpload.addEventListener('change', handleImageUpload);
  
  // Settings
  settingsForm.addEventListener('submit', handleSettingsSubmit);
  
  // Modal Close Buttons
  closeButtons.forEach(button => {
    button.addEventListener('click', function() {
      const modal = this.closest('.modal');
      modal.classList.remove('active');
    });
  });
  
  // Confirmation Modal
  confirmYesBtn.addEventListener('click', handleConfirmYes);
  confirmNoBtn.addEventListener('click', () => confirmModal.classList.remove('active'));
  
  // Close modals when clicking outside
  window.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
      e.target.classList.remove('active');
    }
  });
  
  // Load initial data
  loadServices();
  loadGallery();
  loadTestimonials();
  loadSettings();
  updateStats();
  loadActivity();
});

// Authentication Functions
function handleLogin(e) {
  e.preventDefault();
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  
  // Simple authentication (in a real app, this would be a secure server-side check)
  if (username === 'admin' && password === 'password') {
    localStorage.setItem('adminLoggedIn', 'true');
    showDashboard();
  } else {
    alert('Invalid credentials. Try admin/password');
  }
}

function handleLogout() {
  localStorage.removeItem('adminLoggedIn');
  adminLogin.style.display = 'flex';
  adminDashboard.style.display = 'none';
}

function showDashboard() {
  adminLogin.style.display = 'none';
  adminDashboard.style.display = 'flex';
}

// Navigation Functions
function switchSection(sectionId) {
  // Update active nav link
  navLinks.forEach(link => {
    if (link.getAttribute('href') === `#${sectionId}`) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
  
  // Show active section
  adminSections.forEach(section => {
    if (section.id === sectionId) {
      section.classList.add('active');
    } else {
      section.classList.remove('active');
    }
  });
}

// Service Management Functions
async function loadServices() {
  try {
    const response = await fetch(`${API_BASE}/services`);
    adminData.services = await response.json();
    const servicesList = document.getElementById('services-list');
    servicesList.innerHTML = '';

    adminData.services.forEach(service => {
      const serviceItem = document.createElement('div');
      serviceItem.className = 'service-item';
      serviceItem.innerHTML = `
        <div class="service-image">
          <img src="${service.image || 'images/default-service.jpg'}" alt="${service.name}" onerror="this.src='images/default-service.jpg'">
        </div>
        <div class="service-details">
          <h3>${service.name}</h3>
          <p>${service.description || 'Professional service'}</p>
          <div class="service-price">$${service.price}</div>
          <div class="service-actions">
            <button class="btn" onclick="editService('${service._id}')">Edit</button>
            <button class="btn btn-outline" onclick="confirmDelete('service', '${service._id}')">Delete</button>
          </div>
        </div>
      `;
      servicesList.appendChild(serviceItem);
    });
  } catch (error) {
    console.error('Error loading services:', error);
  }
}

async function openServiceModal(serviceId = null) {
  currentServiceId = serviceId;
  const modalTitle = document.getElementById('service-modal-title');
  const serviceImagePreview = document.getElementById('service-image-preview');

  if (serviceId) {
    // Editing existing service
    modalTitle.textContent = 'Edit Service';
    const service = adminData.services.find(s => s._id === serviceId);
    document.getElementById('service-id').value = service._id;
    document.getElementById('service-name').value = service.name;
    document.getElementById('service-description').value = service.description;
    document.getElementById('service-price').value = service.price;
    serviceImagePreview.innerHTML = `<img src="${service.image || 'images/default-service.jpg'}" alt="${service.name}" onerror="this.src='images/default-service.jpg'">`;
  } else {
    // Adding new service
    modalTitle.textContent = 'Add New Service';
    document.getElementById('service-id').value = '';
    document.getElementById('service-name').value = '';
    document.getElementById('service-description').value = '';
    document.getElementById('service-price').value = '';
    serviceImagePreview.innerHTML = '';
    document.getElementById('service-image').value = '';
  }

  serviceModal.classList.add('active');
}

function closeServiceModal() {
  serviceModal.classList.remove('active');
}

async function handleServiceSubmit(e) {
  e.preventDefault();

  const serviceId = document.getElementById('service-id').value;
  const name = document.getElementById('service-name').value;
  const description = document.getElementById('service-description').value;
  const price = document.getElementById('service-price').value;
  const imageFile = document.getElementById('service-image').files[0];

  const formData = new FormData();
  formData.append('name', name);
  formData.append('description', description);
  formData.append('price', price);
  if (imageFile) {
    formData.append('image', imageFile);
  }

  try {
    let response;
    if (serviceId) {
      // Update existing service
      response = await fetch(`${API_BASE}/services/${serviceId}`, {
        method: 'PUT',
        body: formData
      });
      addActivity(`Updated service: ${name}`);
    } else {
      // Add new service
      response = await fetch(`${API_BASE}/services`, {
        method: 'POST',
        body: formData
      });
      addActivity(`Added new service: ${name}`);
    }

    if (response.ok) {
      // Update UI
      await loadServices();
      updateStats();
      closeServiceModal();
    } else {
      console.error('Error saving service:', response.statusText);
    }
  } catch (error) {
    console.error('Error saving service:', error);
  }
}

function editService(id) {
  openServiceModal(id);
}

// Gallery Management Functions
function loadGallery() {
  const adminGallery = document.getElementById('admin-gallery');
  adminGallery.innerHTML = '';
  
  adminData.gallery.forEach((imageSrc, index) => {
    const galleryItem = document.createElement('div');
    galleryItem.className = 'gallery-item';
    galleryItem.innerHTML = `
      <img src="${imageSrc}" alt="Gallery image ${index + 1}">
      <div class="gallery-overlay">
        <div class="gallery-actions">
          <button class="btn" onclick="confirmDelete('gallery', ${index})">Delete</button>
        </div>
      </div>
    `;
    adminGallery.appendChild(galleryItem);
  });
}

function handleDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'copy';
  uploadArea.style.borderColor = '#e09da5';
  uploadArea.style.backgroundColor = '#fff7f8';
}

function handleDrop(e) {
  e.preventDefault();
  uploadArea.style.borderColor = '#ddd';
  uploadArea.style.backgroundColor = 'transparent';
  
  const files = e.dataTransfer.files;
  handleGalleryFiles(files);
}

function handleImageUpload(e) {
  const files = e.target.files;
  handleGalleryFiles(files);
}

function handleGalleryFiles(files) {
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (file.type.startsWith('image/')) {
      // In a real app, you would upload to a server
      // For this demo, we'll create a local URL
      const imageUrl = URL.createObjectURL(file);
      adminData.gallery.push(imageUrl);
    }
  }
  
  // Update UI
  loadGallery();
  updateStats();
  
  // Add to activity log
  addActivity(`Added ${files.length} new image(s) to gallery`);
  
  // In a real app, you would save to a backend here
  saveToLocalStorage();
}

// Testimonial Management Functions
function loadTestimonials() {
  const testimonialsList = document.getElementById('testimonials-list');
  testimonialsList.innerHTML = '';
  
  adminData.testimonials.forEach(testimonial => {
    const testimonialItem = document.createElement('div');
    testimonialItem.className = 'testimonial-item';
    testimonialItem.innerHTML = `
      <div class="testimonial-text">"${testimonial.text}"</div>
      <div class="testimonial-author">– ${testimonial.author}</div>
      <div class="testimonial-actions">
        <button class="btn" onclick="editTestimonial(${testimonial.id})">Edit</button>
        <button class="btn btn-outline" onclick="confirmDelete('testimonial', ${testimonial.id})">Delete</button>
      </div>
    `;
    testimonialsList.appendChild(testimonialItem);
  });
}

function openTestimonialModal(testimonialId = null) {
  currentTestimonialId = testimonialId;
  const modalTitle = document.getElementById('testimonial-modal-title');
  
  if (testimonialId) {
    // Editing existing testimonial
    modalTitle.textContent = 'Edit Testimonial';
    const testimonial = adminData.testimonials.find(t => t.id === testimonialId);
    document.getElementById('testimonial-id').value = testimonial.id;
    document.getElementById('testimonial-text').value = testimonial.text;
    document.getElementById('testimonial-author').value = testimonial.author;
  } else {
    // Adding new testimonial
    modalTitle.textContent = 'Add New Testimonial';
    document.getElementById('testimonial-id').value = '';
    document.getElementById('testimonial-text').value = '';
    document.getElementById('testimonial-author').value = '';
  }
  
  testimonialModal.classList.add('active');
}

function closeTestimonialModal() {
  testimonialModal.classList.remove('active');
}

function handleTestimonialSubmit(e) {
  e.preventDefault();
  
  const testimonialId = document.getElementById('testimonial-id').value;
  const text = document.getElementById('testimonial-text').value;
  const author = document.getElementById('testimonial-author').value;
  
  if (testimonialId) {
    // Update existing testimonial
    const index = adminData.testimonials.findIndex(t => t.id === parseInt(testimonialId));
    adminData.testimonials[index] = {
      id: parseInt(testimonialId),
      text,
      author
    };
    
    // Add to activity log
    addActivity(`Updated testimonial from ${author}`);
  } else {
    // Add new testimonial
    const newId = adminData.testimonials.length > 0 ? 
      Math.max(...adminData.testimonials.map(t => t.id)) + 1 : 1;
    
    adminData.testimonials.push({
      id: newId,
      text,
      author
    });
    
    // Add to activity log
    addActivity(`Added testimonial from ${author}`);
  }
  
  // Update UI
  loadTestimonials();
  updateStats();
  closeTestimonialModal();
  
  // In a real app, you would save to a backend here
  saveToLocalStorage();
}

function editTestimonial(id) {
  openTestimonialModal(id);
}

// Settings Functions
function loadSettings() {
  document.getElementById('business-name').value = adminData.settings.businessName;
  document.getElementById('business-phone').value = adminData.settings.phone;
  document.getElementById('business-email').value = adminData.settings.email;
  document.getElementById('business-location').value = adminData.settings.location;
}

function handleSettingsSubmit(e) {
  e.preventDefault();
  
  adminData.settings.businessName = document.getElementById('business-name').value;
  adminData.settings.phone = document.getElementById('business-phone').value;
  adminData.settings.email = document.getElementById('business-email').value;
  adminData.settings.location = document.getElementById('business-location').value;
  
  // Add to activity log
  addActivity('Updated business settings');
  
  // In a real app, you would save to a backend here
  saveToLocalStorage();
  
  alert('Settings saved successfully!');
}

// Delete Confirmation Functions
function confirmDelete(type, id) {
  const confirmMessage = document.getElementById('confirm-message');
  
  if (type === 'service') {
    const service = adminData.services.find(s => s.id === id);
    confirmMessage.textContent = `Are you sure you want to delete the service "${service.name}"?`;
  } else if (type === 'gallery') {
    confirmMessage.textContent = 'Are you sure you want to delete this image from the gallery?';
  } else if (type === 'testimonial') {
    const testimonial = adminData.testimonials.find(t => t.id === id);
    confirmMessage.textContent = `Are you sure you want to delete the testimonial from "${testimonial.author}"?`;
  }
  
  deleteCallback = () => deleteItem(type, id);
  confirmModal.classList.add('active');
}

function handleConfirmYes() {
  if (deleteCallback) {
    deleteCallback();
    deleteCallback = null;
  }
  confirmModal.classList.remove('active');
}

async function deleteItem(type, id) {
  if (type === 'service') {
    try {
      const response = await fetch(`${API_BASE}/services/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        // Add to activity log
        addActivity(`Deleted service: ${id}`);
        
        // Update UI
        await loadServices();
        updateStats();
      } else {
        console.error('Error deleting service:', response.statusText);
      }
    } catch (error) {
      console.error('Error deleting service:', error);
    }
  } else if (type === 'gallery') {
    adminData.gallery.splice(id, 1);
    
    // Add to activity log
    addActivity('Deleted image from gallery');
    
    // Update UI
    loadGallery();
    updateStats();
    
    // In a real app, you would save to a backend here
    saveToLocalStorage();
  } else if (type === 'testimonial') {
    const testimonialAuthor = adminData.testimonials.find(t => t.id === id).author;
    adminData.testimonials = adminData.testimonials.filter(t => t.id !== id);
    
    // Add to activity log
    addActivity(`Deleted testimonial from ${testimonialAuthor}`);
    
    // Update UI
    loadTestimonials();
    updateStats();
    
    // In a real app, you would save to a backend here
    saveToLocalStorage();
  }
}

// Utility Functions
function updateStats() {
  document.getElementById('services-count').textContent = adminData.services.length;
  document.getElementById('gallery-count').textContent = adminData.gallery.length;
  document.getElementById('testimonials-count').textContent = adminData.testimonials.length;
}

function loadActivity() {
  const activityList = document.getElementById('activity-list');
  activityList.innerHTML = '';
  
  // Show latest 5 activities
  const recentActivities = adminData.activity.slice(0, 5);
  
  recentActivities.forEach(activity => {
    const activityItem = document.createElement('li');
    activityItem.innerHTML = `
      <i class="fas fa-history"></i>
      <span>${activity.action} - ${activity.timestamp}</span>
    `;
    activityList.appendChild(activityItem);
  });
}

function addActivity(action) {
  const now = new Date();
  const timestamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  
  adminData.activity.unshift({
    action,
    timestamp
  });
  
  // Keep only the last 10 activities
  if (adminData.activity.length > 10) {
    adminData.activity = adminData.activity.slice(0, 10);
  }
  
  loadActivity();
  
  // In a real app, you would save to a backend here
  saveToLocalStorage();
}

// Local Storage Functions (for demo purposes)
function saveToLocalStorage() {
  localStorage.setItem('beautyByJasmineAdminData', JSON.stringify(adminData));
}

function loadFromLocalStorage() {
  const savedData = localStorage.getItem('beautyByJasmineAdminData');
  if (savedData) {
    adminData = JSON.parse(savedData);
  }
}

// Load data from localStorage on page load
loadFromLocalStorage();

document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  const res = await fetch(`${API_BASE}/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });

  const data = await res.json();

  if (data.token) {
    localStorage.setItem("adminToken", data.token);

    document.getElementById("admin-login").style.display = "none";
    document.getElementById("admin-dashboard").style.display = "block";
  } else {
    alert("Invalid login");
  }
});
