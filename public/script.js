
// ======================================
// CreatorFlow - Application Logic
// Developer: Rollins Youte
// ======================================

// Retrieve saved deals from browser storage
let deals = [];

try {
    deals = JSON.parse(localStorage.getItem("creatorDeals")) || [];
    if (!Array.isArray(deals)) {
        deals = [];
    }
} catch (error) {
    console.error("Unable to load saved deals:", error);
}

// Track which deal is being edited
let editingIndex = -1;

// Connect JavaScript to HTML elements
const dealForm = document.getElementById("dealForm");
const dealTable = document.getElementById("dealTable");
const submitDeal = document.getElementById("submitDeal");


// ======================================
// FORMAT CURRENCY
// ======================================

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD"
    }).format(amount);
}


// ======================================
// CALCULATE ENGAGEMENT RATE
// ======================================

function calculateEngagement(followers, engagements) {
    return ((engagements / followers) * 100).toFixed(2);
}


// ======================================
// SAVE DEALS
// ======================================

function saveDeals() {
    try {
        localStorage.setItem("creatorDeals", JSON.stringify(deals));
    } catch (error) {
        alert("Browser storage is unavailable. Your changes may not be saved.");
    }
}


// ======================================
// UPDATE DASHBOARD STATISTICS
// ======================================

function updateDashboard() {

    const totalDeals = deals.length;

    // Pipeline value excludes completed deals
    const totalRevenue = deals
        .filter(deal => deal.status !== "Completed")
        .reduce((total, deal) => {
            return total + deal.value;
        }, 0);

    const completedDeals = deals.filter(deal => {
        return deal.status === "Completed";
    }).length;
// Calculate the value of completed deals
const completedRevenue = deals
    .filter(deal => deal.status === "Completed")
    .reduce((total, deal) => {
        return total + deal.value;
    }, 0);
    document.getElementById("totalDeals").textContent =
        totalDeals;

    document.getElementById("totalRevenue").textContent =
        formatCurrency(totalRevenue);

    document.getElementById("completedDeals").textContent =
        completedDeals;
        
        document.getElementById("completedRevenue").textContent =
    formatCurrency(completedRevenue);
}


// ======================================
// DISPLAY DEALS IN THE TABLE
// ======================================

function displayDeals() {
// Get search and filter values
const searchTerm = document.getElementById("searchDeals").value.toLowerCase();
const statusFilter = document.getElementById("filterStatus").value;

// Filter sponsorship deals
const filteredDeals = deals.filter(deal => {
    const matchesSearch =
        deal.creator.toLowerCase().includes(searchTerm) ||
        deal.brand.toLowerCase().includes(searchTerm);

    const matchesStatus =
        statusFilter === "All" || deal.status === statusFilter;

    return matchesSearch && matchesStatus;
});
    dealTable.replaceChildren();

    // Display a message if no deals exist
    if (deals.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;
        cell.textContent = "No sponsorship deals yet. Add your first deal above.";
        cell.style.textAlign = "center";
        cell.style.color = "#64748b";

        row.appendChild(cell);
        dealTable.appendChild(row);

        updateDashboard();
        return;
    }

filteredDeals.forEach((deal, index) => {
        const row = document.createElement("tr");

        const values = [
            deal.creator,
            deal.brand,
            deal.followers.toLocaleString(),
            calculateEngagement(
                deal.followers,
                deal.engagements
            ) + "%",
            formatCurrency(deal.value)
        ];

        // Create cells using textContent for security
        values.forEach(value => {

            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);

        });

        // Create deal status label
        const statusCell = document.createElement("td");
        const statusLabel = document.createElement("span");

        statusLabel.className =
            "status " + deal.status.toLowerCase();

        statusLabel.textContent = deal.status;

        statusCell.appendChild(statusLabel);
        row.appendChild(statusCell);

        // Create action buttons
        const actionsCell = document.createElement("td");

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", () => {
            editDeal(index);
        });

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            deleteDeal(index);
        });

        actionsCell.appendChild(editButton);
        actionsCell.appendChild(deleteButton);

        row.appendChild(actionsCell);
        dealTable.appendChild(row);

    });

    updateDashboard();
}


// ======================================
// ADD OR UPDATE A DEAL
// ======================================

dealForm.addEventListener("submit", function(event) {

    // Prevent the browser from refreshing
    event.preventDefault();

    const creator = document.getElementById("creator").value.trim();
    const brand = document.getElementById("brand").value.trim();

    const followers = Number(
        document.getElementById("followers").value
    );

    const engagements = Number(
        document.getElementById("engagements").value
    );

    const value = Number(
        document.getElementById("dealValue").value
    );

    const status = document.getElementById("status").value;

    // Validate user input
    if (
        !creator ||
        !brand ||
        !Number.isFinite(followers) ||
        !Number.isFinite(engagements) ||
        !Number.isFinite(value) ||
        followers <= 0 ||
        engagements < 0 ||
        value < 0
    ) {
        alert("Please enter valid sponsorship information.");
        return;
    }

    // Create a JavaScript object
    const deal = {
        creator: creator,
        brand: brand,
        followers: followers,
        engagements: engagements,
        value: value,
        status: status
    };

    // Update an existing deal or add a new one
    if (editingIndex !== -1) {

        deals[editingIndex] = deal;

        editingIndex = -1;
        submitDeal.textContent = "Add Deal";

    } else {

        deals.push(deal);

    }

    saveDeals();
    displayDeals();

    dealForm.reset();

});


// ======================================
// EDIT AN EXISTING DEAL
// ======================================

function editDeal(index) {

    const deal = deals[index];

    document.getElementById("creator").value =
        deal.creator;

    document.getElementById("brand").value =
        deal.brand;

    document.getElementById("followers").value =
        deal.followers;

    document.getElementById("engagements").value =
        deal.engagements;

    document.getElementById("dealValue").value =
        deal.value;

    document.getElementById("status").value =
        deal.status;

    editingIndex = index;

    submitDeal.textContent = "Update Deal";

    document.getElementById("deals").scrollIntoView({
        behavior: "smooth"
    });

}


// ======================================
// DELETE A DEAL
// ======================================

function deleteDeal(index) {

    const confirmed = confirm(
        "Are you sure you want to delete this sponsorship deal?"
    );

    if (!confirmed) {
        return;
    }

    deals.splice(index, 1);

    // Reset editing mode
    editingIndex = -1;
    submitDeal.textContent = "Add Deal";
    dealForm.reset();

    saveDeals();
    displayDeals();

}


// ======================================

// ======================================
// AI-POWERED DEAL ASSISTANT
// ======================================

document.getElementById("generateProposal")
    .addEventListener("click", async function() {

        const creator = document
            .getElementById("assistantCreator")
            .value.trim();

        const brand = document
            .getElementById("assistantBrand")
            .value.trim();

        const niche = document
            .getElementById("niche")
            .value.trim();

        const output = document
            .getElementById("proposalOutput");

        const button = document
            .getElementById("generateProposal");

        // Validate user input
        if (!creator || !brand || !niche) {

            output.textContent =
                "Please complete all three fields.";

            return;
        }

        // Display loading message
        button.disabled = true;
        button.textContent = "Generating...";

        output.textContent =
            "AI is generating your sponsorship proposal...";

        try {

            // Send information to our backend
            const response = await fetch("/api/proposal", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    creator: creator,
                    brand: brand,
                    niche: niche
                })

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error);
            }

            // Display the AI-generated proposal
            output.textContent = data.proposal;

        } catch (error) {

            output.textContent =
                "Error: " + error.message;

        } finally {

            button.disabled = false;
            button.textContent = "Generate Proposal";

        }

    });



// ======================================
// COPY AI PROPOSAL
// ======================================

document.getElementById("copyProposal")
    .addEventListener("click", async function() {

        const proposal = document
            .getElementById("proposalOutput")
            .textContent.trim();

        const button = this;

        if (!proposal.startsWith("Subject:")) {
            alert("Please generate a proposal first.");
            return;
        }

        try {

            await navigator.clipboard.writeText(proposal);

            button.textContent = "Copied!";

            setTimeout(() => {
                button.textContent = "Copy Proposal";
            }, 2000);

        } catch (error) {

            alert("Unable to copy proposal.");

        }

    });

// ======================================
// SIDEBAR NAVIGATION
// ======================================

const navLinks = document.querySelectorAll(".sidebar nav a");

navLinks.forEach(link => {

    link.addEventListener("click", function() {

        navLinks.forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");

    });

});


// ======================================
// INITIALIZE APPLICATION
// ======================================

displayDeals();
