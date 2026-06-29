const base = '/users';

const form = document.getElementById('contactForm');
const insertBtn = document.getElementById('insertBtn');
const updateBtn = document.getElementById('updateBtn');
const clearBtn = document.getElementById('clearBtn');
const usersTableBody = document.querySelector('#usersTable tbody');
const searchBtn = document.getElementById('searchBtn');
const userinfoTableBody = document.querySelector('#userinfoTable tbody');
const educationTableBody = document.querySelector('#educationTable tbody');
const auditTableBody = document.querySelector('#auditTable tbody');
const userSearch = document.getElementById('userSearch');
const searchResultSearch = document.getElementById('searchResultSearch');
const educationSearch = document.getElementById('educationSearch');
const educationViewBtn = document.getElementById('educationViewBtn');
const searchResultTableBody = document.querySelector('#searchResultTable tbody');

let selectedId = null;
let loadedUsers = [];
let showEducationTable = false;
let searchResults = [];

async function loadUsers() {
  const res = await fetch(base, { cache: 'no-store' });
  loadedUsers = await res.json();

  console.log('LOADED USERS:', loadedUsers);

  renderAllTables();
}

function renderAllTables() {
  const q = userSearch.value.trim().toLowerCase();
  const filteredUsers = loadedUsers.filter((u) => {
    const text = `${u.name} ${u.phone}`.toLowerCase();
    return !q || text.includes(q);
  });
  renderUsersTable(filteredUsers);
  renderUserInfoTable(filteredUsers);
  if (showEducationTable) {
    renderEducationTable(filteredUsers, educationSearch.value.trim());
  } else {
    educationTableBody.innerHTML = '';
  }
  renderAuditTable(filteredUsers);
  renderSearchResultTable(searchResults);
}

function renderUsersTable(users) {
  usersTableBody.innerHTML = '';
  users.forEach((u) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${u.name || ''}</td>
      <td>${u.phone || ''}</td>
      <td>${u.createdAt ? new Date(u.createdAt).toLocaleString() : ''}</td>
    `;
    tr.onclick = () => selectUser(u);
    usersTableBody.appendChild(tr);
  });
}

function renderUserInfoTable(users) {
  userinfoTableBody.innerHTML = '';
  users.forEach((u) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${u.name || ''}</td>
      <td>${u.userInfo?.age ?? ''}</td>
      <td>${u.userInfo?.dob ? new Date(u.userInfo.dob).toLocaleDateString() : ''}</td>
      <td>${u.userInfo?.nationality || ''}</td>
      <td>${u.userInfo?.bloodGroup || ''}</td>
      <td>${u.userInfo?.address || ''}</td>
      <td>${u.userInfo?.maritalStatus || ''}</td>
      <td>${u.userInfo?.hobby || ''}</td>
    `;
    userinfoTableBody.appendChild(tr);
  });
}
function renderEducationTable(users, searchText) {
  educationTableBody.innerHTML = '';

  users.forEach((u) => {
    const education = u.educations?.[0];

    if (!education) return;

    if (
      searchText &&
      !u.name.toLowerCase().includes(searchText.toLowerCase())
    ) {
      return;
    }

    const tr = document.createElement('tr');

    tr.innerHTML = `
      <td>${u.name || ''}</td>
      <td>${education.degree || ''}</td>
      <td>${education.passingYear || ''}</td>
      <td>${education.institute || ''}</td>
      <td>${education.result || ''}</td>
    `;

    educationTableBody.appendChild(tr);
  });
}
function renderSearchResultTable(users) {
  searchResultTableBody.innerHTML = '';

  users.forEach((u) => {
    const education = u.educations?.[0];

    const latestAudit =
      u.auditLogs?.length > 0
        ? [...u.auditLogs].sort(
            (a, b) =>
              new Date(b.createdAt) - new Date(a.createdAt)
          )[0]
        : null;

    const tr = document.createElement('tr');

    tr.innerHTML = `
      <td>${u.name || ''}</td>
      <td>${u.phone || ''}</td>

      <td>${u.userInfo?.age ?? ''}</td>

      <td>${
        u.userInfo?.dob
          ? new Date(u.userInfo.dob).toLocaleDateString()
          : ''
      }</td>

      <td>${u.userInfo?.nationality || ''}</td>
      <td>${u.userInfo?.bloodGroup || ''}</td>
      <td>${u.userInfo?.address || ''}</td>
      <td>${u.userInfo?.maritalStatus || ''}</td>
      <td>${u.userInfo?.hobby || ''}</td>

      <td>${education?.degree || ''}</td>
      <td>${education?.passingYear || ''}</td>
      <td>${education?.institute || ''}</td>
      <td>${education?.result || ''}</td>

      <td>${latestAudit?.action || ''}</td>
      <td>${formatAuditDetails(latestAudit?.details || '')}</td>
    `;

    searchResultTableBody.appendChild(tr);
  });
}

function formatAuditDetails(details) {
  try {
    const obj = JSON.parse(details);

    if (!obj || typeof obj !== 'object') {
      return obj || '';
    }

    const labels = {
      name: 'Name',
      phone: 'Phone',
      age: 'Age',
      nationality: 'Nationality',
      bloodGroup: 'Blood Group',
      address: 'Address',
      maritalStatus: 'Marital Status',
      hobby: 'Hobby',
      degree: 'Degree',
      passingYear: 'Passing Year',
      institute: 'Institute',
      result: 'Result',
    };

    return Object.entries(obj)
      .map(([field, value]) => `${labels[field] || field}: ${value}`)
      .join('<br>');
  } catch {
    return details || '';
  }
}

function renderAuditTable(users) {
  auditTableBody.innerHTML = '';
  const logs = users.flatMap((u) =>
    (u.auditLogs || []).map((log) => ({
      userName: u.name,
      ...log,
    })),
  );
  logs
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .forEach((log) => {
      const tr = document.createElement('tr');
      const details = formatAuditDetails(log.details);
      tr.innerHTML = `
        <td>${log.createdAt ? new Date(log.createdAt).toLocaleString() : ''}</td>
        <td>${log.userName || ''}</td>
        <td>${log.action || ''}</td>
        <td>${details}</td>
      `;
      auditTableBody.appendChild(tr);
    });
}

function getFormData() {
  const fd = new FormData(form);

  const parseValue = (name) => {
    const raw = fd.get(name);
    if (raw == null) return undefined;
    const value = raw.toString().trim();
    return value === '' ? undefined : value;
  };

  const degree = parseValue('educationDegree');
  const passingYear = parseValue('educationPassingYear');
  const institute = parseValue('educationInstitute');
  const result = parseValue('educationResult');

  const ageValue = parseValue('age');
  const data = {
    name: parseValue('name'),
    phone: parseValue('phone'),
    age: ageValue ? parseInt(ageValue, 10) : undefined,
    dob: parseValue('dob'),
    nationality: parseValue('nationality'),
    bloodGroup: parseValue('bloodGroup'),
    address: parseValue('address'),
    maritalStatus: parseValue('maritalStatus'),
    hobby: parseValue('hobby'),
    degree,
    passingYear,
    institute,
    result,
  };

  Object.keys(data).forEach((key) => {
    if (data[key] === undefined) delete data[key];
  });

  return data;
}

async function insert() {
  const data = getFormData();
  await fetch(base, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  clearForm();
  userSearch.value = '';
  searchResultSearch.value = '';
  await loadUsers();
}

async function update() {
  if (!selectedId) return;
  const data = getFormData();
  await fetch(`${base}/${selectedId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  clearForm();
  userSearch.value = '';
  searchResultSearch.value = '';
  await loadUsers();
}

function selectUser(u) {
  selectedId = u.id;

  updateBtn.disabled = false;
  insertBtn.disabled = true;

  form.elements.namedItem('name').value = u.name || '';
  form.elements.namedItem('phone').value = u.phone || '';

  form.elements.namedItem('age').value = u.userInfo?.age ?? '';

  form.elements.namedItem('dob').value = u.userInfo?.dob
    ? new Date(u.userInfo.dob).toISOString().split('T')[0]
    : '';

  form.elements.namedItem('nationality').value = u.userInfo?.nationality || '';

  form.elements.namedItem('bloodGroup').value = u.userInfo?.bloodGroup || '';

  form.elements.namedItem('address').value = u.userInfo?.address || '';

  form.elements.namedItem('maritalStatus').value =
    u.userInfo?.maritalStatus || '';

  form.elements.namedItem('hobby').value = u.userInfo?.hobby || '';

  const edu = u.educations?.[0];

  form.elements.namedItem('educationDegree').value = edu?.degree || '';

  form.elements.namedItem('educationPassingYear').value =
    edu?.passingYear || '';

  form.elements.namedItem('educationInstitute').value = edu?.institute || '';

  form.elements.namedItem('educationResult').value = edu?.result || '';
}

function clearForm() {
  form.reset();
  selectedId = null;
  updateBtn.disabled = true;
  insertBtn.disabled = false;
}

insertBtn.addEventListener('click', insert);
updateBtn.addEventListener('click', update);
clearBtn.addEventListener('click', clearForm);
userSearch.addEventListener('input', renderAllTables);
educationViewBtn.addEventListener('click', () => {
  showEducationTable = !showEducationTable;
  educationViewBtn.textContent = showEducationTable ? 'Hide' : 'View';
  renderAllTables();
});
searchBtn.addEventListener('click', () => {
  const q = searchResultSearch.value.trim().toLowerCase();

  searchResults = loadedUsers.filter((u) =>
    u.name.toLowerCase().includes(q)
  );

  renderSearchResultTable(searchResults);
});
loadUsers();
console.log("New_Feather");
