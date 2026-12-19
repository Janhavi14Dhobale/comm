
let parts = [];
let requests = [];

const icons = {
    Bearing: "⚙️",
    Sensor: "📡",
    Belt: "🔩",
    Valve: "🔧",
    Motor: "⚡",
    Other: "📦"
};


// -----------------------------------
// LOAD INVENTORY
// -----------------------------------

async function loadParts() {
    const grid = document.getElementById("partsGrid");
    const resultCount = document.getElementById("resultCount");

    grid.innerHTML = "<p>Loading inventory...</p>";
    resultCount.innerText = "Loading inventory...";

    try {
        const response = await fetch("/api/parts");

        if (!response.ok) {
            throw new Error("Could not load inventory.");
        }

        const data = await response.json();

        console.log("Inventory received from database:", data);

        if (!Array.isArray(data)) {
            throw new Error("Invalid inventory response.");
        }

        parts = data;

        updateLocationOptions();

        // Reset filters on initial loading
        document.getElementById("searchInput").value = "";
        document.getElementById("categoryFilter").value = "";
        document.getElementById("locationFilter").value = "";

        // Display every inventory item immediately
        displayParts(parts);

        updateStats();

    } catch (error) {
        console.error("Inventory loading error:", error);

        grid.innerHTML = "<p>Unable to load inventory.</p>";
        resultCount.innerText = "Inventory loading failed.";
    }
}


// -----------------------------------
// DISPLAY INVENTORY
// -----------------------------------

function displayParts(data) {
    const grid = document.getElementById("partsGrid");

    grid.innerHTML = "";

    document.getElementById("resultCount").innerText =
        data.length + (data.length === 1 ? " result" : " results");

    document.getElementById("emptyMessage").style.display =
        data.length === 0 ? "block" : "none";

    data.forEach(part => {
        const icon = icons[part.category] || "📦";
        const available = Number(part.quantity) > 0;

        const card = document.createElement("div");
        card.className = "part-card";

        card.innerHTML = `
            <div class="part-top">
                <span class="part-icon">${icon}</span>

                <span class="status ${available ? "" : "out"}">
                    ${available ? "IN STOCK" : "OUT OF STOCK"}
                </span>
            </div>

            <h3>${escapeHTML(part.name)}</h3>

            <p class="category">
                ${escapeHTML(part.category)}
            </p>

            <div class="details">
                <p>
                    🏭 Supplier:
                    <strong>${escapeHTML(part.supplier)}</strong>
                </p>

                <p>
                    📍 Location:
                    <strong>${escapeHTML(part.location)}</strong>
                </p>

                <p>
                    📦 Quantity:
                    <strong>${Number(part.quantity)} units</strong>
                </p>
            </div>

            <div class="part-bottom">
                <span class="price">
                    ₹${Number(part.price).toLocaleString("en-IN")}
                </span>

                <button
                    class="request-btn"
                    ${available ? "" : "disabled"}
                >
                    Request Part
                </button>
            </div>
        `;

        card.querySelector(".request-btn").addEventListener(
            "click",
            () => requestPart(part.id)
        );

        grid.appendChild(card);
    });
}


// -----------------------------------
// SAFE HTML DISPLAY
// -----------------------------------

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// -----------------------------------
// LOCATION FILTER
// -----------------------------------

function updateLocationOptions() {
    const dropdown = document.getElementById("locationFilter");

    const selected = dropdown.value;

    const locations = [
        ...new Set(
            parts.map(part => part.location).filter(Boolean)
        )
    ].sort();

    dropdown.innerHTML =
        '<option value="">All Locations</option>';

    locations.forEach(location => {
        const option = document.createElement("option");

        option.value = location;
        option.textContent = location;

        dropdown.appendChild(option);
    });

    if (locations.includes(selected)) {
        dropdown.value = selected;
    }
}


// -----------------------------------
// SEARCH AND FILTER
// -----------------------------------

function filterParts() {
    const search = document
        .getElementById("searchInput")
        .value.toLowerCase()
        .trim();

    const category =
        document.getElementById("categoryFilter").value;

    const location =
        document.getElementById("locationFilter").value;

    const filtered = parts.filter(part => {

        const matchesSearch =
            String(part.name).toLowerCase().includes(search) ||
            String(part.category).toLowerCase().includes(search) ||
            String(part.supplier).toLowerCase().includes(search) ||
            String(part.location).toLowerCase().includes(search);

        const matchesCategory =
            category === "" || part.category === category;

        const matchesLocation =
            location === "" || part.location === location;

        return matchesSearch &&
            matchesCategory &&
            matchesLocation;
    });

    displayParts(filtered);
}


// -----------------------------------
// DASHBOARD STATISTICS
// -----------------------------------

function updateStats() {
    document.getElementById("totalParts").innerText =
        parts.filter(part => Number(part.quantity) > 0).length;

    document.getElementById("totalSuppliers").innerText =
        new Set(parts.map(part => part.supplier)).size;

    document.getElementById("urgentCount").innerText =
        requests.length;
}


// -----------------------------------
// MODAL CONTROLS
// -----------------------------------

function openModal() {
    document.getElementById("inventoryModal").style.display = "flex";
}

function closeModal() {
    document.getElementById("inventoryModal").style.display = "none";
}


// -----------------------------------
// ADD INVENTORY
// -----------------------------------

async function addPart(event) {
    event.preventDefault();

    const name = document.getElementById("partName").value.trim();
    const category = document.getElementById("partCategory").value;
    const supplier = document.getElementById("supplierName").value.trim();
    const location = document.getElementById("partLocation").value.trim();

    const quantityInput = document.getElementById("partQuantity").value;
    const priceInput = document.getElementById("partPrice").value;

    const quantity = Number(quantityInput);
    const price = Number(priceInput);

    if (
        !name ||
        !category ||
        !supplier ||
        !location ||
        quantityInput === "" ||
        priceInput === "" ||
        !Number.isInteger(quantity) ||
        quantity <= 0 ||
        !Number.isFinite(price) ||
        price < 0
    ) {
        alert("Please enter valid details in all fields.");
        return;
    }

    const partData = {
        name,
        category,
        supplier,
        location,
        quantity,
        price
    };

    const button = document.getElementById("submitPartBtn");

    button.disabled = true;
    button.innerText = "Adding...";

    try {
        const response = await fetch("/api/parts", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(partData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to add spare part.");
        }

        alert("Spare part added successfully!");

        document.getElementById("inventoryForm").reset();

        closeModal();

        await loadParts();

    } catch (error) {
        console.error(error);
        alert("Error adding spare part: " + error.message);

    } finally {
        button.disabled = false;
        button.innerText = "Add Part";
    }
}


// -----------------------------------
// LOAD ALL SAVED REQUESTS
// -----------------------------------

async function loadRequests() {
    try {
        const response = await fetch("/api/requests");

        if (!response.ok) {
            throw new Error("Could not load requests.");
        }

        requests = await response.json();

        renderRequests();
        updateStats();

    } catch (error) {
        console.error("Request loading error:", error);

        document.getElementById("requestMessage").innerText =
            "Unable to load request history.";
    }
}


// -----------------------------------
// CUSTOMER SUBMITS REQUEST
// -----------------------------------

async function requestPart(id) {
    const part = parts.find(
        item => Number(item.id) === Number(id)
    );

    if (!part || Number(part.quantity) <= 0) {
        alert("This spare part is unavailable.");
        return;
    }

    const requesterName = prompt("Enter your factory / shop name:");

    if (!requesterName || !requesterName.trim()) {
        return;
    }

    const requesterLocation = prompt("Enter your location:");

    if (!requesterLocation || !requesterLocation.trim()) {
        return;
    }

    const quantityInput = prompt(
        "How many units do you need? Available: " + part.quantity
    );

    if (quantityInput === null) {
        return;
    }

    const quantity = Number(quantityInput);

    if (
        !Number.isInteger(quantity) ||
        quantity <= 0 ||
        quantity > Number(part.quantity)
    ) {
        alert("Enter a valid quantity within available stock.");
        return;
    }

    const requestData = {
        part_id: Number(part.id),
        requester_name: requesterName.trim(),
        requester_location: requesterLocation.trim(),
        quantity
    };

    try {
        const response = await fetch("/api/requests", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(requestData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Request submission failed.");
        }

        const newRequest = result.request;
        const trackingCode = newRequest?.tracking_code;

        if (!trackingCode) {
            alert(
                "Request submitted, but the tracking ID was not returned. " +
                "Please check the request history."
            );
        } else {
            alert(
                "Request submitted successfully!\n\n" +
                "Your Tracking ID is:\n\n" +
                trackingCode +
                "\n\nSave this ID to track your request later."
            );

            document.getElementById("trackingInput").value = trackingCode;

            await trackRequest();
        }

        await loadRequests();

    } catch (error) {
        console.error(error);
        alert("Error submitting request: " + error.message);
    }
}


// -----------------------------------
// CUSTOMER TRACKS REQUEST
// -----------------------------------

async function trackRequest() {
    const input = document.getElementById("trackingInput");
    const button = document.getElementById("trackButton");
    const resultBox = document.getElementById("trackingResult");
    const errorBox = document.getElementById("trackingError");

    const trackingCode = input.value.trim().toUpperCase();

    resultBox.style.display = "none";
    errorBox.style.display = "none";

    if (!trackingCode) {
        errorBox.innerText = "Please enter your tracking ID.";
        errorBox.style.display = "block";
        return;
    }

    button.disabled = true;
    button.innerText = "Searching...";

    try {
        const response = await fetch(
            `/api/track/${encodeURIComponent(trackingCode)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to find this request.");
        }

        document.getElementById("trackedCode").innerText =
            data.tracking_code;

        document.getElementById("trackedPart").innerText =
            data.parts?.name || "Not available";

        document.getElementById("trackedSupplier").innerText =
            data.parts?.supplier || "Not available";

        document.getElementById("trackedLocation").innerText =
            data.parts?.location || "Not available";

        document.getElementById("trackedQuantity").innerText =
            Number(data.quantity) + " units";

        document.getElementById("trackedCustomer").innerText =
            data.requester_name || "Not available";

        document.getElementById("trackedDate").innerText =
            data.created_at
                ? new Date(data.created_at).toLocaleString("en-IN")
                : "Not available";

        const statusElement = document.getElementById("trackedStatus");
        const status = data.status || "Pending";

        statusElement.innerText = status.toUpperCase();
        statusElement.className = "tracking-status";

        if (status === "Approved") {
            statusElement.classList.add("approved");
        } else if (status === "Rejected") {
            statusElement.classList.add("rejected");
        }

        resultBox.style.display = "block";

        resultBox.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });

    } catch (error) {
        console.error("Tracking error:", error);

        errorBox.innerText = error.message;
        errorBox.style.display = "block";

    } finally {
        button.disabled = false;
        button.innerText = "Track Request";
    }
}


// -----------------------------------
// SUPPLIER APPROVES OR REJECTS
// -----------------------------------

async function processRequest(requestId, decision) {
    const action = decision.toLowerCase();

    const confirmed = confirm(
        "Are you sure you want to " + action + " this request?"
    );

    if (!confirmed) {
        return;
    }

    const buttons = document.querySelectorAll(
        `[data-request-id="${requestId}"]`
    );

    buttons.forEach(button => {
        button.disabled = true;
    });

    try {
        const response = await fetch(
            `/api/requests/${requestId}/decision`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ decision })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to process request.");
        }

        alert(
            decision + " successfully! " +
            (decision === "Approved"
                ? "Inventory has been updated."
                : "No inventory was deducted.")
        );

        await Promise.all([
            loadParts(),
            loadRequests()
        ]);

    } catch (error) {
        console.error(error);

        alert("Request processing failed: " + error.message);

        buttons.forEach(button => {
            button.disabled = false;
        });
    }
}


// -----------------------------------
// DISPLAY SUPPLIER REQUEST DASHBOARD
// -----------------------------------

function renderRequests() {
    const list = document.getElementById("requestList");
    const message = document.getElementById("requestMessage");

    const heading = document.querySelector(".requests-section h2");

    if (heading) {
        heading.innerText = "Supplier Request Management";
    }

    const pendingCount = requests.filter(
        request => request.status === "Pending"
    ).length;

    message.innerText =
        `${requests.length} total request(s) | ${pendingCount} pending approval`;

    list.innerHTML = "";

    if (requests.length === 0) {
        list.innerHTML = `
            <div class="request-item">
                No part requests have been submitted yet.
            </div>
        `;
        return;
    }

    requests.forEach(request => {
        const part = request.parts || {};
        const status = request.status || "Pending";

        const date = request.created_at
            ? new Date(request.created_at).toLocaleString("en-IN")
            : "Date unavailable";

        const item = document.createElement("div");

        item.className = "request-item";

        item.innerHTML = `
            <strong>${escapeHTML(part.name || "Unknown Part")}</strong>

            <p>Request ID: #${Number(request.id)}</p>

            <p>
                Tracking ID:
                <strong>${escapeHTML(request.tracking_code || "Unavailable")}</strong>
            </p>

            <p>Customer: ${escapeHTML(request.requester_name)}</p>

            <p>Customer Location: ${escapeHTML(request.requester_location)}</p>

            <p>Supplier: ${escapeHTML(part.supplier || "Unknown")}</p>

            <p>Supplier Location: ${escapeHTML(part.location || "Unknown")}</p>

            <p>
                Requested Quantity:
                <strong>${Number(request.quantity)} units</strong>
            </p>

            <p>Submitted: ${escapeHTML(date)}</p>

            <span class="request-status">
                ● ${escapeHTML(status)}
            </span>

            <div class="request-actions"></div>
        `;

        const actions = item.querySelector(".request-actions");

        if (status === "Pending") {
            actions.innerHTML = `
                <button
                    class="request-btn"
                    data-request-id="${Number(request.id)}"
                    style="background:#087f60;margin-top:12px;margin-right:8px;"
                >
                    Approve
                </button>

                <button
                    class="request-btn"
                    data-request-id="${Number(request.id)}"
                    style="background:#b42318;margin-top:12px;"
                >
                    Reject
                </button>
            `;

            const actionButtons = actions.querySelectorAll("button");

            actionButtons[0].addEventListener("click", () => {
                processRequest(request.id, "Approved");
            });

            actionButtons[1].addEventListener("click", () => {
                processRequest(request.id, "Rejected");
            });
        }

        list.appendChild(item);
    });
}


// -----------------------------------
// INITIALIZE APPLICATION
// -----------------------------------

document.addEventListener("DOMContentLoaded", () => {

    // Load inventory and requests automatically
    loadParts();
    loadRequests();

    // Tracking with Enter key
    const trackingInput = document.getElementById("trackingInput");

    trackingInput.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            trackRequest();
        }
    });

    // Close modal when clicking outside
    const modal = document.getElementById("inventoryModal");

    modal.addEventListener("click", event => {
        if (event.target.id === "inventoryModal") {
            closeModal();
        }
    });
});
