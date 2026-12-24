
// TalentLens Dashboard

// Create New Job
document.getElementById("addJobBtn").addEventListener("click", function () {
    let jobTitle = prompt("Enter the Job Title:");

    if (jobTitle && jobTitle.trim() !== "") {
        let tableBody = document.getElementById("jobsTableBody");
        let newRow = document.createElement("tr");

        let titleCell = document.createElement("td");
        titleCell.textContent = jobTitle.trim();

        let departmentCell = document.createElement("td");
        departmentCell.textContent = "General";

        let statusCell = document.createElement("td");
        statusCell.textContent = "Active";

        newRow.append(titleCell, departmentCell, statusCell);
        tableBody.appendChild(newRow);

        updateJobCount();
        alert("Job created successfully!");
    }
});

// Update Job Count
function updateJobCount() {
    document.getElementById("jobCount").textContent =
        document.querySelectorAll("#jobsTableBody tr").length;
}

// View Jobs
document.getElementById("viewJobsBtn").addEventListener("click", function () {
    document.getElementById("jobs").scrollIntoView({
        behavior: "smooth"
    });
});

// Upload Resume Button
document.getElementById("uploadResumeBtn").addEventListener("click", function () {
    document.getElementById("upload").scrollIntoView({
        behavior: "smooth"
    });
});

// Resume Upload Form
document.getElementById("uploadForm").addEventListener("submit", function (event) {
    event.preventDefault();

    let candidateName = document.getElementById("candidateName").value.trim();
    let resumeFile = document.getElementById("resumeFile").files[0];

    if (!candidateName || !resumeFile) {
        alert("Please enter candidate name and select a resume!");
        return;
    }

    let allowedTypes = ["pdf", "docx", "txt"];
    let extension = resumeFile.name.split(".").pop().toLowerCase();

    if (!allowedTypes.includes(extension)) {
        alert("Please upload PDF, DOCX or TXT files only!");
        return;
    }

    let tableBody = document.getElementById("candidatesTableBody");

    // Remove empty message
    let emptyRow = document.getElementById("emptyCandidatesRow");
    if (emptyRow) emptyRow.remove();

    // Create candidate row safely
    let newRow = document.createElement("tr");

    let nameCell = document.createElement("td");
    nameCell.textContent = candidateName;

    let fileCell = document.createElement("td");
    fileCell.textContent = resumeFile.name;

    let actionCell = document.createElement("td");

    let status = document.createElement("span");
    status.className = "candidate-status";
    status.textContent = "Pending";

    let shortlistButton = document.createElement("button");
    shortlistButton.textContent = "Shortlist";
    shortlistButton.className = "shortlist-btn";

    let deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-btn";

    shortlistButton.addEventListener("click", function () {
        status.textContent = "Shortlisted";
        updateCandidateCount();
    });

    deleteButton.addEventListener("click", function () {
        newRow.remove();
        updateCandidateCount();

        if (tableBody.children.length === 0) {
            let empty = document.createElement("tr");
            empty.id = "emptyCandidatesRow";

            let cell = document.createElement("td");
            cell.colSpan = 3;
            cell.textContent = "No candidates added yet.";

            empty.appendChild(cell);
            tableBody.appendChild(empty);
        }
    });

    actionCell.append(status, shortlistButton, deleteButton);
    newRow.append(nameCell, fileCell, actionCell);

    tableBody.appendChild(newRow);

    updateCandidateCount();

    alert("Candidate added successfully!");
    document.getElementById("uploadForm").reset();
});

// Update Dashboard Statistics
function updateCandidateCount() {
    const candidates = document.querySelectorAll(
        "#candidatesTableBody tr:not(#emptyCandidatesRow)"
    );

    const shortlisted = document.querySelectorAll(
        "#candidatesTableBody .candidate-status"
    );

    let shortlistedCount = 0;

    shortlisted.forEach(function (status) {
        if (status.textContent === "Shortlisted") {
            shortlistedCount++;
        }
    });

    document.getElementById("resumeCount").textContent = candidates.length;
    document.getElementById("shortlistedCount").textContent = shortlistedCount;
}

// Initialize statistics
updateJobCount();
updateCandidateCount();
