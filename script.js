
/* ============================================================
   0. HELPERS
============================================================ */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const esc = str => String(str).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[c]));

const initials = n => n.trim().split(/\s+/)
    .map(w => w[0]).slice(0, 2).join('').toUpperCase();

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));


/* ============================================================
   1. 3D PARTICLE BACKGROUND
============================================================ */

(function background() {
    const cvs = $('#bg');
    const ctx = cvs.getContext('2d');
    const DPR = Math.min(window.devicePixelRatio || 1, 2);

    let W = 0, H = 0;

    function resize() {
        W = cvs.width = Math.floor(innerWidth * DPR);
        H = cvs.height = Math.floor(innerHeight * DPR);

        cvs.style.width = innerWidth + 'px';
        cvs.style.height = innerHeight + 'px';
    }

    resize();
    addEventListener('resize', resize);

    const POINTS = [];
    const COUNT = window.innerWidth < 700 ? 240 : 420;

    for (let i = 0; i < COUNT; i++) {
        const r = 0.75 + Math.random() * 0.9;
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(2 * Math.random() - 1);

        POINTS.push({
            x: r * Math.sin(ph) * Math.cos(th),
            y: r * Math.cos(ph),
            z: r * Math.sin(ph) * Math.sin(th),
            hue: Math.random() < 0.55 ? 262 : 174,
            size: 0.7 + Math.random() * 1.7
        });
    }

    let angle = 0;
    let mx = 0, my = 0, tmx = 0, tmy = 0;

    addEventListener('mousemove', e => {
        tmx = (e.clientX / innerWidth - 0.5) * 0.9;
        tmy = (e.clientY / innerHeight - 0.5) * 0.5;
    });

    function frame() {
        angle += 0.0021;

        mx += (tmx - mx) * 0.045;
        my += (tmy - my) * 0.045;

        ctx.clearRect(0, 0, W, H);

        const FOV = 780 * DPR;
        const CAMZ = 3.4;

        const aY = angle + mx;
        const aX = 0.26 + my;

        const cY = Math.cos(aY);
        const sY = Math.sin(aY);
        const cX = Math.cos(aX);
        const sX = Math.sin(aX);

        const cx = W / 2;
        const cy = H / 2;

        const buf = [];

        for (let i = 0; i < POINTS.length; i++) {
            const p = POINTS[i];

            const x1 = p.x * cY - p.z * sY;
            const z1 = p.x * sY + p.z * cY;

            const y2 = p.y * cX - z1 * sX;
            const z2 = p.y * sX + z1 * cX;

            const depth = z2 + CAMZ;

            if (depth < 0.25) continue;

            const s = FOV / depth;

            buf.push({
                sx: cx + x1 * s,
                sy: cy + y2 * s,
                sc: s,
                z: depth,
                hue: p.hue,
                size: p.size
            });
        }

        buf.sort((a, b) => b.z - a.z);

        for (let i = 0; i < buf.length; i++) {
            const q = buf[i];

            const alpha = Math.min(0.85, 1.25 / q.z);
            const rad = Math.max(0.35, q.size * q.sc * 0.0075);

            ctx.beginPath();
            ctx.arc(q.sx, q.sy, rad, 0, 6.2832);
            ctx.fillStyle = `hsla(${q.hue},92%,72%,${alpha})`;
            ctx.fill();
        }

        requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
})();


/* ============================================================
   2. DATA LAYER
============================================================ */

const SUBJECTS = ['Math', 'Science', 'English', 'History'];
const STORE_KEY = 'edusphere.db.v2';

const COURSES = [
    {
        code: 'CS101',
        name: 'Computer Science',
        instructor: 'Dr. Amara Okafor',
        credits: 4,
        capacity: 60,
        color: '#7c5cff'
    },
    {
        code: 'DS201',
        name: 'Data Science',
        instructor: 'Prof. Liam Chen',
        credits: 3,
        capacity: 45,
        color: '#00e0d0'
    },
    {
        code: 'BA110',
        name: 'Business Admin',
        instructor: 'Dr. Sofia Rossi',
        credits: 3,
        capacity: 80,
        color: '#ff8f5c'
    },
    {
        code: 'ME220',
        name: 'Mechanical Eng.',
        instructor: 'Prof. Noah Weber',
        credits: 4,
        capacity: 50,
        color: '#59c6ff'
    },
    {
        code: 'AR130',
        name: 'Architecture',
        instructor: 'Dr. Yuki Tanaka',
        credits: 3,
        capacity: 40,
        color: '#ff5c7a'
    }
];

let _idc = Date.now();

const uid = () =>
    's' + (_idc++).toString(36) + Math.random().toString(36).slice(2, 5);


function randomGrades() {
    const g = {};

    SUBJECTS.forEach(s => {
        g[s] = Math.round(55 + Math.random() * 44);
    });

    return g;
}


function seedStudents() {
    const seeds = [
        ['Ava Thompson', 'ava.thompson@edu.sphere', 'CS101', 2, 'Active', 96],
        ['Liam Patel', 'liam.patel@edu.sphere', 'DS201', 3, 'Active', 88],
        ['Sofia Rossi', 'sofia.rossi@edu.sphere', 'BA110', 1, 'Active', 92],
        ['Noah Kim', 'noah.kim@edu.sphere', 'ME220', 4, 'Active', 79],
        ['Maya Fernandez', 'maya.fernandez@edu.sphere', 'AR130', 2, 'Pending', 85],
        ['Ethan Brooks', 'ethan.brooks@edu.sphere', 'CS101', 3, 'Active', 94],
        ['Zara Ahmed', 'zara.ahmed@edu.sphere', 'DS201', 1, 'Active', 90],
        ['Lucas Meyer', 'lucas.meyer@edu.sphere', 'ME220', 2, 'Inactive', 62],
        ['Chloe Dubois', 'chloe.dubois@edu.sphere', 'BA110', 4, 'Active', 87],
        ['Ibrahim Yusuf', 'ibrahim.yusuf@edu.sphere', 'CS101', 1, 'Active', 91]
    ];

    return seeds.map(([name, email, course, year, status, att]) => ({
        id: uid(),
        name,
        email,
        course,
        year,
        status,
        attendance: att,
        grades: randomGrades(),
        created: Date.now()
    }));
}


function loadDB() {
    try {
        const raw = localStorage.getItem(STORE_KEY);

        if (raw) {
            const parsed = JSON.parse(raw);

            if (parsed && Array.isArray(parsed.students)) {
                parsed.activity = parsed.activity || [];
                parsed.attendance = parsed.attendance || {};
                return parsed;
            }
        }
    } catch (e) {
        /* Ignore corrupt storage */
    }

    return {
        students: seedStudents(),
        activity: [],
        attendance: {}
    };
}


let DB = loadDB();

const save = () => {
    localStorage.setItem(STORE_KEY, JSON.stringify(DB));
};


/* Derived values */

const studentAvg = s => {
    const g = SUBJECTS.map(k => Number(s.grades?.[k] ?? 0));
    return g.reduce((a, b) => a + b, 0) / g.length;
};

const studentGpa = s =>
    (studentAvg(s) / 100 * 4).toFixed(2);

const letterOf = avg =>
    avg >= 90 ? 'A' :
    avg >= 80 ? 'B' :
    avg >= 70 ? 'C' :
    avg >= 60 ? 'D' : 'F';

const courseOf = code =>
    COURSES.find(c => c.code === code) ||
    {color: '#7c5cff', name: code};

const courseColor = code => courseOf(code).color;


/* ============================================================
   3. UI UTILITIES
============================================================ */

function toast(msg, type = 'ok') {
    const el = document.createElement('div');

    el.className = 'toast ' + type;
    el.innerHTML = `<span class="dot2"></span><span>${esc(msg)}</span>`;

    $('#toasts').appendChild(el);

    setTimeout(() => {
        el.classList.add('out');

        setTimeout(() => el.remove(), 380);
    }, 2800);
}


function logActivity(text) {
    DB.activity.unshift({
        text,
        time: Date.now()
    });

    DB.activity = DB.activity.slice(0, 25);
}


function timeAgo(ts) {
    const d = Math.floor((Date.now() - ts) / 1000);

    if (d < 60) return 'just now';
    if (d < 3600) return Math.floor(d / 60) + ' min ago';
    if (d < 86400) return Math.floor(d / 3600) + ' hr ago';

    return Math.floor(d / 86400) + ' d ago';
}


function countUp(el, target, decimals = 0, suffix = '') {
    const start = performance.now();
    const dur = 900;

    function step(now) {
        const k = Math.min(1, (now - start) / dur);
        const e = 1 - Math.pow(1 - k, 3);

        el.textContent = (target * e).toFixed(decimals) + suffix;

        if (k < 1) {
            requestAnimationFrame(step);
        }
    }

    requestAnimationFrame(step);
}


/* 3D tilt on cards */

function bindTilt(root = document) {
    $$('.tilt', root).forEach(el => {
        if (el.dataset.tiltBound) return;

        el.dataset.tiltBound = '1';

        el.addEventListener('mousemove', e => {
            const r = el.getBoundingClientRect();

            const x = (e.clientX - r.left) / r.width - 0.5;
            const y = (e.clientY - r.top) / r.height - 0.5;

            el.style.transform =
                `perspective(900px) rotateY(${x * 11}deg) rotateX(${-y * 11}deg) translateZ(8px)`;
        });

        el.addEventListener('mouseleave', () => {
            el.style.transform = '';
        });
    });
}


/* ============================================================
   4. NAVIGATION
============================================================ */

function go(viewName) {
    $$('.view').forEach(v => v.classList.add('hidden'));

    const target = $('#view-' + viewName);

    if (target) {
        target.classList.remove('hidden');

        target.style.animation = 'none';
        void target.offsetWidth;
        target.style.animation = '';
    }

    $$('.nav-item').forEach(n => {
        n.classList.toggle('active', n.dataset.view === viewName);
    });

    $('#sidebar').classList.remove('open');

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });

    if (viewName === 'dashboard') renderDashboard();
    if (viewName === 'students') renderStudents();
    if (viewName === 'courses') renderCourses();
    if (viewName === 'attendance') renderAttendance();
    if (viewName === 'grades') renderGrades();
}


$$('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => go(btn.dataset.view));
});


document.addEventListener('click', e => {
    const goBtn = e.target.closest('[data-go]');

    if (goBtn) {
        go(goBtn.dataset.go);
    }
});


$('#menuBtn').addEventListener('click', () => {
    $('#sidebar').classList.toggle('open');
});


/* ============================================================
   5. DASHBOARD
============================================================ */

function renderDashboard() {
    const total = DB.students.length;

    const active = DB.students.filter(s =>
        s.status === 'Active'
    ).length;

    const avgGpa = total
        ? DB.students.reduce((a, s) => a + Number(studentGpa(s)), 0) / total
        : 0;

    const avgAtt = total
        ? Math.round(DB.students.reduce((a, s) => a + Number(s.attendance), 0) / total)
        : 0;

    countUp($('#statStudents'), total);
    countUp($('#statActive'), active);
    countUp($('#statGpa'), avgGpa, 2);
    countUp($('#statAtt'), avgAtt, 0, '%');


    /* Course enrollment bars */

    const counts = {};

    COURSES.forEach(c => {
        counts[c.code] = 0;
    });

    DB.students.forEach(s => {
        counts[s.course] = (counts[s.course] || 0) + 1;
    });

    const max = Math.max(1, ...Object.values(counts));

    const barsEl = $('#courseBars');

    barsEl.innerHTML = Object.entries(counts).map(([code, n]) => `
        <div class="bar-col">
            <div class="bar-val">${n}</div>

            <div class="bar-track">
                <div class="bar-fill"
                    style="height:0;background:linear-gradient(180deg,${courseColor(code)},var(--accent))"
                    data-h="${Math.max(4, (n / max) * 100)}%">
                </div>
            </div>

            <div class="bar-name">${esc(code)}</div>
        </div>
    `).join('');

    requestAnimationFrame(() => {
        $$('.bar-fill', barsEl).forEach(b => {
            b.style.height = b.dataset.h;
        });
    });


    /* Attendance donut */

    const present = avgAtt;

    const donut = $('#donut');

    donut.style.background =
        `conic-gradient(var(--accent2) 0 ${present}%, var(--danger) ${present}% 100%)`;

    $('#donutPct').textContent = present + '%';


    /* Top performers */

    const top = [...DB.students]
        .sort((a, b) => studentAvg(b) - studentAvg(a))
        .slice(0, 6);

    $('#topStudents').innerHTML = top.length
        ? top.map((s, i) => `
            <div class="list-row">
                <div class="rank ${i < 3 ? 'top' : ''}">${i + 1}</div>

                <div class="ava"
                    style="width:32px;height:32px;font-size:.68rem;background:linear-gradient(135deg,${courseColor(s.course)},var(--accent2))">
                    ${initials(s.name)}
                </div>

                <div class="meta">
                    <strong>${esc(s.name)}</strong>
                    <small>${esc(s.course)} · Year ${s.year}</small>
                </div>

                <div class="val">${studentGpa(s)}</div>
            </div>
        `).join('')
        : `<div class="empty"><span class="big">◉</span>No students yet</div>`;


    /* Recent activity */

    $('#activityList').innerHTML = DB.activity.length
        ? DB.activity.slice(0, 12).map(a => `
            <div class="act">
                <div class="pin"></div>

                <div>
                    <div>${esc(a.text)}</div>
                    <small>${timeAgo(a.time)}</small>
                </div>
            </div>
        `).join('')
        : `<div class="empty" style="padding:30px"><span class="big">✦</span>No activity yet</div>`;

    bindTilt($('#view-dashboard'));
}


/* ============================================================
   6. STUDENTS
============================================================ */

function renderStudents() {
    const q = ($('#studentSearch').value || '').toLowerCase().trim();
    const cf = $('#courseFilter').value;
    const sf = $('#statusFilter').value;

    const list = DB.students.filter(s =>
        (!q || s.name.toLowerCase().includes(q) ||
            s.email.toLowerCase().includes(q)) &&
        (!cf || s.course === cf) &&
        (!sf || s.status === sf)
    );

    const tbody = $('#studentRows');

    if (!list.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7">
                    <div class="empty">
                        <span class="big">◉</span>
                        No students match your filters.
                    </div>
                </td>
            </tr>
        `;

        return;
    }

    tbody.innerHTML = list.map(s => `
        <tr>
            <td>
                <div class="who">
                    <div class="ava"
                        style="background:linear-gradient(135deg,${courseColor(s.course)},var(--accent2))">
                        ${initials(s.name)}
                    </div>

                    <div>
                        <strong>${esc(s.name)}</strong>
                        <small>${esc(s.email)}</small>
                    </div>
                </div>
            </td>

            <td><span class="chip">${esc(s.course)}</span></td>

            <td>Year ${s.year}</td>

            <td><strong>${studentGpa(s)}</strong></td>

            <td>
                <div style="display:flex;align-items:center;gap:9px">
                    <div class="progress" style="flex:1">
                        <i style="width:${clamp(s.attendance, 0, 100)}%"></i>
                    </div>

                    <span style="font-size:.76rem;color:var(--muted)">
                        ${s.attendance}%
                    </span>
                </div>
            </td>

            <td>
                <span class="status ${s.status.toLowerCase()}">
                    ${s.status}
                </span>
            </td>

            <td style="text-align:right;white-space:nowrap">
                <button class="mini" data-edit="${s.id}" title="Edit">✎</button>
                <button class="mini danger" data-del="${s.id}" title="Delete">🗑</button>
            </td>
        </tr>
    `).join('');
}


$('#studentSearch').addEventListener('input', renderStudents);
$('#courseFilter').addEventListener('change', renderStudents);
$('#statusFilter').addEventListener('change', renderStudents);


$('#globalSearch').addEventListener('input', e => {
    $('#studentSearch').value = e.target.value;

    if ($('#view-students').classList.contains('hidden')) {
        go('students');
    }

    renderStudents();
});


/* Edit and delete actions */

document.addEventListener('click', e => {
    const editBtn = e.target.closest('[data-edit]');

    if (editBtn) {
        openModal(editBtn.dataset.edit);
        return;
    }

    const delBtn = e.target.closest('[data-del]');

    if (delBtn) {
        const s = DB.students.find(x => x.id === delBtn.dataset.del);

        if (!s) return;

        if (confirm(`Delete "${s.name}"? This cannot be undone.`)) {
            DB.students = DB.students.filter(x => x.id !== s.id);

            logActivity(`Removed student ${s.name}`);

            save();
            refreshAll();

            toast(`${s.name} removed`, 'err');
        }
    }
});


/* ============================================================
   7. STUDENT MODAL
============================================================ */

function fillCourseSelects() {
    const opts = COURSES.map(c => `
        <option value="${c.code}">
            ${c.name} (${c.code})
        </option>
    `).join('');

    $('#fCourse').innerHTML = opts;

    $('#courseFilter').innerHTML =
        '<option value="">All Courses</option>' + opts;
}


function openModal(id = null) {
    const form = $('#studentForm');

    form.reset();

    if (id) {
        const s = DB.students.find(x => x.id === id);

        if (!s) return;

        $('#modalTitle').textContent = 'Edit Student';

        $('#modalSub').textContent =
            'Update the record and save your changes.';

        $('#fId').value = s.id;
        $('#fName').value = s.name;
        $('#fEmail').value = s.email;
        $('#fCourse').value = s.course;
        $('#fYear').value = s.year;
        $('#fStatus').value = s.status;
        $('#fAtt').value = s.attendance;

    } else {
        $('#modalTitle').textContent = 'Add Student';

        $('#modalSub').textContent =
            'Fill in the details to create a new student record.';

        $('#fId').value = '';
        $('#fAtt').value = 90;
    }

    $('#overlay').classList.add('show');

    setTimeout(() => $('#fName').focus(), 120);
}


function closeModal() {
    $('#overlay').classList.remove('show');
}


$('#addStudentBtn').addEventListener('click', () => openModal());

$('#cancelBtn').addEventListener('click', closeModal);

$('#overlay').addEventListener('click', e => {
    if (e.target.id === 'overlay') {
        closeModal();
    }
});

addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        closeModal();
    }
});


$('#studentForm').addEventListener('submit', e => {
    e.preventDefault();

    const id = $('#fId').value;

    const data = {
        name: $('#fName').value.trim(),
        email: $('#fEmail').value.trim(),
        course: $('#fCourse').value,
        year: Number($('#fYear').value),
        status: $('#fStatus').value,
        attendance: clamp(Number($('#fAtt').value) || 0, 0, 100)
    };

    if (!data.name || !data.email) {
        toast('Name and email are required', 'err');
        return;
    }

    if (!/^\S+@\S+\.\S+$/.test(data.email)) {
        toast('Please enter a valid email', 'err');
        return;
    }

    if (id) {
        const s = DB.students.find(x => x.id === id);

        if (!s) return;

        Object.assign(s, data);

        logActivity(`Updated student ${data.name}`);

        toast('Student updated successfully');

    } else {
        DB.students.unshift({
            id: uid(),
            ...data,
            grades: randomGrades(),
            created: Date.now()
        });

        logActivity(`Added new student ${data.name}`);

        toast('Student added successfully');
    }

    save();
    closeModal();
    refreshAll();
});


/* ============================================================
   8. COURSES
============================================================ */

function renderCourses() {
    $('#courseGrid').innerHTML = COURSES.map(c => {
        const enrolled = DB.students.filter(s =>
            s.course === c.code
        ).length;

        const pct = Math.round((enrolled / c.capacity) * 100);

        return `
            <div class="course-card tilt" style="--c:${c.color}">
                <div class="bar"></div>

                <div class="code">${esc(c.code)}</div>

                <h4>${esc(c.name)}</h4>

                <p>
                    <span>👤 ${esc(c.instructor)}</span>
                </p>

                <div class="progress">
                    <i style="width:${clamp(pct, 0, 100)}%;background:linear-gradient(90deg,${c.color},var(--accent2))"></i>
                </div>

                <div class="cap">
                    <span>${enrolled} / ${c.capacity} enrolled</span>
                    <span>${c.credits} credits</span>
                </div>
            </div>
        `;
    }).join('');

    bindTilt($('#courseGrid'));
}


/* ============================================================
   9. ATTENDANCE
============================================================ */

const todayKey = () => new Date().toISOString().slice(0, 10);


function renderAttendance() {
    const key = todayKey();

    DB.attendance[key] = DB.attendance[key] || {};

    const rec = DB.attendance[key];

    $('#todayLabel').textContent = new Date().toLocaleDateString(
        undefined,
        {
            weekday: 'long',
            month: 'short',
            day: 'numeric'
        }
    );

    let p = 0, a = 0, u = 0;

    $('#attList').innerHTML = DB.students.map(s => {
        const st = rec[s.id];

        if (st === 'P') p++;
        else if (st === 'A') a++;
        else u++;

        return `
            <div class="att-row">
                <div class="who">
                    <div class="ava"
                        style="background:linear-gradient(135deg,${courseColor(s.course)},var(--accent2))">
                        ${initials(s.name)}
                    </div>

                    <div>
                        <strong>${esc(s.name)}</strong>
                        <small>${esc(s.course)} · Year ${s.year}</small>
                    </div>
                </div>

                <div class="progress" style="width:120px">
                    <i style="width:${clamp(s.attendance, 0, 100)}%"></i>
                </div>

                <span style="font-size:.78rem;color:var(--muted);width:42px">
                    ${s.attendance}%
                </span>

                <div class="seg" data-sid="${s.id}">
                    <button data-mark="P" class="${st === 'P' ? 'on-p' : ''}">
                        Present
                    </button>

                    <button data-mark="L" class="${st === 'L' ? 'on-l' : ''}">
                        Late
                    </button>

                    <button data-mark="A" class="${st === 'A' ? 'on-a' : ''}">
                        Absent
                    </button>
                </div>
            </div>
        `;
    }).join('') || `
        <div class="empty">
            <span class="big">◉</span>
            No students to mark
        </div>
    `;

    $('#attPresent').textContent = p;
    $('#attAbsent').textContent = a;
    $('#attUnmarked').textContent = u;
}


$('#attList').addEventListener('click', e => {
    const btn = e.target.closest('[data-mark]');

    if (!btn) return;

    const seg = btn.closest('.seg');
    const sid = seg.dataset.sid;
    const key = todayKey();

    DB.attendance[key] = DB.attendance[key] || {};

    const cur = DB.attendance[key][sid];

    DB.attendance[key][sid] =
        cur === btn.dataset.mark ? undefined : btn.dataset.mark;

    if (!DB.attendance[key][sid]) {
        delete DB.attendance[key][sid];
    }

    const s = DB.students.find(x => x.id === sid);

    if (s) {
        if (btn.dataset.mark === 'P') {
            s.attendance = clamp(s.attendance + 1, 0, 100);
        }

        if (btn.dataset.mark === 'A') {
            s.attendance = clamp(s.attendance - 1, 0, 100);
        }
    }

    save();
    renderAttendance();

    toast('Attendance updated', 'info');
});


/* ============================================================
   10. GRADES
============================================================ */

function renderGrades() {
    $('#gradeRows').innerHTML = DB.students.map(s => {
        const avg = studentAvg(s);
        const letter = letterOf(avg);

        return `
            <tr>
                <td>
                    <div class="who">
                        <div class="ava"
                            style="width:34px;height:34px;font-size:.7rem;background:linear-gradient(135deg,${courseColor(s.course)},var(--accent2))">
                            ${initials(s.name)}
                        </div>

                        <div>
                            <strong>${esc(s.name)}</strong>
                            <small>${esc(s.course)}</small>
                        </div>
                    </div>
                </td>

                ${SUBJECTS.map(sub => `
                    <td>
                        <input
                            class="score-input"
                            type="number"
                            min="0"
                            max="100"
                            value="${s.grades?.[sub] ?? 0}"
                            data-gid="${s.id}"
                            data-sub="${sub}">
                    </td>
                `).join('')}

                <td><strong>${avg.toFixed(1)}</strong></td>
                <td>${studentGpa(s)}</td>
                <td><span class="letter l-${letter}">${letter}</span></td>
            </tr>
        `;
    }).join('') || `
        <tr>
            <td colspan="8">
                <div class="empty">
                    <span class="big">★</span>
                    No students yet
                </div>
            </td>
        </tr>
    `;
}


$('#gradeRows').addEventListener('input', e => {
    const inp = e.target.closest('[data-gid]');

    if (!inp) return;

    const s = DB.students.find(x => x.id === inp.dataset.gid);

    if (!s) return;

    s.grades = s.grades || {};

    s.grades[inp.dataset.sub] = clamp(
        Number(inp.value) || 0,
        0,
        100
    );

    const row = inp.closest('tr');

    const avg = studentAvg(s);
    const letter = letterOf(avg);

    const cells = row.querySelectorAll('td');

    cells[cells.length - 3].innerHTML =
        `<strong>${avg.toFixed(1)}</strong>`;

    cells[cells.length - 2].textContent = studentGpa(s);

    cells[cells.length - 1].innerHTML =
        `<span class="letter l-${letter}">${letter}</span>`;

    save();
});


/* ============================================================
   11. HOME STATS + GLOBAL REFRESH
============================================================ */

function renderHomeStats() {
    const total = DB.students.length;

    const avgGpa = total
        ? DB.students.reduce((a, s) => a + Number(studentGpa(s)), 0) / total
        : 0;

    const avgAtt = total
        ? Math.round(DB.students.reduce((a, s) => a + Number(s.attendance), 0) / total)
        : 0;

    countUp($('#heroStudents'), total);
    countUp($('#heroCourses'), COURSES.length);
    countUp($('#heroGpa'), avgGpa, 2);
    countUp($('#heroAtt'), avgAtt, 0, '%');
}


function refreshAll() {
    renderHomeStats();
    renderDashboard();
    renderStudents();
    renderCourses();
    renderGrades();
    renderAttendance();
}


/* ============================================================
   12. BOOT
============================================================ */

fillCourseSelects();

refreshAll();

bindTilt(document);

logActivity('System initialised — welcome to EduSphere');

save();


/* Keyboard shortcut: N to add a student */

addEventListener('keydown', e => {
    if (
        e.key.toLowerCase() === 'n' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !['INPUT', 'SELECT', 'TEXTAREA'].includes(
            document.activeElement.tagName
        )
    ) {
        openModal();
    }
});
