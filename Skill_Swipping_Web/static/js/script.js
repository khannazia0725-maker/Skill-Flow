document.addEventListener('DOMContentLoaded', () => {
  initGetStartedButtons();
  initSignToggle();
  initProfileUI();
  initIndexPage();
  initDashboardInteractions();
  initRequestsPage();
});

function initGetStartedButtons() {
  document.querySelectorAll('.btn-get-started').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      redirectToAuth();
    });
  });
}

function redirectToAuth() {
  window.location.href = '/auth';
}

function initSignToggle() {
  const container = document.getElementById('container');
  const registerBtn = document.getElementById('register');
  const loginBtn = document.getElementById('login');

  if (registerBtn && container) {
    registerBtn.addEventListener('click', () => {
      container.classList.add('active');
    });
  }

  if (loginBtn && container) {
    loginBtn.addEventListener('click', () => {
      container.classList.remove('active');
    });
  }
}

function initProfileUI() {
  const pictureInput = document.getElementById('pictureInput');
  const uploadButton = document.querySelector('.btn-upload-picture');
  const changePasswordButton = document.querySelector('.btn-change-password');
  const deleteAccountButton = document.querySelector('.btn-delete-account');

  if (uploadButton && pictureInput) {
    uploadButton.addEventListener('click', (event) => {
      event.preventDefault();
      pictureInput.click();
    });
  }

  if (pictureInput) {
    pictureInput.addEventListener('change', (event) => {
      if (event.target.files && event.target.files[0]) {
        const reader = new FileReader();
        reader.onload = (loadEvent) => {
          const profileImage = document.getElementById('profileImage');
          if (profileImage) {
            profileImage.src = loadEvent.target.result;
          }
          showToast('Profile picture update feature coming soon');
        };
        reader.readAsDataURL(event.target.files[0]);
      }
    });
  }

  if (changePasswordButton) {
    changePasswordButton.addEventListener('click', () => {
      showToast('Change password feature coming soon');
    });
  }

  if (deleteAccountButton) {
    deleteAccountButton.addEventListener('click', async () => {
      const confirmed = await SkillFlowUI.confirmDialog('Are you sure? This cannot be undone.', {
        title: 'Delete Account',
        confirmText: 'Confirm',
        cancelText: 'Cancel',
        danger: true
      });
      if (confirmed) {
        SkillFlowUI.info('Account deletion not yet implemented');
      }
    });
  }

  const profileFormIds = [
    'profileForm',
    'skillsForm',
    'bioForm',
    'contactForm',
    'preferencesForm'
  ];

  profileFormIds.forEach((formId) => {
    const form = document.getElementById(formId);
    if (form) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const messages = {
          profileForm: 'Profile update feature coming soon',
          skillsForm: 'Skills update feature coming soon',
          bioForm: 'Bio update feature coming soon',
          contactForm: 'Contact info update feature coming soon',
          preferencesForm: 'Preferences update feature coming soon'
        };
        showToast(messages[formId] || 'Feature coming soon');
      });
    }
  });
}

function initIndexPage() {
  const cards = document.querySelectorAll('.feature-card');
  const navbar = document.querySelector('.navbar');
  const buttons = document.querySelectorAll('.btn-hero, .btn-nav');

  if (cards.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.animationPlayState = 'running';
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    cards.forEach((card) => {
      card.style.animationPlayState = 'paused';
      observer.observe(card);
    });
  }

  if (navbar) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 10) {
        navbar.style.boxShadow = '0 4px 24px rgba(37,99,235,0.12)';
      } else {
        navbar.style.boxShadow = '0 2px 20px rgba(37,99,235,0.06)';
      }
    });
  }

  if (buttons.length > 0) {
    buttons.forEach((btn) => {
      btn.addEventListener('click', function (event) {
        event.stopPropagation();
        const ripple = document.createElement('span');
        const rect = btn.getBoundingClientRect();

        Object.assign(ripple.style, {
          position: 'absolute',
          borderRadius: '50%',
          width: '0px',
          height: '0px',
          left: `${event.clientX - rect.left}px`,
          top: `${event.clientY - rect.top}px`,
          background: 'rgba(255,255,255,0.35)',
          transform: 'translate(-50%, -50%)',
          animation: 'rippleOut 0.5s ease forwards',
          pointerEvents: 'none'
        });

        btn.style.position = 'relative';
        btn.style.overflow = 'hidden';
        btn.appendChild(ripple);

        setTimeout(() => ripple.remove(), 550);
      });
    });

    if (!document.getElementById('ripple-style')) {
      const style = document.createElement('style');
      style.id = 'ripple-style';
      style.textContent = `@keyframes rippleOut { to { width: 200px; height: 200px; opacity: 0; } }`;
      document.head.appendChild(style);
    }
  }
}

function initDashboardInteractions() {
  const notificationBell = document.querySelector('.dashboard-layout .notification');
  const badge = document.querySelector('.dashboard-layout .notification .badge');

  if (notificationBell && badge) {
    notificationBell.addEventListener('click', () => {
      badge.style.display = 'none';
      console.log('Notifications cleared.');
    });
  }
}

function initRequestsPage() {
  if (!document.querySelector('.dashboard-layout')) {
    return;
  }

  document.querySelectorAll('.tab-btn').forEach((button) => {
    button.addEventListener('click', () => switchTab(button.dataset.tab));
  });

  document.addEventListener('click', (event) => {
    const acceptButton = event.target.closest('.js-accept-request');
    const rejectButton = event.target.closest('.js-reject-request');
    const messageButton = event.target.closest('.js-message-user');

    if (acceptButton) {
      const requestId = acceptButton.dataset.requestId;
      if (requestId) acceptRequest(requestId);
    }

    if (rejectButton) {
      const requestId = rejectButton.dataset.requestId;
      if (requestId) rejectRequest(requestId);
    }

    if (messageButton) {
      const userId = messageButton.dataset.userId;
      if (userId) handleMessage(userId);
    }
  });

  fetchAllTabs();
}

function showToast(message) {
  if (window.SkillFlowUI) SkillFlowUI.info(message);
  else console.log(`Toast: ${message}`);
}

async function apiCall(url, options = {}) {
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });
    const data = await response.json();
    return { success: response.ok, data, status: response.status };
  } catch (error) {
    console.error('API Error:', error);
    return { success: false, error: error.message };
  }
}

function switchTab(tabKey) {
  document.querySelectorAll('.tab-btn').forEach((button) => {
    button.classList.toggle('active', button.dataset.tab === tabKey);
  });
  document.querySelectorAll('.tab-pane').forEach((panel) => {
    panel.classList.toggle('active', panel.id === tabKey);
  });
}

function createBadge(text, variant = 'primary') {
  return `<span class="badge badge-${variant}">${text}</span>`;
}

function formatRelativeTime(value) {
  if (!value) return 'Just now';
  const date = new Date(value);
  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function buildRequestCard(request, type = 'incoming') {
  const avatar = request.avatar_url || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(request.name);
  const timeLabel = formatRelativeTime(request.created_at);

  if (type === 'incoming') {
    return `
      <article class="request-card">
        <div class="request-card-left">
          <img class="avatar" src="${avatar}" alt="${request.name}" />
          <div>
            <h3>${request.name}</h3>
            <span class="subtle-text">${request.role}</span>
            <span class="location-text"><i class="fa-solid fa-location-dot"></i> ${request.location}</span>
          </div>
        </div>
        <div class="request-card-meta">
          <div class="request-badges">
            ${createBadge('Wants to Learn: ' + request.learns, 'secondary')}
            ${createBadge('Offers to Teach: ' + request.teaches, 'purple')}
          </div>
          <div class="request-footer">
            <span>${timeLabel}</span>
            <div class="action-row">
              <button class="btn btn-primary js-accept-request" data-request-id="${request.id}">Accept</button>
              <button class="btn btn-outline-danger js-reject-request" data-request-id="${request.id}">Reject</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  if (type === 'sent') {
    const statusClass = request.status === 'accepted' ? 'accepted' : request.status === 'rejected' ? 'rejected' : 'pending';
    return `
      <article class="request-card request-card-sent">
        <div class="request-card-left">
          <img class="avatar" src="${avatar}" alt="${request.name}" />
          <div>
            <h3>${request.name}</h3>
            <span class="subtle-text">${request.role}</span>
            <span class="location-text"><i class="fa-solid fa-location-dot"></i> ${request.location}</span>
          </div>
        </div>
        <div class="request-card-meta">
          <div class="request-badges">
            ${createBadge('Wants to Learn: ' + request.learns, 'secondary')}
            ${createBadge('Offers to Teach: ' + request.teaches, 'purple')}
          </div>
          <div class="request-footer">
            <span>${timeLabel}</span>
            <span class="status-pill status-${statusClass}">${request.status.toUpperCase()}</span>
          </div>
        </div>
      </article>
    `;
  }

  return '';
}

function buildMatchCard(match) {
  const avatar = match.avatar_url || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(match.name);
  const timeLabel = formatRelativeTime(match.matched_at);

  return `
    <article class="match-card">
      <div class="match-avatar"><img src="${avatar}" alt="${match.name}" /></div>
      <div class="match-details">
        <h3>${match.name}</h3>
        <span class="subtle-text">${match.role}</span>
        <span class="location-text"><i class="fa-solid fa-location-dot"></i> ${match.location}</span>
        <div class="match-badges">
          ${createBadge('You are learning', 'secondary')}
          ${createBadge('They are learning', 'purple')}
        </div>
      </div>
      <div class="match-actions">
        <span class="matched-at">Matched ${timeLabel}</span>
        <button class="btn btn-primary js-message-user" data-user-id="${match.other_id}">Message</button>
      </div>
    </article>
  `;
}

function handleMessage(userId) {
  if (!userId) {
    showToast('Please complete the match or purchase access to chat');
    return;
  }
  window.location.href = `/chat?user_id=${encodeURIComponent(userId)}`;
}

function acceptRequest(requestId) {
  fetch('/api/request/accept', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request_id: requestId })
  })
    .then((resp) => resp.json())
    .then((data) => {
      if (data.success) {
        fetchAllTabs();
      } else {
        showToast(data.error || 'Unable to accept this request.');
      }
    })
    .catch(() => showToast('Unable to accept request.'));
}

function rejectRequest(requestId) {
  fetch('/api/request/reject', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request_id: requestId })
  })
    .then((resp) => resp.json())
    .then((data) => {
      if (data.success) {
        fetchAllTabs();
      } else {
        showToast(data.error || 'Unable to reject this request.');
      }
    })
    .catch(() => showToast('Unable to reject request.'));
}

function renderIncomingRequests(data) {
  const container = document.getElementById('incoming');
  if (!container) return;
  if (!data || !data.requests || data.requests.length === 0) {
    const emptyTemplate = document.getElementById('emptyStateTemplate');
    container.innerHTML = emptyTemplate ? emptyTemplate.innerHTML : '<p>No incoming requests available</p>';
    return;
  }
  container.innerHTML = data.requests.map((item) => buildRequestCard(item, 'incoming')).join('');
}

function renderSentRequests(data) {
  const container = document.getElementById('sent');
  if (!container) return;
  if (!data || !data.requests || data.requests.length === 0) {
    const emptyTemplate = document.getElementById('emptyStateTemplate');
    container.innerHTML = emptyTemplate ? emptyTemplate.innerHTML : '<p>No sent requests available</p>';
    return;
  }
  container.innerHTML = data.requests.map((item) => buildRequestCard(item, 'sent')).join('');
}

function renderMatches(data) {
  const container = document.getElementById('matches');
  if (!container) return;
  if (!data || !data.matches || data.matches.length === 0) {
    const emptyTemplate = document.getElementById('emptyStateTemplate');
    container.innerHTML = emptyTemplate ? emptyTemplate.innerHTML : '<p>No matches available</p>';
    return;
  }
  container.innerHTML = data.matches.map((item) => buildMatchCard(item)).join('');
}

function fetchAllTabs() {
  fetch('/api/request/incoming')
    .then((res) => res.json())
    .then(renderIncomingRequests)
    .catch(() => showToast('Unable to load incoming requests.'));

  fetch('/api/request/sent')
    .then((res) => res.json())
    .then(renderSentRequests)
    .catch(() => showToast('Unable to load sent requests.'));

  fetch('/api/matches')
    .then((res) => res.json())
    .then(renderMatches)
    .catch(() => showToast('Unable to load matches.'));
}
