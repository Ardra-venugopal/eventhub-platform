const form = document.getElementById("event-form");
const eventsDiv = document.getElementById("events-grid");
const currentUsername = document.getElementById("current-username");
const toast = document.getElementById("toast");
const organizerEventsDiv = document.getElementById("organizer-events-grid");
const organizerEmpty = document.getElementById("organizer-empty");
const dashboardList = document.getElementById("dashboard-list");
const dashboardEmpty = document.getElementById("dashboard-empty");
const emptyState = document.getElementById("empty-state");
const statEvents = document.getElementById("stat-events");
const statTotalReg = document.getElementById("stat-total-reg");
const statApproved = document.getElementById("stat-approved");
const statPending = document.getElementById("stat-pending");
const statRejected = document.getElementById("stat-rejected");

const REGISTRATIONS_KEY = "eventhubRegistrations";

function getRegistrations() {
    try {
        const raw = localStorage.getItem(REGISTRATIONS_KEY);
        if (!raw) return [];

        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;

        if (parsed && typeof parsed === "object") {
            return Object.entries(parsed).map(([eventId, reg]) => ({
                id: reg.id || `${eventId}-${reg.name || "unknown"}`,
                eventId,
                name: reg.name || "Unknown",
                timestamp: reg.timestamp || new Date().toISOString(),
                status: reg.status || "pending"
            }));
        }

        return [];
    } catch (err) {
        console.error("Failed to read registrations from localStorage:", err);
        return [];
    }
}

function saveRegistrations(registrations) {
    localStorage.setItem(REGISTRATIONS_KEY, JSON.stringify(registrations));
}

function countRegistrationsByStatus(registrations, status) {
    return registrations.filter(reg => reg.status === status).length;
}

function getUserRegistration(eventId, username) {
    if (!username) return undefined;
    const normalizedName = username.trim().toLowerCase();
    return getRegistrations().find(reg => reg.eventId === eventId && reg.name.trim().toLowerCase() === normalizedName);
}

function countRegistrationsForEvent(eventId, registrations) {
    return registrations.filter(reg => reg.eventId === eventId && reg.status !== "rejected").length;
}

function renderOrganizerEvents(events) {
    if (!organizerEventsDiv || !organizerEmpty) return;

    if (events.length === 0) {
        organizerEventsDiv.innerHTML = "";
        organizerEmpty.classList.remove("hidden");
        return;
    }

    organizerEmpty.classList.add("hidden");
    organizerEventsDiv.innerHTML = events.map(event => {
        return `
            <div class="event-card">
                <div class="event-banner">
                    <div class="event-banner-title">${event.title}</div>
                </div>
                <div class="event-content">
                    <div class="event-details">
                        <div class="detail-item">📅 ${new Date(event.date).toLocaleString()}</div>
                        <div class="detail-item">📍 ${event.location}</div>
                        <div class="detail-item">👥 Capacity: ${event.capacity}</div>
                        <div class="detail-item">🏷️ ${event.type === "approval" ? "Approval-based" : "Open"}</div>
                    </div>
                    <p class="event-description">${event.description || ''}</p>
                </div>
            </div>
        `;
    }).join("");
}

function updateDashboard(events, registrations) {
    if (!statEvents || !statTotalReg || !statApproved || !statPending || !statRejected || !dashboardList || !dashboardEmpty) return;

    statEvents.textContent = events.length;
    statTotalReg.textContent = registrations.length;
    statApproved.textContent = countRegistrationsByStatus(registrations, "approved");
    statPending.textContent = countRegistrationsByStatus(registrations, "pending");
    statRejected.textContent = countRegistrationsByStatus(registrations, "rejected");

    const pendingRegistrations = registrations
        .filter(reg => reg.status === "pending")
        .map(reg => {
            const event = events.find(e => e.id === reg.eventId);
            const title = event ? event.title : "Unknown event";
            return `
                <div class="pending-card">
                    <div>
                        <strong>${reg.name}</strong> requested access for <strong>${title}</strong>.
                    </div>
                    <div class="pending-actions">
                        <button class="btn-approve" data-registration-id="${reg.id}">Approve</button>
                        <button class="btn-reject" data-registration-id="${reg.id}">Reject</button>
                    </div>
                </div>
            `;
        });

    if (pendingRegistrations.length === 0) {
        dashboardList.innerHTML = "";
        dashboardEmpty.classList.remove("hidden");
        return;
    }

    dashboardEmpty.classList.add("hidden");
    dashboardList.innerHTML = pendingRegistrations.join("");

    dashboardList.querySelectorAll(".btn-approve").forEach(button => {
        button.addEventListener("click", () => {
            const registrationId = button.dataset.registrationId;
            const updated = registrations.map(reg => reg.id === registrationId ? { ...reg, status: "approved" } : reg);
            saveRegistrations(updated);
            loadEvents();
            showToast("Registration approved.");
        });
    });

    dashboardList.querySelectorAll(".btn-reject").forEach(button => {
        button.addEventListener("click", () => {
            const registrationId = button.dataset.registrationId;
            const updated = registrations.map(reg => reg.id === registrationId ? { ...reg, status: "rejected" } : reg);
            saveRegistrations(updated);
            loadEvents();
            showToast("Registration rejected.");
        });
    });
}

function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove("hidden");
    toast.style.opacity = "1";
    toast.style.transform = "translateY(0)";

    window.clearTimeout(showToast.timeoutId);
    showToast.timeoutId = window.setTimeout(() => {
        toast.classList.add("hidden");
        toast.style.opacity = "0";
        toast.style.transform = "translateY(100px)";
    }, 3000);
}

function updateButtonState(button, registration) {
    if (!registration) return;

    button.textContent = registration.status === "pending" ? "Pending" : "Registered";
    button.classList.add(registration.status === "pending" ? "pending" : "registered");
    button.disabled = true;
}

async function loadEvents() {
    try {
        const res = await fetch("http://localhost:8000/events");
        const data = await res.json();
        const registrations = getRegistrations();
        const username = currentUsername?.value?.trim();

        eventsDiv.innerHTML = "";
        if (emptyState) emptyState.classList.add("hidden");

        if (data.length === 0) {
            eventsDiv.innerHTML = "";
            if (emptyState) emptyState.classList.remove("hidden");
            renderOrganizerEvents([]);
            updateDashboard([], registrations);
            return;
        }

        data.forEach(e => {
            const registration = username ? registrations.find(reg => reg.eventId === e.id && reg.name.trim().toLowerCase() === username.toLowerCase()) : undefined;
            const filledCount = countRegistrationsForEvent(e.id, registrations);
            const isFull = e.capacity !== undefined && e.capacity !== null && filledCount >= e.capacity;
            const buttonText = registration
                ? (registration.status === "pending" ? "Pending" : "Registered")
                : (isFull ? "Full" : "Register");
            const buttonDisabled = registration || isFull;

            eventsDiv.innerHTML += `
            <div class="event-card">
                <div class="event-banner">
                    <div class="event-banner-title">${e.title}</div>
                </div>
                <div class="event-content">
                    <div class="event-details">
                        <div class="detail-item">📅 ${new Date(e.date).toLocaleString()}</div>
                        <div class="detail-item">📍 ${e.location}</div>
                        <div class="detail-item">👥 ${filledCount} / ${e.capacity}</div>
                        <div class="detail-item">🏷️ ${e.type === "approval" ? "Approval-based" : "Open"}</div>
                    </div>
                    <p class="event-description">${e.description || ''}</p>
                    <button class="btn-register" data-event-id="${e.id}" data-event-type="${e.type}" data-event-capacity="${e.capacity}" ${buttonDisabled ? 'disabled' : ''}>${buttonText}</button>
                </div>
            </div>
            `;
        });

        const registerButtons = eventsDiv.querySelectorAll(".btn-register");
        registerButtons.forEach(button => {
            const eventId = button.dataset.eventId;
            const eventType = button.dataset.eventType;
            const eventCapacity = parseInt(button.dataset.eventCapacity, 10);
            const filledCount = countRegistrationsForEvent(eventId, registrations);
            const isFull = eventCapacity && filledCount >= eventCapacity;
            const registration = username ? registrations.find(reg => reg.eventId === eventId && reg.name.trim().toLowerCase() === username.toLowerCase()) : undefined;
            if (registration) {
                updateButtonState(button, registration);
            }

            button.addEventListener("click", () => handleRegister(eventId, eventType, eventCapacity, isFull, button));
        });

        renderOrganizerEvents(data);
        updateDashboard(data, registrations);

    } catch (err) {
        console.error("Error loading events:", err);
    }
}

function handleRegister(eventId, eventType, eventCapacity, isFull, button) {
    const username = currentUsername?.value?.trim();

    if (!username) {
        alert("Please enter your name");
        currentUsername?.focus();
        return;
    }

    const registrations = getRegistrations();
    const normalizedName = username.toLowerCase();
    const existing = registrations.find(reg => reg.eventId === eventId && reg.name.trim().toLowerCase() === normalizedName);

    if (existing) {
        showToast("You have already registered for this event.");
        updateButtonState(button, existing);
        return;
    }

    if (isFull || (eventCapacity !== undefined && eventCapacity !== null && countRegistrationsForEvent(eventId, registrations) >= eventCapacity)) {
        button.textContent = "Full";
        button.disabled = true;
        button.classList.add("full");
        showToast("Event is full. No more registrations available.");
        return;
    }

    const status = eventType === "approval" ? "pending" : "approved";
    const newRegistration = {
        id: `reg_${Date.now()}`,
        eventId,
        name: username,
        timestamp: new Date().toISOString(),
        status
    };
    registrations.push(newRegistration);
    saveRegistrations(registrations);

    updateButtonState(button, newRegistration);
    showToast(status === "pending" ? "Registration submitted for approval." : `Registered successfully as ${username}!`);
    loadEvents();
}

if (form) {
    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const newEvent = {
            id: "evt_" + Date.now(),
            title: document.getElementById("event-title").value,
            date: document.getElementById("event-date").value,
            location: document.getElementById("event-location").value,
            type: document.getElementById("event-type").value,
            capacity: parseInt(document.getElementById("event-capacity").value, 10),
            description: document.getElementById("event-desc").value
        };

        try {
            const response = await fetch("http://localhost:8000/addEvent", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(newEvent)
            });

            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }

            form.reset();
            loadEvents();
            alert("Event Created Successfully!");
            showToast("Event published successfully.");

        } catch (err) {
            console.error("Error adding event:", err);
            showToast("Failed to create event. Check console for details.");
        }
    });
}

loadEvents();

const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));

        btn.classList.add('active');
        document.getElementById(btn.dataset.target).classList.add('active');
    });
});
