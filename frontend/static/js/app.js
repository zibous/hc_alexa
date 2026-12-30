// frontend/static/js/app.js – Einstiegspunkt
import { fetchDevices, sendCommand } from './api.js';
import { renderDevices } from './render.js';
import { initTheme } from './theme.js';

const POLL_INTERVAL = 10_000;
let devices = [];

async function loadDashboard(initialLoad = false) {
    const controller = new AbortController();
    const timeout = initialLoad ? setTimeout(() => controller.abort(), 20_000) : null;
    try {
        devices = await fetchDevices({ signal: controller.signal });
        renderDevices(devices, handleAction);
        updateStatus(`${devices.length} Geräte · ${new Date().toLocaleTimeString('de-DE')}`);
    } catch (err) {
        updateStatus('Verbindung fehlgeschlagen');
        console.error('Ladefehler:', err);
    } finally {
        if (timeout) clearTimeout(timeout);
        if (initialLoad) {
            const loader = document.getElementById('appLoader');
            loader?.classList.add('is-hidden');
            setTimeout(() => loader?.remove(), 300);
        }
    }
}

async function handleAction(deviceId, action, value) {
    try {
        const result = await sendCommand(deviceId, action, value);
        // Lokalen State sofort updaten (kein Server-Refresh nötig)
        const device = devices.find(d => d.id === deviceId);
        if (device) {
            if (action === 'power') device.state = value;
            if (action === 'brightness') device.brightness = value;
            if (action === 'position') device.position = value;
            if (action === 'temperature') device.temperature = value;
            if (action === 'system_mode') device.system_mode = value;
            if (action === 'start') device.start_status = result.start_status;
        }
        setTimeout(() => loadDashboard(), 700);
        return result;
    } catch (err) {
        console.error('Steuerfehler:', err);
        throw err;
    }
}

function updateStatus(text) {
    const el = document.getElementById('headerStatus');
    if (el) el.textContent = text;
}

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    loadDashboard(true);
    setInterval(() => loadDashboard(), POLL_INTERVAL);
});
