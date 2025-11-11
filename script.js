// ----- Animate elements when they scroll into view -----
const scrollElements = document.querySelectorAll('.fade-up, .zoom-in, .gallery-grid img');

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
});

scrollElements.forEach(el => observer.observe(el));

// ----- API Base URL -----
const API_BASE = window.location.hostname === 'localhost' ? 'http://localhost:5000/api' : 'https://beauty-backend-yf63.onrender.com/api'; // Your deployed backend URL
const BACKEND_BASE = 'https://beauty-backend-yf63.onrender.com'; // For images

// ----- Load dynamic data from backend -----
document.addEventListener('DOMContentLoaded', async () => {
  await loadServices();
  await loadGallery();
  await loadTestimonials();
});

async function loadServices() {
  try {
    const response = await fetch(`${API_BASE}/services`);
    const services = await response.json();
    const serviceGrid = document.querySelector('.service-grid');
    serviceGrid.innerHTML = '';
    services.forEach(service => {
      const serviceCard = document.createElement('div');
      serviceCard.className = 'service-card fade-up';
      // Use backend URL for dynamic images
      const serviceImg = service.imageUrl
        ? `${BACKEND_BASE}/uploads/${service.imageUrl}`
        : 'images/default-service.jpg';
      serviceCard.innerHTML = `
        <img src="${serviceImg}" alt="${service.name}" onerror="this.src='images/default-service.jpg'">
        <h3>${service.name}</h3>
        <p>${service.description || 'Professional service'}</p>
        <span>$${service.price}</span>
      `;
      serviceGrid.appendChild(serviceCard);
    });
  } catch (error) {
    console.error('Error loading services:', error);
  }
}

async function loadGallery() {
  try {
    const response = await fetch(`${API_BASE}/gallery`);
    const galleries = await response.json();
    const galleryGrid = document.querySelector('.gallery-grid');
    galleryGrid.innerHTML = '';
    galleries.forEach(gallery => {
      const img = document.createElement('img');
      // Use backend URL for uploaded gallery images
      img.src = gallery.imageUrl
        ? `${BACKEND_BASE}/uploads/${gallery.imageUrl}`
        : `images/${gallery.title || 'pic'}.jpeg`;
      img.alt = gallery.title || 'Gallery image';
      img.onerror = () => img.src = 'images/default-gallery.jpg';
      galleryGrid.appendChild(img);
    });
  } catch (error) {
    console.error('Error loading gallery:', error);
  }
}

async function loadTestimonials() {
  try {
    const response = await fetch(`${API_BASE}/testimonials`);
    const testimonials = await response.json();
    const testimonialGrid = document.querySelector('.testimonial-grid');
    testimonialGrid.innerHTML = '';
    testimonials.forEach(testimonial => {
      const testimonialDiv = document.createElement('div');
      testimonialDiv.className = 'testimonial zoom-in';
      testimonialDiv.innerHTML = `
        <p>"${testimonial.message}"</p>
        <h4>– ${testimonial.clientName}</h4>
      `;
      testimonialGrid.appendChild(testimonialDiv);
    });
  } catch (error) {
    console.error('Error loading testimonials:', error);
  }
}
