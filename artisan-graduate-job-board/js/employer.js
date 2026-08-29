const EMPLOYER_STORAGE_KEYS = {
    postedJobs: "postedJobs",
    applications: "worklinkApplications",
    interviews: "worklinkInterviews"
};

function readEmployerStoredArray(key, fallback = []) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return Array.isArray(value) ? value : fallback;
    } catch (error) {
        return fallback;
    }
}

function writeEmployerStoredArray(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function getEmployerJobs() {
    const storedJobs = readEmployerStoredArray(EMPLOYER_STORAGE_KEYS.postedJobs, []);
    return storedJobs.length > 0 ? storedJobs : [];
}

function renderEmployerDashboard() {
    const activeJobsCount = document.getElementById("activeJobsCount");
    const applicationsCount = document.getElementById("applicationsCount");
    const shortlistedCount = document.getElementById("shortlistedCount");
    const responseRate = document.getElementById("responseRate");
    const jobPostList = document.getElementById("jobPostList");
    const applicantList = document.getElementById("applicantList");
    const interviewList = document.getElementById("interviewList");
    const jobPostTableBody = document.getElementById("jobPostTableBody");

    const jobs = getEmployerJobs();
    const applications = readEmployerStoredArray(EMPLOYER_STORAGE_KEYS.applications, []);
    const shortlisted = applications.filter(app => app.status === "Shortlisted" || app.status === "Interview Scheduled");
    const total = applications.length || 1;

    if (activeJobsCount) activeJobsCount.textContent = String(jobs.length);
    if (applicationsCount) applicationsCount.textContent = String(applications.length);
    if (shortlistedCount) shortlistedCount.textContent = String(shortlisted.length);
    if (responseRate) responseRate.textContent = Math.round((shortlisted.length / total) * 100) + "%";

    if (jobPostList) {
        jobPostList.innerHTML = jobs.length === 0
            ? "<p>No job posts available yet.</p>"
            : jobs
                .map(job => `
                    <div class="list-item">
                        <div>
                            <strong>${job.title}</strong>
                            <p>${job.company} • ${job.location} • ${job.type || "Full-time"}</p>
                        </div>
                        <div class="inline-actions">
                            <button class="btn secondary small" data-job-action="edit" data-job-id="${job.id}">Edit</button>
                            <button class="btn small" data-job-action="remove" data-job-id="${job.id}">Remove</button>
                        </div>
                    </div>
                `)
                .join("");

        jobPostList.querySelectorAll("[data-job-action]").forEach(button => {
            button.addEventListener("click", function () {
                const jobId = Number(this.dataset.jobId);
                const action = this.dataset.jobAction;
                const currentJobs = getEmployerJobs();

                if (action === "remove") {
                    const updated = currentJobs.filter(job => Number(job.id) !== jobId);
                    writeEmployerStoredArray(EMPLOYER_STORAGE_KEYS.postedJobs, updated);
                    renderEmployerDashboard();
                }

                if (action === "edit") {
                    alert("Edit mode is available in the demo workflow for this job post.");
                }
            });
        });
    }

    if (applicantList) {
        applicantList.innerHTML = applications.length === 0
            ? "<p>No applicants yet.</p>"
            : applications
                .map(applicant => `
                    <div class="list-item">
                        <div>
                            <strong>${applicant.candidate || "Candidate"}</strong>
                            <p>${applicant.jobTitle || "Role"} • ${applicant.status || "Applied"}</p>
                        </div>
                        <div class="inline-actions">
                            <button class="btn secondary small" data-applicant-action="shortlist" data-applicant-id="${applicant.id}">Shortlist</button>
                            <button class="btn small" data-applicant-action="interview" data-applicant-id="${applicant.id}">Interview</button>
                        </div>
                    </div>
                `)
                .join("");

        applicantList.querySelectorAll("[data-applicant-action]").forEach(button => {
            button.addEventListener("click", function () {
                const applicantId = Number(this.dataset.applicantId);
                const action = this.dataset.applicantAction;
                const appList = readEmployerStoredArray(EMPLOYER_STORAGE_KEYS.applications, []);
                const target = appList.find(app => Number(app.id) === applicantId);

                if (!target) return;

                if (action === "shortlist") {
                    target.status = "Shortlisted";
                    writeEmployerStoredArray(EMPLOYER_STORAGE_KEYS.applications, appList);
                }

                if (action === "interview") {
                    target.status = "Interview Scheduled";
                    const interviews = readEmployerStoredArray(EMPLOYER_STORAGE_KEYS.interviews, []);
                    interviews.unshift({
                        id: Date.now(),
                        candidate: target.candidate,
                        company: target.company,
                        position: target.jobTitle,
                        date: "Thu, 3:00 PM",
                        mode: "Video",
                        status: "Pending"
                    });
                    writeEmployerStoredArray(EMPLOYER_STORAGE_KEYS.interviews, interviews);
                    writeEmployerStoredArray(EMPLOYER_STORAGE_KEYS.applications, appList);
                }

                renderEmployerDashboard();
            });
        });
    }

    if (interviewList) {
        const interviews = readEmployerStoredArray(EMPLOYER_STORAGE_KEYS.interviews, []);
        interviewList.innerHTML = interviews.length === 0
            ? "<p>No interview activity yet.</p>"
            : interviews
                .map(interview => `
                    <div class="list-item">
                        <div>
                            <strong>${interview.candidate}</strong>
                            <p>${interview.position} • ${interview.date} • ${interview.mode}</p>
                        </div>
                        <span class="status ${interview.status === "Confirmed" ? "success" : "warning"}">${interview.status}</span>
                    </div>
                `)
                .join("");
    }

    if (jobPostTableBody) {
        jobPostTableBody.innerHTML = jobs.length === 0
            ? "<tr><td colspan='3'>No jobs posted yet.</td></tr>"
            : jobs
                .map(job => `
                    <tr>
                        <td>${job.title}</td>
                        <td>${applications.filter(app => app.jobTitle === job.title).length}</td>
                        <td><span class="status success">Active</span></td>
                    </tr>
                `)
                .join("");
    }
}

const jobForm = document.getElementById("jobForm");

if (jobForm) {
    jobForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const newJob = {
            id: Date.now(),
            title: document.getElementById("jobTitle").value,
            company: document.getElementById("company").value,
            category: document.getElementById("jobCategory").value,
            location: document.getElementById("location").value,
            salary: document.getElementById("salary").value,
            description: document.getElementById("description").value,
            type: "Full-time",
            experience: "Entry level",
            featured: true,
            skills: ["Communication", "Teamwork"],
            date: new Date().toLocaleDateString()
        };

        const postedJobs = readEmployerStoredArray(EMPLOYER_STORAGE_KEYS.postedJobs, []);
        postedJobs.push(newJob);
        writeEmployerStoredArray(EMPLOYER_STORAGE_KEYS.postedJobs, postedJobs);

        alert("Job published successfully!");
        window.location.href = "employer-dashboard.html";
    });
}

if (document.getElementById("activeJobsCount") || document.getElementById("jobPostList")) {
    renderEmployerDashboard();
}

window.addEventListener("DOMContentLoaded", renderEmployerDashboard);
