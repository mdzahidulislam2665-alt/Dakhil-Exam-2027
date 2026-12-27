
const EXAM_DATE = new Date("2027-03-14T00:00:00");

const defaultSubjects = [
    { id: 1, name: "Bangla 1st Paper", time: "08:00 AM - 09:00 AM" },
    { id: 2, name: "Bangla 2nd Paper", time: "09:00 AM - 10:00 AM" },
    { id: 3, name: "English 1st Paper", time: "10:00 AM - 11:00 AM" },
    { id: 4, name: "English 2nd Paper", time: "11:00 AM - 12:00 PM" },
    { id: 5, name: "Mathematics", time: "03:00 PM - 04:00 PM" },
    { id: 6, name: "Physics", time: "04:00 PM - 05:00 PM" },
    { id: 7, name: "Chemistry", time: "05:00 PM - 06:00 PM" },
    { id: 8, name: "Biology", time: "06:00 PM - 07:00 PM" }
];

// DEFAULT SUBJECT IDS
const DEFAULT_SUBJECT_IDS = new Set(
    defaultSubjects.map(subject => subject.id)
);

// LOAD DATA
let subjects = JSON.parse(localStorage.getItem("subjects")) || defaultSubjects;
let history = JSON.parse(localStorage.getItem("studyHistory")) || {};

let selectedDate = new Date().toLocaleDateString("en-CA");

// SAVE DATA
function saveData() {
    localStorage.setItem("subjects", JSON.stringify(subjects));
    localStorage.setItem("studyHistory", JSON.stringify(history));
}

// CHECK CUSTOM SUBJECT
function isCustomSubject(id) {
    return !DEFAULT_SUBJECT_IDS.has(Number(id));
}

// CLOCK
function updateClock() {
    const now = new Date();

    document.getElementById("live-clock").textContent =
        now.toLocaleTimeString("en-US");

    document.getElementById("live-date").textContent =
        now.toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });
}

// EXAM COUNTDOWN
function updateCountdown() {
    const now = new Date();
    const difference = EXAM_DATE - now;

    const element = document.getElementById("countdown");

    if (difference <= 0) {
        element.textContent = "Exam Day Has Arrived!";
        return;
    }

    const days = Math.floor(difference / 86400000);
    const hours = Math.floor((difference % 86400000) / 3600000);
    const minutes = Math.floor((difference % 3600000) / 60000);
    const seconds = Math.floor((difference % 60000) / 1000);

    element.innerHTML = `
        <div style="font-size:13px;margin-bottom:10px;">
            EXAM COUNTDOWN
        </div>
        ${days} Days
        <div style="font-size:15px;font-weight:500;">
            ${hours} Hours : ${minutes} Minutes : ${seconds} Seconds
        </div>
        <div style="font-size:11px;margin-top:8px;">
            Target: 14 March 2027
        </div>
    `;
}

// RENDER SUBJECTS
function renderSubjects() {
    const container = document.getElementById("subject-list");
    container.innerHTML = "";

    subjects.forEach(subject => {
        const done = history[selectedDate]?.includes(subject.id);

        const card = document.createElement("div");
        card.className = "subject-card";

        const title = document.createElement("h3");
        title.textContent = subject.name;

        const time = document.createElement("p");
        time.textContent = "Study Time: " + subject.time;

        const status = document.createElement("p");
        status.textContent = done
            ? "Completed Today ✓"
            : "Not Completed Yet";

        const check = document.createElement("input");
        check.type = "checkbox";
        check.checked = !!done;
        check.style.marginRight = "8px";

        check.addEventListener("change", () => {
            if (!history[selectedDate]) {
                history[selectedDate] = [];
            }

            if (check.checked) {
                if (!history[selectedDate].includes(subject.id)) {
                    history[selectedDate].push(subject.id);
                }
            } else {
                history[selectedDate] =
                    history[selectedDate].filter(id => id !== subject.id);
            }

            saveData();
            renderSubjects();
            renderProgress();
            renderHistory();
        });

        const label = document.createElement("label");
        label.append(check, document.createTextNode(" Study completed"));

        const edit = document.createElement("button");
        edit.textContent = "Edit";
        edit.onclick = () => editSubject(subject.id);

        card.append(
            title,
            time,
            status,
            label,
            document.createElement("br"),
            edit
        );

        // DELETE BUTTON ONLY FOR CUSTOM SUBJECTS
        if (isCustomSubject(subject.id)) {
            const remove = document.createElement("button");

            remove.textContent = "Delete";
            remove.style.background = "#dc5265";
            remove.style.marginLeft = "8px";

            remove.onclick = () => deleteSubject(subject.id);

            card.appendChild(remove);
        }

        container.appendChild(card);
    });
}

// PROGRESS
function renderProgress() {
    const completed = history[selectedDate]?.filter(id =>
        subjects.some(subject => subject.id === id)
    ).length || 0;

    const total = subjects.length;
    const percent = total
        ? Math.round(completed / total * 100)
        : 0;

    document.getElementById("progress-container").innerHTML = `
        <div>${completed} / ${total} Subjects Completed</div>

        <div style="height:10px;background:#26334e;border-radius:20px;margin-top:12px;overflow:hidden;">
            <div style="height:100%;width:${percent}%;background:#35d9e8;border-radius:20px;transition:0.3s;"></div>
        </div>

        <div style="margin-top:8px;">${percent}% Complete</div>
    `;
}

// HISTORY
function renderHistory() {
    const container = document.getElementById("history-list");
    container.innerHTML = "";

    const dates = Object.keys(history).sort().reverse();

    if (!dates.length) {
        container.textContent = "No study history yet.";
        return;
    }

    dates.forEach(date => {
        const item = document.createElement("p");

        item.style.marginBottom = "12px";
        item.style.fontSize = "13px";

        const names = history[date]
            .map(id => subjects.find(s => s.id === id)?.name)
            .filter(Boolean);

        item.textContent =
            `${date}: ${names.length ? names.join(", ") : "No subjects completed"}`;

        container.appendChild(item);
    });
}

// ADD SUBJECT
function addSubject() {
    const name = prompt("Enter subject name:");

    if (!name || !name.trim()) return;

    const time = prompt(
        "Enter study time:",
        "07:00 PM - 08:00 PM"
    );

    if (!time || !time.trim()) return;

    subjects.push({
        id: Date.now(),
        name: name.trim(),
        time: time.trim(),
        custom: true
    });

    saveData();
    refreshApp();
}

// EDIT SUBJECT
function editSubject(id) {
    const subject = subjects.find(s => s.id === id);

    if (!subject) return;

    const name = prompt("Edit subject name:", subject.name);

    if (!name || !name.trim()) return;

    const time = prompt("Edit study time:", subject.time);

    if (!time || !time.trim()) return;

    subject.name = name.trim();
    subject.time = time.trim();

    saveData();
    refreshApp();
}

// DELETE ONLY CUSTOM SUBJECT
function deleteSubject(id) {

    if (!isCustomSubject(id)) {
        alert("Default subjects cannot be deleted!");
        return;
    }

    const subject = subjects.find(s => s.id === id);

    if (!subject) return;

    const confirmDelete = confirm(
        `Are you sure you want to delete "${subject.name}"?`
    );

    if (!confirmDelete) return;

    subjects = subjects.filter(s => s.id !== id);

    // REMOVE ONLY THIS SUBJECT FROM HISTORY
    Object.keys(history).forEach(date => {
        history[date] = history[date].filter(
            item => item !== id
        );
    });

    saveData();
    refreshApp();
}

// REFRESH APP
function refreshApp() {
    renderSubjects();
    renderProgress();
    renderHistory();
}

// ADD BUTTON
document.getElementById("add-subject-btn")
    .addEventListener("click", addSubject);

// NEW DAY CHECK
function checkNewDay() {
    const today = new Date().toLocaleDateString("en-CA");

    if (today !== selectedDate) {
        selectedDate = today;
        refreshApp();
    }
}

// START APP
updateClock();
updateCountdown();
refreshApp();

setInterval(updateClock, 1000);
setInterval(updateCountdown, 1000);
setInterval(checkNewDay, 10000);
