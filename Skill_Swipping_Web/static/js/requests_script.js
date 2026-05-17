// SkillFlow Requests Page JavaScript

const requestsApi = {
  incoming: '/api/request/incoming',
  sent: '/api/request/sent',
  accept: '/api/request/accept',
  reject: '/api/request/reject',
  cancel: '/api/request/cancel',
  matches: '/api/matches'
};

const requestPageState = {
  incoming: [],
  sent: [],
  matches: [],
  query: '',
  status: 'all'
};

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

function showToast(message) {
  SkillFlowUI.info(message);
}

function normalizeStatus(status) {
  return (status || 'pending').toLowerCase();
}

function statusLabel(status) {
  const labels = {
    pending: 'Pending',
    viewed: 'Viewed',
    accepted: 'Accepted',
    rejected: 'Declined',
    declined: 'Declined'
  };
  return labels[normalizeStatus(status)] || status || 'Pending';
}

function buildStatusBadge(status) {
  const normalized = normalizeStatus(status);
  const icon = {
    pending: 'fa-regular fa-hourglass-half',
    viewed: 'fa-regular fa-eye',
    accepted: 'fa-solid fa-check',
    rejected: 'fa-solid fa-xmark',
    declined: 'fa-solid fa-xmark'
  }[normalized] || 'fa-regular fa-circle';
  const badgeClass = normalized === 'declined' ? 'rejected' : normalized;
  return `<span class="request-status-chip status-${badgeClass}"><i class="${icon}"></i> ${statusLabel(status)}</span>`;
}

function requestSearchText(item) {
  return [
    item.name,
    item.role,
    item.location,
    item.learns,
    item.teaches,
    item.status,
    item.match_percentage
  ].filter(Boolean).join(' ').toLowerCase();
}

function matchSearchText(item) {
  const pairs = Array.isArray(item.match_pairs) ? item.match_pairs : [];
  return [
    item.name,
    item.role,
    item.location,
    item.status,
    ...pairs.map((pair) => `${pair.your_skill || ''} ${pair.their_skill || ''}`)
  ].filter(Boolean).join(' ').toLowerCase();
}

function filterItems(items, type) {
  const query = requestPageState.query.trim().toLowerCase();
  const status = requestPageState.status;
  return items.filter((item) => {
    const text = type === 'matches' ? matchSearchText(item) : requestSearchText(item);
    const itemStatus = normalizeStatus(item.status || (type === 'matches' ? 'accepted' : 'pending'));
    const queryMatch = !query || text.includes(query);
    const statusMatch = status === 'all' || itemStatus === status || (status === 'rejected' && itemStatus === 'declined');
    return queryMatch && statusMatch;
  });
}

function updateRequestCounts() {
  const incomingCount = document.getElementById('incomingCount');
  const sentCount = document.getElementById('sentCount');
  const matchesCount = document.getElementById('matchesCount');
  if (incomingCount) incomingCount.textContent = requestPageState.incoming.length;
  if (sentCount) sentCount.textContent = requestPageState.sent.length;
  if (matchesCount) matchesCount.textContent = requestPageState.matches.length;
}

function buildSkillMatchHtml(item) {
  const percent = Number(item.match_percentage || 0);

  return `
    <div class="req-skill-col req-match-compact">
      <span class="req-label">Skill Match</span>
      <div class="req-tags">
        <span class="req-tag match-percent"><i class="fa-solid fa-bolt"></i> ${percent}% Match</span>
      </div>
    </div>
  `;
}

function switchTab(tabKey) {
  document.querySelectorAll('.tab-link').forEach((button) => {
    button.classList.toggle('active', button.dataset.tab === tabKey);
  });
  document.querySelectorAll('.tab-pane').forEach((panel) => {
    if (panel.id === tabKey) {
      panel.classList.add('active');
    } else {
      panel.classList.remove('active');
    }
  });
}

function buildRequestCard(request, type = 'incoming') {
  const avatar = request.avatar_url || '';
  const timeLabel = formatRelativeTime(request.created_at);
  const locationHtml = request.location && request.location !== 'Remote' ? `<span class="req-loc"><i class="fa-solid fa-location-dot"></i> ${request.location}</span>` : '<span class="req-loc"><i class="fa-solid fa-globe"></i> Remote</span>';
  const profileUserId = request.sender_id || request.receiver_id;
  const roleText = request.role || `@${(request.name || 'user').toLowerCase().replace(/\s+/g, '')}`;
  const viewProfileHtml = profileUserId ? `<button class="request-menu-btn" data-action="view-profile" data-user-id="${profileUserId}" aria-label="View profile"><i class="fa-solid fa-ellipsis"></i></button>` : '<button class="request-menu-btn" type="button" aria-label="More actions"><i class="fa-solid fa-ellipsis"></i></button>';

  let actionHtml = '';
  const normalizedStatus = normalizeStatus(request.status);
  if (normalizedStatus === 'pending') {
    if (type === 'incoming') {
      actionHtml = `
        <button class="btn-outline-accept" data-action="accept" data-request-id="${request.id}"><i class="fa-solid fa-check"></i> Accept</button>
        <button class="btn-outline-reject" data-action="reject" data-request-id="${request.id}"><i class="fa-solid fa-xmark"></i> Decline</button>
      `;
    } else {
      actionHtml = `
        ${buildStatusBadge(request.status)}
        <button class="btn-outline-reject" data-action="cancel" data-request-id="${request.id}"><i class="fa-solid fa-ban"></i> Cancel Request</button>
      `;
    }
  } else if (normalizedStatus === 'accepted') {
    actionHtml = buildStatusBadge(request.status);
  } else if (normalizedStatus === 'rejected' || normalizedStatus === 'declined') {
    actionHtml = buildStatusBadge('rejected');
  } else if (normalizedStatus === 'viewed') {
    actionHtml = buildStatusBadge(request.status);
  }

  let wantsToLearn = request.learns ? request.learns.split(',').map(s => `<span class="req-tag learn">${s.trim()}</span>`).join('') : '<span class="req-tag learn">None</span>';
  let offersToTeach = request.teaches ? request.teaches.split(',').map(s => `<span class="req-tag teach">${s.trim()}</span>`).join('') : '<span class="req-tag teach">None</span>';

  return `
    <div class="req-card req-card-request req-card-${type}">
      <div class="req-main">
        <div class="req-user">
            <img src="${avatar}" alt="${request.name}" class="req-avatar" loading="lazy" decoding="async">
            <div class="req-user-info">
                <h4>${request.name}</h4>
                <span class="req-role">${roleText}</span>
                ${locationHtml}
                <span class="req-time">${timeLabel}</span>
            </div>
        </div>
        <div class="req-skills">
            <div class="req-skill-col req-info-card req-info-learning">
                <span class="req-label">${type === 'incoming' ? 'Wants to Learn' : 'Learning Skill'}</span>
                <div class="req-tags">${wantsToLearn}</div>
            </div>
            <div class="req-skill-col req-info-card req-info-teaching">
                <span class="req-label">${type === 'incoming' ? 'Offers to Teach' : 'Teaching Skill'}</span>
                <div class="req-tags">${offersToTeach}</div>
            </div>
            ${type === 'incoming' ? buildSkillMatchHtml(request) : `<div class="req-skill-col req-match-compact"><span class="req-label">Status</span><div class="req-tags">${buildStatusBadge(request.status)}</div></div>`}
        </div>
      </div>
      <div class="req-actions">
        <div class="req-left-actions request-primary-actions">
          ${actionHtml}
        </div>
        <div class="req-right-actions">
          ${viewProfileHtml}
        </div>
      </div>
    </div>
  `;
}

function buildMatchCard(match) {
  const avatar = match.avatar_url || '';
  const timeDate = match.matched_at ? new Date(match.matched_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recently';
  const locationHtml = match.location && match.location !== 'Remote' ? `<span class="req-loc"><i class="fa-solid fa-location-dot"></i> ${match.location}</span>` : '<span class="req-loc"><i class="fa-solid fa-globe"></i> Remote</span>';

  const pairs = Array.isArray(match.match_pairs) ? match.match_pairs : [];
  const youLearn = pairs.find((pair) => pair.direction === 'they_teach_you')?.your_skill || 'Skill';
  const theyLearn = pairs.find((pair) => pair.direction === 'you_teach_them')?.your_skill || 'Skill';
  const percent = Number(match.match_percentage || 96);

  return `
    <div class="req-card req-card-match">
      <div class="req-user">
          <img src="${avatar}" alt="${match.name}" class="req-avatar" loading="lazy" decoding="async">
          <div class="req-user-info">
              <h4>${match.name}</h4>
              <span class="req-role">${match.role || 'Skill Partner'}</span>
              ${locationHtml}
              <span class="req-time">Matched ${timeDate}</span>
          </div>
      </div>
      <div class="req-skills match-skills">
          <div class="req-skill-col req-info-card req-info-learning">
              <span class="req-label">You Learn</span>
              <div class="req-tags"><span class="req-tag learn">${youLearn}</span></div>
          </div>
          <div class="req-skill-col req-info-card req-info-teaching">
              <span class="req-label">You Teach</span>
              <div class="req-tags"><span class="req-tag teach">${theyLearn}</span></div>
          </div>
      </div>
      <div class="req-actions">
          <div class="match-meta premium-match-meta">
              <span class="online-dot"></span>
              <span class="match-date">${percent}% Match</span>
          </div>
          <button class="btn-outline-primary" data-action="message" data-user-id="${match.other_id}" data-request-id="${match.request_id}"><i class="fa-regular fa-message"></i> View Chat</button>
          <button class="request-menu-btn" type="button" data-action="view-profile" data-user-id="${match.other_id}" aria-label="More actions"><i class="fa-solid fa-ellipsis"></i></button>
      </div>
    </div>
  `;
}

function handleMessage(userId, requestId) {
  if (!userId || !requestId) {
    showToast('Invalid chat session.');
    return;
  }
  window.location.href = `/chat?user_id=${userId}&request_id=${requestId}`;
}

function viewProfile(userId) {
  if (!userId) {
    showToast('Profile unavailable.');
    return;
  }
  window.location.href = `/profile/${userId}`;
}

function payToUnlock(requestId) {
  function paymentErrorMessage(data) {
    if (!data) return 'Payment failed. Please try again';
    if (data.details && data.details.phonepe_response) return data.details.phonepe_response;
    if (data.details && data.details.exception) return data.details.exception;
    return data.error || 'Payment failed. Please try again';
  }

  fetch('/api/payment/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request_id: requestId })
  })
  .then(resp => resp.json())
  .then(data => {
    if (data.error) {
      SkillFlowUI.error(paymentErrorMessage(data));
      return;
    }

    if (data.payment_url) {
      window.location.href = data.payment_url;
      return;
    }

    if (data.redirect_url) {
      window.location.href = data.redirect_url;
      return;
    }

    SkillFlowUI.error('Payment failed. Please try again');
  })
  .catch(() => SkillFlowUI.error('Payment failed. Please try again'));
}

function acceptRequest(requestId) {
  fetch(requestsApi.accept, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request_id: requestId })
  })
    .then((resp) => resp.json())
    .then((data) => {
      if (data.success) {
        SkillFlowUI.success('Request accepted successfully.');
        fetchAllTabs();
      } else {
        SkillFlowUI.error(data.error || 'Unable to accept this request.');
      }
    })
    .catch(() => SkillFlowUI.error('Unable to accept request.'));
}

function rejectRequest(requestId) {
  fetch(requestsApi.reject, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request_id: requestId })
  })
    .then((resp) => resp.json())
    .then((data) => {
      if (data.success) {
        SkillFlowUI.success('Request declined.');
        fetchAllTabs();
      } else {
        SkillFlowUI.error(data.error || 'Unable to reject this request.');
      }
    })
    .catch(() => SkillFlowUI.error('Unable to reject request.'));
}

function cancelRequest(requestId) {
  fetch(requestsApi.cancel, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request_id: requestId, reason: 'Wrong request sent' })
  })
    .then((resp) => resp.json())
    .then((data) => {
      if (data.success) {
        SkillFlowUI.success('Request unsent.');
        fetchAllTabs();
      } else {
        SkillFlowUI.error(data.error || 'Unable to unsend this request.');
      }
    })
    .catch(() => SkillFlowUI.error('Unable to unsend request.'));
}

function renderIncomingRequests(data) {
  const container = document.getElementById('incoming');
  const requests = data && data.requests ? data.requests : requestPageState.incoming;
  const filtered = filterItems(requests, 'incoming');
  if (!filtered || filtered.length === 0) {
    container.innerHTML = '<p class="text-muted">No incoming requests at the moment.</p>';
    return;
  }
  container.innerHTML = `<div class="request-list request-list-incoming">` + filtered.map((item) => buildRequestCard(item, 'incoming')).join('') + `</div><button class="request-view-more" type="button">View More Incoming</button>`;
}

function renderSentRequests(data) {
  const container = document.getElementById('sent');
  const requests = data && data.requests ? data.requests : requestPageState.sent;
  const filtered = filterItems(requests, 'sent');
  if (!filtered || filtered.length === 0) {
    container.innerHTML = '<p class="text-muted">No sent requests at the moment.</p>';
    return;
  }
  container.innerHTML = `<div class="request-list request-list-sent">` + filtered.map((item) => buildRequestCard(item, 'sent')).join('') + `</div><button class="request-view-more" type="button">View More Sent</button>`;
}

function renderMatches(data) {
  const container = document.getElementById('matches');
  const matches = data && data.matches ? data.matches : requestPageState.matches;
  const filtered = filterItems(matches, 'matches');
  if (!filtered || filtered.length === 0) {
    container.innerHTML = '<p class="text-muted">No active matches at the moment.</p>';
    return;
  }
  container.innerHTML = `<div class="request-list request-list-matches">` + filtered.map((item) => buildMatchCard(item)).join('') + `</div><button class="request-view-more" type="button">View All Matches</button>`;
}

function renderAllFromState() {
  updateRequestCounts();
  renderIncomingRequests({ requests: requestPageState.incoming });
  renderSentRequests({ requests: requestPageState.sent });
  renderMatches({ matches: requestPageState.matches });
}

function fetchAllTabs() {
  fetch(requestsApi.incoming)
    .then((res) => res.json())
    .then((data) => {
      requestPageState.incoming = data.requests || [];
      updateRequestCounts();
      renderIncomingRequests(data);
    })
    .catch(() => showToast('Unable to load incoming requests.'));

  fetch(requestsApi.sent)
    .then((res) => res.json())
    .then((data) => {
      requestPageState.sent = data.requests || [];
      updateRequestCounts();
      renderSentRequests(data);
    })
    .catch(() => showToast('Unable to load sent requests.'));

  fetch(requestsApi.matches)
    .then((res) => res.json())
    .then((data) => {
      requestPageState.matches = data.matches || [];
      updateRequestCounts();
      renderMatches(data);
    })
    .catch(() => showToast('Unable to load matches.'));
}

function initPage() {
  const searchInput = document.getElementById('requestSearchInput');
  const statusFilter = document.getElementById('requestStatusFilter');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      requestPageState.query = searchInput.value;
      renderAllFromState();
    });
  }
  if (statusFilter) {
    statusFilter.addEventListener('change', () => {
      requestPageState.status = statusFilter.value;
      renderAllFromState();
    });
  }
  document.querySelectorAll('.tab-link').forEach((button) => {
    button.addEventListener('click', (e) => {
        e.preventDefault();
        switchTab(button.dataset.tab);
    });
  });
  document.querySelector('.requests-content')?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;

    const requestId = button.dataset.requestId;
    if (button.dataset.action === 'accept') {
      acceptRequest(requestId);
    } else if (button.dataset.action === 'reject') {
      rejectRequest(requestId);
    } else if (button.dataset.action === 'cancel') {
      cancelRequest(requestId);
    } else if (button.dataset.action === 'message') {
      handleMessage(button.dataset.userId, requestId);
    } else if (button.dataset.action === 'view-profile') {
      viewProfile(button.dataset.userId);
    }
  });
  fetchAllTabs();
}

window.addEventListener('DOMContentLoaded', initPage);
