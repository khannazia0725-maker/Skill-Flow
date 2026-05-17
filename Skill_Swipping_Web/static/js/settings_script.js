document.addEventListener('DOMContentLoaded', () => {
  const avatarInput = document.getElementById('selectedAvatarUrl');
  const avatarPreview = document.getElementById('settingsAvatarPreview');
  const avatarButtons = document.querySelectorAll('.settings-avatar-option');

  avatarButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const avatarUrl = button.dataset.avatarUrl;
      if (!avatarUrl) return;

      if (avatarInput) avatarInput.value = avatarUrl;
      if (avatarPreview) avatarPreview.src = avatarUrl;

      avatarButtons.forEach((item) => item.classList.toggle('selected', item === button));
    });
  });
});
