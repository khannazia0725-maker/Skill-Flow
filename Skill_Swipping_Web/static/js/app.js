// SkillFlow - Main Application JS

document.addEventListener('DOMContentLoaded', () => {
  initSidebar();
  initFormHandlers();
});

function initSidebar() {
  const sidebar = document.querySelector('.sidebar');
  const navItems = document.querySelectorAll('.nav-item');

  navItems.forEach((item) => {
    item.addEventListener('click', () => {
      // Active state is handled by the backend template
      // No need to manually manage it
    });
  });
}

function initFormHandlers() {
  // Generic form submission handler
  const forms = document.querySelectorAll('form');
  forms.forEach((form) => {
    form.addEventListener('submit', (e) => {
      if (!form.id.includes('Form')) {
        // Only prevent default if not explicitly handled
        e.preventDefault();
      }
    });
  });
}

// Toast notifications
function showToast(message, type = 'info') {
  // Simple alert for now - can be enhanced with a toast UI later
  console.log(`[${type.toUpperCase()}] ${message}`);
}

// API call helper
async function apiCall(url, options = {}) {
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });
    const data = await response.json();
    return { success: response.ok, data, status: response.status };
  } catch (error) {
    console.error('API Error:', error);
    return { success: false, error: error.message };
  }
}
