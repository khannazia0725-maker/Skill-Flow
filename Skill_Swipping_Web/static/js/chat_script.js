document.addEventListener('DOMContentLoaded', () => {
  const app = document.getElementById('chatApp');
  if (!app) return;

  const currentUserId = Number(app.dataset.userId);
  const chatList = document.getElementById('chatList');
  const chatCount = document.getElementById('chatCount');
  const emptyState = document.getElementById('emptyState');
  const activeChat = document.getElementById('activeChat');
  const activeAvatarButton = document.getElementById('activeAvatarButton');
  const activeAvatar = document.getElementById('activeAvatar');
  const activeName = document.getElementById('activeName');
  const unlockBtn = document.getElementById('unlockBtn');
  const unfollowChatBtn = document.getElementById('unfollowChatBtn');
  const globalUnlockBtn = document.getElementById('globalUnlockBtn');
  const lockBanner = document.getElementById('lockBanner');
  const contactBox = document.getElementById('contactBox');
  const messagesContainer = document.getElementById('messagesContainer');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const sendBtn = document.getElementById('sendBtn');
  const chatListSearch = document.getElementById('chatListSearch');
  const chatFilterTabs = document.querySelectorAll('[data-chat-filter]');

  let chats = [];
  let active = null;
  let pollTimer = null;
  let chatSearchQuery = '';
  let chatFilter = 'all';

  const paymentStatus = new URLSearchParams(window.location.search).get('payment_status');
  if (paymentStatus === 'success') {
    SkillFlowUI.success('Chat unlocked successfully.');
    window.history.replaceState({}, '', window.location.pathname + window.location.search.replace(/([?&])payment_status=success&?/, '$1').replace(/[?&]$/, ''));
  } else if (paymentStatus === 'failed') {
    SkillFlowUI.error('Payment failed. Please try again.');
    window.history.replaceState({}, '', window.location.pathname + window.location.search.replace(/([?&])payment_status=failed&?/, '$1').replace(/[?&]$/, ''));
  }

  function avatarFor(chat) {
    return chat.avatar_url || '';
  }

  function escapeHTML(value) {
    const div = document.createElement('div');
    div.textContent = value || '';
    return div.innerHTML;
  }

  function formatTime(value) {
    if (!value) return '';
    const date = new Date(value);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function filteredChats() {
    const query = chatSearchQuery.trim().toLowerCase();
    return chats.filter((chat) => {
      const searchable = [
        chat.name,
        chat.username,
        chat.last_message,
        chat.status_label,
        chat.location,
        chat.skill_requested,
        chat.skill_offered
      ].filter(Boolean).join(' ').toLowerCase();
      const queryMatch = !query || searchable.includes(query);
      const filterMatch = chatFilter === 'all'
        || (chatFilter === 'unread' && Number(chat.unread_count || 0) > 0)
        || (chatFilter === 'groups' && chat.is_group);
      return queryMatch && filterMatch;
    });
  }

  function uniqueChatsByUser(chatRows) {
    const byUser = new Map();
    (chatRows || []).forEach((chat) => {
      const key = String(chat.other_id || chat.username || chat.request_id);
      const existing = byUser.get(key);
      if (!existing) {
        byUser.set(key, chat);
        return;
      }

      const existingTime = new Date(existing.last_message_at || existing.unlock_date || 0).getTime();
      const nextTime = new Date(chat.last_message_at || chat.unlock_date || 0).getTime();
      if ((chat.is_unlocked && !existing.is_unlocked) || nextTime > existingTime) {
        byUser.set(key, chat);
      }
    });
    return Array.from(byUser.values());
  }

  function renderChatList() {
    chatCount.textContent = chats.length;
    const visibleChats = filteredChats();
    if (!visibleChats.length) {
      chatList.innerHTML = '<div class="chat-empty">No accepted chats yet. Accept a request to start.</div>';
      return;
    }

    chatList.innerHTML = visibleChats.map((chat) => {
      const statusText = escapeHTML(chat.status_label || (chat.is_unlocked ? 'Unlocked' : 'Locked'));
      const unreadCount = Number(chat.unread_count || 0);
      return `
        <button class="chat-list-item ${active && active.request_id === chat.request_id ? 'active' : ''}" type="button" data-request-id="${chat.request_id}">
          <span class="chat-list-avatar-wrap">
            <img class="chat-list-avatar" src="${avatarFor(chat)}" alt="${escapeHTML(chat.name)}">
            <span class="chat-online-dot"></span>
          </span>
          <span>
            <span class="chat-list-name">${escapeHTML(chat.name)}</span>
            <span class="chat-list-preview">${escapeHTML(chat.last_message || statusText)}</span>
          </span>
          <span class="chat-list-side">
            <small>${formatTime(chat.last_message_at || chat.unlock_date)}</small>
            ${unreadCount ? `<b>${unreadCount}</b>` : ''}
          </span>
        </button>
      `;
    }).join('');

    chatList.querySelectorAll('.chat-list-item').forEach((button) => {
      button.addEventListener('click', () => openChat(button.dataset.requestId));
    });
  }

  function setChatState(chat) {
    active = chat;
    emptyState.hidden = true;
    activeChat.hidden = false;
    activeAvatar.src = avatarFor(chat);
    activeName.textContent = chat.name;
    if (activeAvatarButton) activeAvatarButton.dataset.userId = chat.other_id || '';

    const expired = chat.payment_status === 'expired';
    const locked = !chat.is_unlocked;
    const lockedMessage = expired
      ? 'Your chat access has expired. Please unlock again to continue.'
      : (chat.lock_message || 'Chat locked. Complete payment to unlock chat.');
    unlockBtn.hidden = !locked;
    if (unfollowChatBtn) {
      unfollowChatBtn.hidden = false;
      unfollowChatBtn.dataset.requestId = chat.request_id;
      const isFollowing = chat.is_following !== false;
      unfollowChatBtn.classList.toggle('is-following', isFollowing);
      unfollowChatBtn.classList.toggle('is-not-following', !isFollowing);
      unfollowChatBtn.innerHTML = isFollowing
        ? '<i class="fa-solid fa-user-minus"></i><span>Unfollow</span>'
        : '<i class="fa-solid fa-user-plus"></i><span>Follow</span>';
      unfollowChatBtn.setAttribute('aria-label', isFollowing ? 'Unfollow user' : 'Follow user');
    }
    lockBanner.hidden = !locked;
    if (locked) {
      lockBanner.querySelector('span').textContent = lockedMessage;
    }
    chatInput.disabled = locked;
    sendBtn.disabled = locked;
    sendBtn.setAttribute('aria-disabled', String(locked));
    chatInput.placeholder = locked ? '' : 'Type your message...';
    chatForm.hidden = locked;
    messagesContainer.hidden = locked;
    if (locked) {
      messagesContainer.innerHTML = '';
      chatInput.value = '';
    }

    if (chat.is_unlocked && (chat.phone || chat.email)) {
      const phoneHtml = chat.phone ? `<p><i class="fa-solid fa-phone"></i> ${escapeHTML(chat.phone)}</p>` : '';
      const emailHtml = chat.email ? `<p><i class="fa-solid fa-envelope"></i> ${escapeHTML(chat.email)}</p>` : '';
      contactBox.innerHTML = `${phoneHtml}${emailHtml}`;
      contactBox.hidden = false;
    } else {
      contactBox.innerHTML = '';
      contactBox.hidden = true;
    }

    renderChatList();
    if (locked) return;
    loadHistory();
  }

  function openChat(requestId) {
    const chat = chats.find((item) => String(item.request_id) === String(requestId));
    if (!chat) return;
    setChatState(chat);
    const url = new URL(window.location.href);
    url.searchParams.set('request_id', chat.request_id);
    url.searchParams.set('user_id', chat.other_id);
    window.history.replaceState({}, '', url);
  }

  function renderMessages(messages) {
    if (!messages.length) {
      messagesContainer.innerHTML = '<div class="chat-empty">No messages yet.</div>';
      return;
    }

    messagesContainer.innerHTML = messages.map((message) => {
      const isSent = Number(message.sender_id) === currentUserId;
      return `
        <div class="message ${isSent ? 'sent' : 'received'}">
          <div class="message-bubble">
            ${escapeHTML(message.message_text || message.content)}
            <span class="message-time">${formatTime(message.created_at)}</span>
          </div>
        </div>
      `;
    }).join('');
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function loadHistory() {
    if (!active) return;
    if (!active.is_unlocked) {
      messagesContainer.innerHTML = '';
      messagesContainer.hidden = true;
      return;
    }
    messagesContainer.hidden = false;

    fetch(`/api/chat/history?request_id=${encodeURIComponent(active.request_id)}`)
      .then((response) => response.json())
      .then((data) => {
        if (data.error) {
          if (data.is_unlocked === false || data.payment_status || data.request_status) {
            active = {
              ...active,
              is_unlocked: false,
              request_status: data.request_status || active.request_status,
              payment_status: data.payment_status || active.payment_status,
              lock_message: data.error
            };
            setChatState(active);
            return;
          }
          messagesContainer.innerHTML = `<div class="chat-empty">${escapeHTML(data.error)}</div>`;
          return;
        }
        renderMessages(data.messages || []);
      })
      .catch(() => {
        messagesContainer.innerHTML = '<div class="chat-empty">Unable to load messages.</div>';
      });
  }

  function loadChats() {
    fetch('/api/chat/list')
      .then((response) => response.json())
      .then((data) => {
        if (data.error) {
          chatList.innerHTML = `<div class="chat-empty">${escapeHTML(data.error)}</div>`;
          return;
        }

        chats = uniqueChatsByUser(data.chats || []);
        renderChatList();
        const selectedRequestId = app.dataset.selectedRequestId;
        const selectedUserId = app.dataset.selectedUserId;
        const selectedChat = chats.find((chat) => (
          selectedRequestId && String(chat.request_id) === String(selectedRequestId)
        ) || (
          selectedUserId && String(chat.other_id) === String(selectedUserId)
        ));

        if (!active && selectedChat) {
          setChatState(selectedChat);
          return;
        }

        if (active) {
          const refreshedActive = chats.find((chat) => String(chat.request_id) === String(active.request_id));
          if (refreshedActive) {
            active = refreshedActive;
            setChatState(refreshedActive);
            return;
          }
        }

        active = null;
        activeChat.hidden = true;
        emptyState.hidden = false;
      })
      .catch(() => {
        chatList.innerHTML = '<div class="chat-empty">Unable to load accepted chats.</div>';
      });
  }

  function sendMessage() {
    const content = chatInput.value.trim();
    if (!active || !content) return;
    if (!active.is_unlocked) {
      SkillFlowUI.error(active.lock_message || 'Chat locked. Complete payment to unlock chat.');
      return;
    }

    fetch('/api/chat/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        request_id: active.request_id,
        receiver_id: active.other_id,
        content
      })
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          chatInput.value = '';
          loadHistory();
          loadChats();
        } else {
          SkillFlowUI.error(data.error || 'Failed to send message');
          if (data.is_unlocked === false || data.payment_status || data.request_status) {
            active = {
              ...active,
              is_unlocked: false,
              request_status: data.request_status || active.request_status,
              payment_status: data.payment_status || active.payment_status,
              lock_message: data.error || active.lock_message
            };
          }
          loadChats();
        }
      })
      .catch(() => SkillFlowUI.error('Failed to send message'));
  }

  function payToUnlock() {
    if (!active) return;

    function paymentErrorMessage(data) {
      if (!data) return 'Payment initialization failed.';
      if (data.details && data.details.phonepe_response) return data.details.phonepe_response;
      if (data.details && data.details.exception) return data.details.exception;
      return data.error || 'Payment initialization failed.';
    }

    fetch('/api/payment/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ request_id: active.request_id })
    })
      .then((response) => response.json())
      .then((data) => {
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

        SkillFlowUI.error('Payment initialization failed.');
      })
      .catch(() => SkillFlowUI.error('Payment initialization failed.'));
  }

  function unlockFirstAvailableChat() {
    const lockedChat = chats.find((chat) => !chat.is_unlocked);
    if (!lockedChat) {
      SkillFlowUI.info(chats.length ? 'All accepted chats are already unlocked.' : 'No accepted chats available to unlock yet.');
      return;
    }

    setChatState(lockedChat);
    const url = new URL(window.location.href);
    url.searchParams.set('request_id', lockedChat.request_id);
    url.searchParams.set('user_id', lockedChat.other_id);
    window.history.replaceState({}, '', url);
    payToUnlock();
  }

  function requestUnfollowReason() {
    return new Promise((resolve) => {
      const overlay = document.createElement('div');
      overlay.className = 'sf-modal-overlay unfollow-premium-overlay';
      overlay.innerHTML = `
        <div class="sf-modal warning unfollow-premium-modal" role="dialog" aria-modal="true" aria-labelledby="unfollowTitle">
          <button class="sf-modal-close unfollow-premium-close" type="button" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
          <div class="unfollow-premium-head">
            <span class="sf-modal-icon unfollow-premium-icon"><i class="fa-solid fa-user-minus"></i></span>
            <div>
              <h2 class="sf-modal-title" id="unfollowTitle">Unfollow Skill Partner</h2>
              <p class="sf-modal-message">Choose a reason and optionally add more context before ending this skill exchange.</p>
            </div>
          </div>
          <div class="sf-modal-fields unfollow-premium-fields">
            <div class="sf-field unfollow-premium-field">
              <label for="unfollowReason">Select Reason</label>
              <select id="unfollowReason" name="reason" required>
                <option value="">Choose a reason</option>
                <option>No longer needed</option>
                <option>Not a good match</option>
                <option>Too slow to respond</option>
                <option>Irrelevant skills</option>
                <option>Found a better partner</option>
                <option>Communication issues</option>
                <option>Collaboration issues</option>
                <option>Others</option>
              </select>
            </div>
            <div class="sf-field unfollow-premium-field">
              <label for="unfollowOther">Additional Details <span>Optional</span></label>
              <textarea id="unfollowOther" name="custom_reason" rows="5" maxlength="250" placeholder="Write additional details..."></textarea>
              <small class="unfollow-char-count"><b id="unfollowCharCount">0</b>/250</small>
            </div>
          </div>
          <div class="sf-modal-actions unfollow-premium-actions">
            <button class="sf-btn sf-btn-secondary unfollow-cancel-btn" data-sf-cancel type="button">Cancel</button>
            <button class="sf-btn sf-btn-danger unfollow-confirm-btn" data-sf-confirm type="button">
              <i class="fa-solid fa-user-minus"></i>
              Unfollow
            </button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);

      const reasonInput = overlay.querySelector('#unfollowReason');
      const otherInput = overlay.querySelector('#unfollowOther');
      const charCount = overlay.querySelector('#unfollowCharCount');
      const close = (value) => {
        overlay.remove();
        resolve(value);
      };

      otherInput.addEventListener('input', () => {
        charCount.textContent = String(otherInput.value.length);
      });
      overlay.querySelector('.sf-modal-close').addEventListener('click', () => close(null));
      overlay.querySelector('[data-sf-cancel]').addEventListener('click', () => close(null));
      overlay.addEventListener('click', (event) => {
        if (event.target === overlay) close(null);
      });
      overlay.querySelector('[data-sf-confirm]').addEventListener('click', () => {
        const reason = reasonInput.value.trim();
        const customReason = otherInput.value.trim();
        if (!reason) {
          SkillFlowUI.info('Please select a reason before unfollowing.');
          return;
        }
        close({ reason, custom_reason: customReason });
      });
      reasonInput.focus();
    });
  }

  function clearActiveChatView() {
    active = null;
    activeChat.hidden = true;
    emptyState.hidden = false;
    messagesContainer.innerHTML = '';
    chatInput.value = '';
    const url = new URL(window.location.href);
    url.searchParams.delete('request_id');
    url.searchParams.delete('user_id');
    window.history.replaceState({}, '', url);
  }

  async function unfollowActiveChat() {
    if (!active) return;
    const reasonData = await requestUnfollowReason();
    if (!reasonData) return;

    fetch('/api/matches/remove', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        request_id: active.request_id,
        action_type: 'unfollow',
        reason: reasonData.reason,
        custom_reason: reasonData.custom_reason
      })
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          SkillFlowUI.success('Skill exchange ended.');
          clearActiveChatView();
          loadChats();
          return;
        }
        SkillFlowUI.error(data.error || 'Unable to unfollow this user.');
      })
      .catch(() => SkillFlowUI.error('Unable to unfollow this user.'));
  }

  chatForm.addEventListener('submit', (event) => {
    event.preventDefault();
    sendMessage();
  });
  unlockBtn.addEventListener('click', payToUnlock);
  if (unfollowChatBtn) {
    unfollowChatBtn.addEventListener('click', unfollowActiveChat);
  }
  activeAvatarButton?.addEventListener('click', () => {
    const userId = activeAvatarButton.dataset.userId;
    if (userId) window.location.href = `/profile/${encodeURIComponent(userId)}`;
  });
  chatListSearch?.addEventListener('input', () => {
    chatSearchQuery = chatListSearch.value;
    renderChatList();
  });
  chatFilterTabs.forEach((button) => {
    button.addEventListener('click', () => {
      chatFilter = button.dataset.chatFilter;
      chatFilterTabs.forEach((tab) => tab.classList.toggle('active', tab === button));
      renderChatList();
    });
  });
  globalUnlockBtn?.addEventListener('click', unlockFirstAvailableChat);

  loadChats();
  pollTimer = window.setInterval(() => {
    if (active && active.is_unlocked) loadHistory();
  }, 5000);
  window.addEventListener('beforeunload', () => window.clearInterval(pollTimer));
});
