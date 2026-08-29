const STORAGE_KEYS = {
    savedJobs: "worklinkSavedJobs",
    shortlistedJobs: "worklinkShortlistedJobs",
    applications: "worklinkApplications",
    interviews: "worklinkInterviews",
    postedJobs: "postedJobs",
    user: "worklinkUser"
};

function readStoredArray(key, fallback = []) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return Array.isArray(value) ? value : fallback;
    } catch (error) {
        return fallback;
    }
}

function writeStoredArray(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function toggleStoredItem(key, value) {
    const items = readStoredArray(key, []);
    const exists = items.includes(value);
    const nextItems = exists
        ? items.filter(item => item !== value)
        : [...items, value];

    writeStoredArray(key, nextItems);
    return nextItems;
}

function getJobCatalog() {
    const storedJobs = readStoredArray(STORAGE_KEYS.postedJobs, []);
    const uniquePostedJobs = storedJobs.filter(postedJob =>
        !jobs.some(job =>
            Number(job.id) === Number(postedJob.id) ||
            (job.title === postedJob.title && job.company === postedJob.company)
        )
    );

    return [...jobs, ...uniquePostedJobs];
}

function findJobById(jobId) {
    return getJobCatalog().find(job => Number(job.id) === Number(jobId));
}

function ensureDemoState() {
    if (!localStorage.getItem(STORAGE_KEYS.savedJobs)) {
        writeStoredArray(STORAGE_KEYS.savedJobs, [1, 3, 9]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.shortlistedJobs)) {
        writeStoredArray(STORAGE_KEYS.shortlistedJobs, [3, 5]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.postedJobs)) {
        writeStoredArray(STORAGE_KEYS.postedJobs, [
            {
                id: 101,
                title: "Data Entry Officer",
                company: "UrbanLedger",
                category: "Graduate",
                location: "Lagos",
                salary: "₦160,000/month",
                type: "Full-time",
                experience: "Entry level",
                featured: true,
                skills: ["Data Entry", "Excel", "Attention to Detail"],
                description: "Support the operations team in processing information accurately and maintaining reporting records across multiple workflows."
            },
            {
                id: 102,
                title: "Maintenance Technician",
                company: "Southfield Properties",
                category: "Artisan",
                location: "Ibadan",
                salary: "₦150,000/month",
                type: "Full-time",
                experience: "2+ years",
                featured: false,
                skills: ["Maintenance", "Repairs", "Safety Standards"],
                description: "Maintain residential facilities and support preventive repair works in a fast-moving property management environment."
            }
        ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.applications)) {
        writeStoredArray(STORAGE_KEYS.applications, [
            {
                id: 1,
                jobId: 1,
                jobTitle: "Frontend Developer",
                company: "Tech Solutions Ltd",
                candidate: "Grace Adams",
                email: "grace@example.com",
                status: "Shortlisted",
                date: "2025-01-23"
            },
            {
                id: 2,
                jobId: 3,
                jobTitle: "Graduate Trainee",
                company: "Future Nigeria Ltd",
                candidate: "Grace Adams",
                email: "grace@example.com",
                status: "Applied",
                date: "2025-01-26"
            },
            {
                id: 3,
                jobId: 7,
                jobTitle: "Digital Marketing Assistant",
                company: "BrandSprint Africa",
                candidate: "Paul Uche",
                email: "paul@example.com",
                status: "Interview Scheduled",
                date: "2025-01-27"
            }
        ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.interviews)) {
        writeStoredArray(STORAGE_KEYS.interviews, [
            {
                id: 1,
                candidate: "Grace Adams",
                company: "Tech Solutions Ltd",
                position: "Frontend Developer",
                date: "Tue, 10:30 AM",
                mode: "Video",
                status: "Confirmed"
            },
            {
                id: 2,
                candidate: "Paul Uche",
                company: "BrandSprint Africa",
                position: "Digital Marketing Assistant",
                date: "Wed, 1:00 PM",
                mode: "In-person",
                status: "Pending"
            }
        ]);
    }
}

function displayJobs(list = jobs) {
    const jobList = document.getElementById("jobList");

    if (!jobList) return;

    const savedJobs = readStoredArray(STORAGE_KEYS.savedJobs, []);
    const shortlistedJobs = readStoredArray(STORAGE_KEYS.shortlistedJobs, []);

    jobList.innerHTML = "";

    if (list.length === 0) {
        jobList.innerHTML = "<p>No jobs found.</p>";
        return;
    }

    list.forEach(job => {
        const skills = (job.skills || [])
            .slice(0, 3)
            .map(skill => `<span class="tag">${skill}</span>`)
            .join("");

        const featuredTag = job.featured
            ? '<span class="job-badge accent">Featured</span>'
            : '<span class="job-badge">' + (job.category || "Role") + '</span>';

        const isSaved = savedJobs.includes(job.id);
        const isShortlisted = shortlistedJobs.includes(job.id);

        jobList.innerHTML += `
            <div class="job-card ${job.featured ? "featured" : ""}">
                <div class="job-header">
                    ${featuredTag}
                    <span class="job-badge">${job.type || "Full-time"}</span>
                </div>
                <h3>${job.title}</h3>
                <p class="job-company">${job.company}</p>
                <p class="job-meta">
                    Location: ${job.location} • ${job.experience || "Entry level"}
                </p>
                <p class="job-description">${job.description}</p>
                <div class="job-tags">${skills}</div>
                <div class="job-footer">
                    <span class="job-salary">${job.salary}</span>
                    <div class="job-actions">
                        <button class="btn secondary small" data-action="save" data-job-id="${job.id}">
                            ${isSaved ? "Saved" : "Save"}
                        </button>
                        <button class="btn small" data-action="shortlist" data-job-id="${job.id}">
                            ${isShortlisted ? "Shortlisted" : "Shortlist"}
                        </button>
                    </div>
                </div>
                <div class="job-link-row">
                    <a href="job-details.html?id=${job.id}" class="btn small">View Job</a>
                </div>
            </div>
        `;
    });

    jobList.querySelectorAll("[data-action]").forEach(button => {
        button.addEventListener("click", function () {
            const action = this.dataset.action;
            const jobId = Number(this.dataset.jobId);

            if (action === "save") {
                toggleStoredItem(STORAGE_KEYS.savedJobs, jobId);
            }

            if (action === "shortlist") {
                toggleStoredItem(STORAGE_KEYS.shortlistedJobs, jobId);
            }

            filterJobs();
        });
    });
}

function filterJobs() {
    const searchInput = document.getElementById("searchInput");
    const categoryFilter = document.getElementById("categoryFilter");

    if (!searchInput || !categoryFilter) {
        displayJobs();
        return;
    }

    const search = searchInput.value.toLowerCase();
    const category = categoryFilter.value;

    const filtered = getJobCatalog().filter(job => {
        const matchesSearch =
            job.title.toLowerCase().includes(search) ||
            job.company.toLowerCase().includes(search) ||
            job.location.toLowerCase().includes(search) ||
            (job.skills || []).some(skill => skill.toLowerCase().includes(search));

        const matchesCategory = category === "" || job.category === category;
        return matchesSearch && matchesCategory;
    });

    displayJobs(filtered);
}

function renderSeekerDashboard() {
    const savedJobsWrapper = document.getElementById("savedJobs");
    const shortlistedJobsWrapper = document.getElementById("shortlistedJobs");
    const interviewList = document.getElementById("interviewList");
    const applicationsTable = document.getElementById("applicationTableBody");
    const applicationsCount = document.getElementById("userApplicationsCount");
    const savedJobsCount = document.getElementById("savedJobsCount");
    const interviewCount = document.getElementById("interviewCount");

    const savedJobs = readStoredArray(STORAGE_KEYS.savedJobs, []);
    const shortlistedJobs = readStoredArray(STORAGE_KEYS.shortlistedJobs, []);
    const applications = readStoredArray(STORAGE_KEYS.applications, []);
    const interviews = readStoredArray(STORAGE_KEYS.interviews, []);

    if (savedJobsWrapper) {
        if (savedJobs.length === 0) {
            savedJobsWrapper.innerHTML = "<p>No saved jobs yet.</p>";
        } else {
            savedJobsWrapper.innerHTML = savedJobs
                .map(jobId => {
                    const job = findJobById(jobId);
                    if (!job) return "";

                    return `
                        <div class="list-item">
                            <div>
                                <strong>${job.title}</strong>
                                <p>${job.company} • ${job.location}</p>
                            </div>
                            <span class="status warning">Saved</span>
                        </div>
                    `;
                })
                .join("");
        }
    }

    if (shortlistedJobsWrapper) {
        if (shortlistedJobs.length === 0) {
            shortlistedJobsWrapper.innerHTML = "<p>No shortlisted jobs yet.</p>";
        } else {
            shortlistedJobsWrapper.innerHTML = shortlistedJobs
                .map(jobId => {
                    const job = findJobById(jobId);
                    if (!job) return "";

                    return `
                        <div class="list-item">
                            <div>
                                <strong>${job.title}</strong>
                                <p>${job.company} • ${job.location}</p>
                            </div>
                            <span class="status success">Shortlisted</span>
                        </div>
                    `;
                })
                .join("");
        }
    }

    if (interviewList) {
        if (interviews.length === 0) {
            interviewList.innerHTML = "<p>No interviews scheduled yet.</p>";
        } else {
            interviewList.innerHTML = interviews
                .map(interview => `
                    <div class="list-item">
                        <div>
                            <strong>${interview.position}</strong>
                            <p>${interview.company} • ${interview.date} • ${interview.mode}</p>
                        </div>
                        <span class="status ${interview.status === "Confirmed" ? "success" : "warning"}">${interview.status}</span>
                    </div>
                `)
                .join("");
        }
    }

    if (applicationsTable) {
        if (applications.length === 0) {
            applicationsTable.innerHTML = "<tr><td colspan='3'>No applications yet.</td></tr>";
        } else {
            applicationsTable.innerHTML = applications
                .map(application => `
                    <tr>
                        <td>${application.jobTitle || "Position"}</td>
                        <td>${application.company || "Company"}</td>
                        <td><span class="status ${application.status === "Shortlisted" || application.status === "Interview Scheduled" ? "success" : "warning"}">${application.status || "Applied"}</span></td>
                    </tr>
                `)
                .join("");
        }
    }

    if (applicationsCount) applicationsCount.textContent = String(applications.length);
    if (savedJobsCount) savedJobsCount.textContent = String(savedJobs.length);
    if (interviewCount) interviewCount.textContent = String(interviews.length);
}

function renderJobDetails() {
    const detailsContainer = document.getElementById("jobDetails");

    if (!detailsContainer) return;

    const params = new URLSearchParams(window.location.search);
    const id = Number(params.get("id"));
    const job = findJobById(id);

    if (!job) {
        detailsContainer.innerHTML = "<p>Job not found.</p>";
        return;
    }

    const skillMarkup = (job.skills || [])
        .map(skill => `<span class="tag">${skill}</span>`)
        .join("");

    const savedJobs = readStoredArray(STORAGE_KEYS.savedJobs, []);
    const shortlistedJobs = readStoredArray(STORAGE_KEYS.shortlistedJobs, []);

    detailsContainer.innerHTML = `
        <div class="card">
            <div class="job-header">
                <span class="job-badge">${job.category}</span>
                <span class="job-badge accent">${job.type || "Full-time"}</span>
            </div>
            <h1>${job.title}</h1>
            <p class="job-company">${job.company}</p>
            <p class="job-meta">${job.location} • ${job.experience || "Entry level"}</p>
            <p><strong>Salary:</strong> ${job.salary}</p>
            <br>
            <h3>Job Description</h3>
            <p class="job-description">${job.description}</p>
            <div class="job-tags">${skillMarkup}</div>
            <br>
            <div class="job-actions">
                <button class="btn secondary small" data-action="save" data-job-id="${job.id}">${savedJobs.includes(job.id) ? "Saved" : "Save Job"}</button>
                <button class="btn small" data-action="shortlist" data-job-id="${job.id}">${shortlistedJobs.includes(job.id) ? "Shortlisted" : "Shortlist"}</button>
                <a href="apply.html?id=${job.id}" class="btn">Apply Now</a>
            </div>
        </div>
    `;

    detailsContainer.querySelectorAll("[data-action]").forEach(button => {
        button.addEventListener("click", function () {
            const action = this.dataset.action;
            const jobId = Number(this.dataset.jobId);

            if (action === "save") {
                toggleStoredItem(STORAGE_KEYS.savedJobs, jobId);
            }

            if (action === "shortlist") {
                toggleStoredItem(STORAGE_KEYS.shortlistedJobs, jobId);
            }

            renderJobDetails();
        });
    });
}

const jobList = document.getElementById("jobList");

if (jobList) {
    ensureDemoState();
    filterJobs();
}

if (document.getElementById("jobDetails")) {
    ensureDemoState();
    renderJobDetails();
}

if (document.getElementById("savedJobs") || document.getElementById("applicationTableBody")) {
    ensureDemoState();
    renderSeekerDashboard();
}

const applicationForm = document.getElementById("applicationForm");

if (applicationForm) {
    applicationForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const params = new URLSearchParams(window.location.search);
        const jobId = Number(params.get("id"));
        const job = findJobById(jobId);
        const application = {
            id: Date.now(),
            jobId: job ? job.id : null,
            jobTitle: job ? job.title : "Selected Role",
            company: job ? job.company : "Hiring Team",
            candidate: document.getElementById("applicantName").value,
            email: document.getElementById("applicantEmail").value,
            phone: document.getElementById("phone").value,
            coverLetter: document.getElementById("coverLetter").value,
            status: "Applied",
            date: new Date().toLocaleDateString()
        };

        const applications = readStoredArray(STORAGE_KEYS.applications, []);
        applications.unshift(application);
        writeStoredArray(STORAGE_KEYS.applications, applications);

        alert("Application submitted successfully!");
        window.location.href = "job-seeker-dashboard.html";
    });
}

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

if (searchInput && categoryFilter) {
    searchInput.addEventListener("input", filterJobs);
    categoryFilter.addEventListener("change", filterJobs);
}

function initializeDashboard() {
    ensureDemoState();
    renderSeekerDashboard();
    if (document.getElementById("jobList")) {
        filterJobs();
    }
}

window.addEventListener("DOMContentLoaded", initializeDashboard);
