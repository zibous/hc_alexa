// frontend/static/js/switch-card.js – Apple-Style Power Switch

export function renderSwitch(d) {
    const isOn = d.state === 'ON';
    const glowClass = isOn ? 'switch-on' : '';

    if (d.protocol === 'hc_bosch') {
        const job = d.start_status || {};
        const active = ['powering_on', 'waiting_for_bosch', 'waiting_for_ready', 'start_queued', 'start_requested'].includes(job.status);
        const message = job.status && job.status !== 'idle' ? job.message : '';
        return `
        <div class="switch-card bosch-control">
          <span class="switch-label">Sonoff Strom: ${isOn ? 'Ein' : 'Aus'}</span>
          <button class="bosch-start-btn" data-action="start" data-id="${d.id}" ${active ? 'disabled' : ''}>
            ${active ? 'Start läuft …' : 'Auto 45–65° starten'}
          </button>
          <span class="bosch-start-status" aria-live="polite">${escapeHtml(message)}</span>
        </div>`;
    }

    return `
    <div class="switch-card ${glowClass}">
      <div class="switch-btn" data-action="power" data-id="${d.id}" data-state="${d.state || 'OFF'}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="M12 2v6"/>
          <circle cx="12" cy="14" r="8"/>
        </svg>
      </div>
      <span class="switch-label">${isOn ? 'Ein' : 'Aus'}</span>
    </div>`;
}

export function initSwitchEvents(actionHandler) {
    document.querySelectorAll('.bosch-start-btn').forEach(button => {
        button.addEventListener('click', async () => {
            button.disabled = true;
            button.textContent = 'Start wird angefordert …';
            const card = button.closest('.device-card');
            const message = card?.querySelector('.bosch-start-status');
            try {
                const result = await actionHandler(button.dataset.id, 'start', 'Auto2');
                const job = result?.start_status || {};
                if (job.status === 'failed') {
                    button.disabled = false;
                    button.textContent = 'Auto 45–65° starten';
                } else {
                    button.textContent = 'Start läuft …';
                }
                if (message) message.textContent = job.message || 'Sonoff wird eingeschaltet';
            } catch (_) {
                button.disabled = false;
                button.textContent = 'Auto 45–65° starten';
                if (message) message.textContent = 'Start konnte nicht angefordert werden';
            }
        });
    });

    document.querySelectorAll('.switch-btn').forEach(el => {
        el.addEventListener('click', () => {
            const current = el.dataset.state;
            const next = current === 'ON' ? 'OFF' : 'ON';
            el.dataset.state = next;

            const card = el.closest('.device-card');
            const switchCard = card?.querySelector('.switch-card');
            const label = card?.querySelector('.switch-label');

            if (next === 'ON') {
                switchCard?.classList.add('switch-on');
                if (label) label.textContent = 'Ein';
            } else {
                switchCard?.classList.remove('switch-on');
                if (label) label.textContent = 'Aus';
            }

            actionHandler(el.dataset.id, 'power', next);
        });
    });
}

function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
}
