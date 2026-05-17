// Dashboard Page Specific JS
document.addEventListener('DOMContentLoaded', () => {
    // Intercept Dashboard Skills Form
    const dashboardSkillsForm = document.getElementById('dashboardSkillsForm');
    
    if (dashboardSkillsForm) {
        dashboardSkillsForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const skillsOffered = document.getElementById('dbSkillsOffered').value;
            const skillsWanted = document.getElementById('dbSkillsWanted').value;
            
            fetch('/update_skills', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    skills_offered: skillsOffered,
                    skills_wanted: skillsWanted
                })
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    // Update the tags in the DOM
                    updateTags('tagsOffered', data.skills_offered, 'badge-purple');
                    updateTags('tagsWanted', data.skills_wanted, 'badge-secondary');
                    
                    SkillFlowUI.success('Skills updated successfully!');
                } else {
                    SkillFlowUI.error(data.error || 'Unable to update skills.');
                }
            })
            .catch(err => {
                console.error('Fetch error:', err);
                SkillFlowUI.error('Failed to save skills.');
            });
        });
    }

    const claimRewardButton = document.getElementById('btnClaimReward');
    if (claimRewardButton) {
        claimRewardButton.addEventListener('click', () => {
            claimRewardButton.disabled = true;
            const originalText = claimRewardButton.textContent;
            claimRewardButton.textContent = 'Claiming...';
            fetch('/api/reward/claim', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            })
            .then((res) => res.json())
            .then((data) => {
                if (data.success) {
                    claimRewardButton.textContent = 'Claimed';
                    SkillFlowUI.success(`Daily reward claimed. +${data.xp_awarded || 20} XP`);
                } else {
                    claimRewardButton.disabled = false;
                    claimRewardButton.textContent = originalText;
                    SkillFlowUI.error(data.error || 'Unable to claim reward.');
                }
            })
            .catch(() => {
                claimRewardButton.disabled = false;
                claimRewardButton.textContent = originalText;
                SkillFlowUI.error('Failed to claim reward.');
            });
        });
    }

    document.querySelectorAll('.monthly-activity-card .line-chart-points circle').forEach((point) => {
        const chart = point.closest('.mini-line-chart');
        const tooltip = chart ? chart.querySelector('.line-chart-tooltip') : null;
        if (!chart || !tooltip) return;

        point.addEventListener('mouseenter', () => {
            tooltip.textContent = point.dataset.tooltip || '';
            tooltip.classList.add('is-visible');
        });

        point.addEventListener('mousemove', (event) => {
            const rect = chart.getBoundingClientRect();
            tooltip.style.left = `${event.clientX - rect.left}px`;
            tooltip.style.top = `${event.clientY - rect.top}px`;
        });

        point.addEventListener('mouseleave', () => {
            tooltip.classList.remove('is-visible');
        });
    });

    document.querySelectorAll('.monthly-activity-card .line-chart-path').forEach((path) => {
        const length = path.getTotalLength();
        path.style.strokeDasharray = length;
        path.style.strokeDashoffset = length;
        path.getBoundingClientRect();
        path.style.transition = 'stroke-dashoffset 900ms cubic-bezier(0.22, 1, 0.36, 1)';
        path.style.strokeDashoffset = '0';
    });
    
    function updateTags(containerId, skillsString, badgeClass) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';
        
        if (!skillsString) return;
        
        const skills = skillsString.split(',').map(s => s.trim()).filter(s => s);
        skills.forEach(skill => {
            const span = document.createElement('span');
            span.className = `badge ${badgeClass}`;
            span.textContent = skill;
            container.appendChild(span);
        });
    }
});

window.showRequestStatusToast = function(status, label) {
    const messages = {
        pending: 'You already sent a request to this user.',
        accepted: 'Chat access is available for this matched user.',
        matched: 'Your request was accepted. You are already matched with this user.',
        unlocked: 'Chat is already unlocked for this matched user.'
    };
    const message = label === 'Request Pending'
        ? 'A request with this user is already pending.'
        : (messages[status] || 'This request status is already updated.');
    if (window.SkillFlowUI && typeof SkillFlowUI.success === 'function') {
        SkillFlowUI.success(message);
    }
};

// Function to send request from dashboard
window.sendRequestDashboard = function(receiverId, skillRequested, skillOffered) {
    if (!receiverId) return;
    const button = document.querySelector(`.btn-send-request[data-receiver-id="${receiverId}"]`);
    if (button) {
        button.disabled = true;
        button.textContent = 'Sending...';
    }
    
    fetch('/api/request/send', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            receiver_id: receiverId,
            skill_requested: skillRequested.trim() || 'Skill',
            skill_offered: skillOffered.trim() || 'Skill'
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            const relationship = data.relationship || {};
            const label = relationship.status === 'matched'
                ? 'Already Matched'
                : relationship.status === 'unlocked'
                    ? 'Unlocked'
                : relationship.status === 'accepted'
                    ? 'Accepted'
                : (relationship.label || data.message || 'Request Sent');
            if (button) {
                button.textContent = label;
                button.disabled = false;
                button.classList.add('request-status-button');
                button.dataset.requestStatus = relationship.status || 'pending';
                button.dataset.requestLabel = label;
                button.removeAttribute('onclick');
                button.addEventListener('click', () => showRequestStatusToast(button.dataset.requestStatus, button.dataset.requestLabel));
            }
            if (!data.already_exists) SkillFlowUI.success('Request sent successfully!');
        } else {
            if (button) {
                button.disabled = false;
                button.textContent = 'Send Request';
            }
            SkillFlowUI.error(data.error || 'Failed to send request.');
        }
    })
    .catch(err => {
        console.error('Fetch error:', err);
        if (button) {
            button.disabled = false;
            button.textContent = 'Send Request';
        }
        SkillFlowUI.error('Failed to send request.');
    });
};
