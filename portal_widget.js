/* ==========================================================================
   ServiceNow Service Portal Widget Controller (portal_widget.js)
   Simulates AngularJS Client Controller & Server Script logic
   ========================================================================== */

// --- ServiceNow Schema In-Memory Databases ---
const DB = {
  // x_slrw_book (Book Inventory Table)
  books: [
    { id: 'bk-algo', title: 'Introduction to Algorithms', author: 'Thomas H. Cormen', category: 'Computer Science', total_copies: 5, available_copies: 3, isbn: '978-0262033848', location: 'Shelf A1', rating: 4.8 },
    { id: 'bk-cc', title: 'Clean Code', author: 'Robert C. Martin', category: 'Computer Science', total_copies: 4, available_copies: 4, isbn: '978-0132350884', location: 'Shelf A3', rating: 4.7 },
    { id: 'bk-calc', title: 'Calculus: Early Transcendentals', author: 'James Stewart', category: 'Mathematics', total_copies: 3, available_copies: 1, isbn: '978-0538497909', location: 'Shelf B2', rating: 4.5 },
    { id: 'bk-brief', title: 'A Brief History of Time', author: 'Stephen Hawking', category: 'Physics', total_copies: 2, available_copies: 2, isbn: '978-0553380163', location: 'Shelf C1', rating: 4.9 },
    { id: 'bk-mock', title: 'To Kill a Mockingbird', author: 'Harper Lee', category: 'Literature', total_copies: 6, available_copies: 6, isbn: '978-0446310789', location: 'Shelf D4', rating: 4.6 },
    { id: 'bk-art', title: 'The Art of Computer Programming', author: 'Donald E. Knuth', category: 'Computer Science', total_copies: 2, available_copies: 0, isbn: '978-0201896831', location: 'Shelf A2', rating: 4.9 }
  ],
  
  // x_slrw_request (Book Request Table - Mock initial data)
  requests: [
    {
      sys_id: 'req-init-1',
      number: 'REQ0001001',
      book_id: 'bk-algo',
      borrow_date: '', // Set dynamically to today - 4 days
      duration_days: 7,
      requester: 'John Doe (Student)',
      department: 'Computer Science & Engineering',
      purpose: 'Term project reading assignment on graph algorithms.',
      approver: 'librarian.alice@university.edu',
      status: 'approved', // Active loan
      comments: 'Approved by Alice. Please return within 7 days.',
      created_on: '',
      is_overdue: false
    },
    {
      sys_id: 'req-init-2',
      number: 'REQ0001002',
      book_id: 'bk-calc',
      borrow_date: '', // Set dynamically
      duration_days: 14,
      requester: 'Sarah Jenkins (Student)',
      department: 'Mechanical Engineering',
      purpose: 'Preparing for math midterms next week.',
      approver: 'librarian.bob@university.edu',
      status: 'requested', // Pending approval
      comments: '',
      created_on: '',
      is_overdue: false
    }
  ],

  // System notification logs (simulating out-of-box emails/SMS)
  notifications: []
};

// Global Evaluator Config links
let evaluatorConfig = {
  gitHubUrl: 'https://github.com/mithravindha/serviceNow-Library-Workflow',
  demoUrl: 'http://localhost:8000/index.html'
};

// Global State
let currentRequestState = {
  selectedBook: null,
  selectedCategory: 'All',
  borrowDuration: 7
};

// Initialize Date Variables
const today = new Date().toISOString().split('T')[0];

// On Document Load
document.addEventListener('DOMContentLoaded', () => {
  // Set mock borrowing dates relative to today
  const date4DaysAgo = new Date();
  date4DaysAgo.setDate(date4DaysAgo.getDate() - 4);
  const date4DaysAgoStr = date4DaysAgo.toISOString().split('T')[0];

  const date1DayAgo = new Date();
  date1DayAgo.setDate(date1DayAgo.getDate() - 1);
  const date1DayAgoStr = date1DayAgo.toISOString().split('T')[0];

  DB.requests[0].borrow_date = date4DaysAgoStr;
  DB.requests[0].created_on = date4DaysAgoStr + ' 10:14:22';

  DB.requests[1].borrow_date = today;
  DB.requests[1].created_on = date1DayAgoStr + ' 15:45:10';

  // Render HTML Elements
  renderCatalogFilters();
  renderBooks();
  renderMyRequests();
  refreshUIState();
  syncEvaluatorLinks();

  // Bind notifications bell
  document.getElementById('notificationBellBtn').addEventListener('click', toggleNotificationDrawer);
  document.getElementById('notificationDrawerCloseBtn').addEventListener('click', toggleNotificationDrawer);

  // Bind theme toggle
  document.getElementById('themeToggleBtn').addEventListener('click', toggleTheme);

  // Listen to duration changes
  document.getElementById('borrowDuration').addEventListener('input', (e) => {
    currentRequestState.borrowDuration = parseInt(e.target.value);
    document.getElementById('durationDaysDisplay').textContent = `${currentRequestState.borrowDuration} days`;
    updateCostEstimator();
  });

  // Log initial notifications
  addNotification('Email Dispatch (Approval Requested)', 'librarian.bob@university.edu', `A new book borrowing request (REQ0001002) has been queued.\n\nStudent: Sarah Jenkins\nBook: Calculus: Early Transcendentals\nDuration: 14 days\nReason: Preparing for math midterms next week.`, 'email');
});

// Sync Evaluator links between state and UI
function syncEvaluatorLinks() {
  const gitLinks = document.querySelectorAll('.eval-github-link');
  const demoLinks = document.querySelectorAll('.eval-demo-link');
  
  gitLinks.forEach(link => {
    link.href = evaluatorConfig.gitHubUrl;
    link.innerHTML = `<i class="fa-brands fa-github"></i> GitHub Repository`;
  });
  demoLinks.forEach(link => {
    link.href = evaluatorConfig.demoUrl;
    link.innerHTML = `<i class="fa-solid fa-square-rss"></i> Live Demo Link`;
  });

  // Update inputs in the dev hub settings panel if they exist
  const gitInput = document.getElementById('settingGitHubUrl');
  const demoInput = document.getElementById('settingDemoUrl');
  if (gitInput) gitInput.value = evaluatorConfig.gitHubUrl;
  if (demoInput) demoInput.value = evaluatorConfig.demoUrl;
}

// Function to allow custom links updates
function updateEvaluatorLinks(event) {
  event.preventDefault();
  const gitVal = document.getElementById('settingGitHubUrl').value.trim();
  const demoVal = document.getElementById('settingDemoUrl').value.trim();
  
  if (gitVal) evaluatorConfig.gitHubUrl = gitVal;
  if (demoVal) evaluatorConfig.demoUrl = demoVal;
  
  syncEvaluatorLinks();
  showToast('Evaluator links updated successfully!', 'success');
}

// --- RENDER FUNCTIONS ---

function renderCatalogFilters() {
  const container = document.getElementById('catalogFilterBar');
  if (!container) return;
  container.innerHTML = '';

  // Collect unique categories
  const categories = ['All', ...new Set(DB.books.map(b => b.category))];

  categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = `filter-btn ${currentRequestState.selectedCategory === cat ? 'active' : ''}`;
    btn.textContent = cat;
    btn.onclick = () => {
      currentRequestState.selectedCategory = cat;
      renderCatalogFilters();
      renderBooks();
    };
    container.appendChild(btn);
  });
}

function renderBooks() {
  const container = document.getElementById('booksSelector');
  if (!container) return;
  container.innerHTML = '';

  const filterCat = currentRequestState.selectedCategory;
  const filtered = filterCat === 'All' ? DB.books : DB.books.filter(b => b.category === filterCat);

  // Search filter
  const searchInput = document.getElementById('portalSearch');
  const searchVal = searchInput ? searchInput.value.toLowerCase().trim() : '';

  const finalFiltered = filtered.filter(b => {
    if (!searchVal) return true;
    return b.title.toLowerCase().includes(searchVal) || b.author.toLowerCase().includes(searchVal) || b.isbn.toLowerCase().includes(searchVal);
  });

  if (finalFiltered.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-book-open empty-icon"></i>
        <p>No books match your criteria. Try adjusting the search or category filter.</p>
      </div>
    `;
    return;
  }

  finalFiltered.forEach(book => {
    const isSelected = currentRequestState.selectedBook?.id === book.id;
    const isAvailable = book.available_copies > 0;
    
    // Choose covers icon based on category
    let iconClass = 'fa-solid fa-book';
    if (book.category === 'Computer Science') iconClass = 'fa-solid fa-laptop-code';
    if (book.category === 'Mathematics') iconClass = 'fa-solid fa-calculator';
    if (book.category === 'Physics') iconClass = 'fa-solid fa-atom';
    if (book.category === 'Literature') iconClass = 'fa-solid fa-feather-pointed';

    const card = document.createElement('div');
    card.className = `book-card ${isSelected ? 'selected' : ''}`;
    card.setAttribute('data-id', book.id);
    card.onclick = () => selectBook(book.id);

    card.innerHTML = `
      <div class="book-cover-mock">
        <i class="${iconClass}"></i>
      </div>
      <div class="book-card-info">
        <h4 class="book-title">${book.title}</h4>
        <p class="book-author">By ${book.author}</p>
        <div class="book-meta">
          <span class="book-category-tag">${book.category}</span>
          <span class="book-count-badge ${isAvailable ? 'in-stock' : 'out-stock'}">
            ${isAvailable ? `${book.available_copies}/${book.total_copies} Available` : 'Out of Stock'}
          </span>
          <span style="color:var(--text-muted)">• ${book.location}</span>
        </div>
      </div>
      <div class="book-select-indicator">
        <i class="fa-solid fa-circle-check"></i>
      </div>
    `;
    container.appendChild(card);
  });
}

// Bind search input to dynamically filter books
document.getElementById('portalSearch').addEventListener('input', renderBooks);

function selectBook(id) {
  const book = DB.books.find(b => b.id === id);
  if (!book) return;

  currentRequestState.selectedBook = book;
  renderBooks();
  
  // Make form section visible
  document.getElementById('requestFormSection').classList.remove('hidden');
  updateCostEstimator();
  checkSectionVisibility();

  showToast(`Selected Book: ${book.title}`, 'info');
}

function checkSectionVisibility() {
  const formSection = document.getElementById('requestFormSection');
  if (currentRequestState.selectedBook) {
    formSection.classList.remove('hidden');
    formSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } else {
    formSection.classList.add('hidden');
  }
}

function updateCostEstimator() {
  const book = currentRequestState.selectedBook;
  const duration = currentRequestState.borrowDuration;

  const rateValue = document.getElementById('rateValue');
  const durationValue = document.getElementById('durationValue');
  const fineRiskValue = document.getElementById('fineRiskValue');

  if (!book) {
    rateValue.textContent = 'None';
    durationValue.textContent = '0 days';
    fineRiskValue.textContent = '$0.00';
    return;
  }

  rateValue.textContent = book.title;
  durationValue.textContent = `${duration} days`;
  
  // Late fine risk estimation (if overdue, standard fine is $0.50/day)
  const estimatedFine = duration > 7 ? (duration - 7) * 0.50 : 0.00;
  fineRiskValue.textContent = `$${estimatedFine.toFixed(2)} (Standard SLA: 7 days)`;
}

// --- FORM HANDLING ---

function handleFormSubmit(event) {
  event.preventDefault();

  const book = currentRequestState.selectedBook;
  const duration = currentRequestState.borrowDuration;

  if (!book) {
    showToast('Please select a book from the catalog first.', 'error');
    return;
  }

  // Double request check (already pending or approved for this student)
  const activeRequest = DB.requests.some(r => 
    r.book_id === book.id && 
    r.requester === 'John Doe (Student)' &&
    (r.status === 'requested' || r.status === 'approved')
  );

  if (activeRequest) {
    showToast(`You already have a pending or active request for this book.`, 'warning');
    return;
  }

  const purpose = document.getElementById('requestPurpose').value.trim();
  const approver = document.getElementById('approverSelect').value;

  const requestNum = generateRequestNumber();
  const sysId = 'req-' + Math.random().toString(36).substr(2, 9);
  const dateNow = new Date().toISOString().replace('T', ' ').substr(0, 19);

  const newRequest = {
    sys_id: sysId,
    number: requestNum,
    book_id: book.id,
    borrow_date: today,
    duration_days: duration,
    requester: 'John Doe (Student)',
    department: 'Computer Science & Engineering',
    purpose: purpose,
    approver: approver,
    status: 'requested',
    comments: '',
    created_on: dateNow,
    is_overdue: false
  };

  // Insert Request
  DB.requests.push(newRequest);

  // Trigger Flow Designer Simulator (lights up steps)
  if (typeof triggerFlowDesignerExecution === 'function') {
    triggerFlowDesignerExecution(newRequest);
  }

  // Clear selections
  resetRequestForm();
  
  // Switch to My Requests tab
  switchWidgetTab('my-requests');
  
  // Dispatch notification
  addNotification('Email Dispatch (Approval Requested)', approver, `A new book borrowing request (${requestNum}) requires review.\n\nStudent: John Doe\nBook: ${book.title}\nISBN: ${book.isbn}\nReason: ${purpose}`, 'email');
  
  showToast(`Borrow request ${requestNum} submitted successfully!`, 'success');
}

function resetRequestForm() {
  document.getElementById('bookRequestForm').reset();
  currentRequestState.selectedBook = null;
  currentRequestState.borrowDuration = 7;
  document.getElementById('durationDaysDisplay').textContent = '7 days';
  renderBooks();
  updateCostEstimator();
  checkSectionVisibility();
}

function generateRequestNumber() {
  const lastReq = DB.requests[DB.requests.length - 1];
  if (!lastReq) return 'REQ0001001';
  const numPart = parseInt(lastReq.number.replace('REQ', '')) + 1;
  return 'REQ' + numPart.toString().padStart(7, '0');
}

// --- TAB NAVIGATION ---

function switchWidgetTab(tabName) {
  const paneNew = document.getElementById('paneNewRequest');
  const paneMy = document.getElementById('paneMyRequests');
  const tabNewBtn = document.getElementById('tabNewRequestBtn');
  const tabMyBtn = document.getElementById('tabMyRequestsBtn');

  if (tabName === 'new-request') {
    paneNew.classList.add('active');
    paneMy.classList.remove('active');
    tabNewBtn.classList.add('active');
    tabMyBtn.classList.remove('active');
    renderBooks();
  } else if (tabName === 'my-requests') {
    paneNew.classList.remove('active');
    paneMy.classList.add('active');
    tabNewBtn.classList.remove('active');
    tabMyBtn.classList.add('active');
    renderMyRequests();
  }
}

// --- MY REQUESTS TABLE ---

function renderMyRequests() {
  const tbody = document.getElementById('myRequestsTableBody');
  const emptyState = document.getElementById('myRequestsEmpty');
  const countBadge = document.getElementById('myRequestsCount');
  
  if (!tbody) return;
  tbody.innerHTML = '';
  
  // Filter for student 'John Doe (Student)'
  const studentRequests = DB.requests.filter(r => r.requester === 'John Doe (Student)');
  countBadge.textContent = studentRequests.length;

  if (studentRequests.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  } else {
    emptyState.classList.add('hidden');
  }

  // Sort by Request Number descending
  const sorted = [...studentRequests].sort((a,b) => b.number.localeCompare(a.number));

  sorted.forEach(req => {
    const book = DB.books.find(b => b.id === req.book_id);
    
    // Status Badge
    let badgeClass = `badge badge-${req.status}`;
    let displayStatus = req.status.charAt(0).toUpperCase() + req.status.slice(1);
    
    if (req.is_overdue) {
      badgeClass = `badge badge-overdue`;
      displayStatus = 'Overdue';
    }

    // Dynamic Action Button (Cancel if requested, Return if borrowed/approved)
    let actionBtn = '';
    if (req.status === 'requested') {
      actionBtn = `<button class="btn btn-secondary btn-sm" onclick="cancelRequest('${req.sys_id}')" style="border-color: var(--status-booked); color: var(--status-booked);"><i class="fa-solid fa-ban"></i> Cancel</button>`;
    } else if (req.status === 'approved') {
      actionBtn = `<button class="btn btn-primary btn-sm" onclick="returnBook('${req.sys_id}')" style="background-color: var(--status-returned); border-color: var(--status-returned); color: white;"><i class="fa-solid fa-arrow-rotate-left"></i> Return</button>`;
    }

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><a href="javascript:void(0)" class="approval-number" onclick="viewRequestDetails('${req.sys_id}')">${req.number}</a></td>
      <td><strong>${book ? book.title : 'Unknown Book'}</strong></td>
      <td>${req.borrow_date}</td>
      <td>${req.duration_days} days</td>
      <td><span style="font-size: 11px;">${req.approver.split('@')[0]}</span></td>
      <td><span class="${badgeClass}">${displayStatus}</span></td>
      <td>
        <div style="display:flex; gap:6px;">
          <button class="btn btn-secondary btn-sm" onclick="viewRequestDetails('${req.sys_id}')"><i class="fa-solid fa-eye"></i> Details</button>
          ${actionBtn}
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function cancelRequest(sysId) {
  if (!confirm('Are you sure you want to cancel this borrow request?')) return;

  const request = DB.requests.find(r => r.sys_id === sysId);
  if (request) {
    request.status = 'cancelled';
    request.comments = 'Cancelled by student.';
    
    renderMyRequests();
    renderBooks();
    
    // Refresh librarian approvals queue
    if (typeof renderApprovalsList === 'function') {
      renderApprovalsList();
    }
    
    // Notify
    addNotification('Email Dispatch (Cancelled)', request.approver, `Borrow request (${request.number}) has been cancelled by the student.`, 'email');
    showToast(`Request ${request.number} cancelled.`, 'info');
  }
}

function returnBook(sysId) {
  if (!confirm('Confirm return of this library book?')) return;

  const request = DB.requests.find(r => r.sys_id === sysId);
  if (request) {
    request.status = 'returned';
    request.is_overdue = false;
    request.comments = 'Book checked back in successfully.';

    // Return inventory copy
    const book = DB.books.find(b => b.id === request.book_id);
    if (book) {
      book.available_copies = Math.min(book.total_copies, book.available_copies + 1);
    }
    
    renderMyRequests();
    renderBooks();
    refreshUIState();
    
    // Notify Librarian
    addNotification('Email Dispatch (Book Returned)', request.approver, `Book returned and inventory checked back in.\n\nBook: ${book.title}\nRequest Number: ${request.number}\nAvailable Copies: ${book.available_copies}/${book.total_copies}`, 'email');
    
    showToast(`Book returned successfully! Inventory updated.`, 'success');
  }
}

// --- TICKET DETAILED MODAL ---

function viewRequestDetails(sysId) {
  const request = DB.requests.find(r => r.sys_id === sysId);
  if (!request) return;

  const book = DB.books.find(b => b.id === request.book_id);
  const modal = document.getElementById('ticketModal');
  const title = document.getElementById('ticketModalTitle');
  const body = document.getElementById('ticketModalBody');

  title.innerHTML = `<i class="fa-solid fa-file-lines text-primary"></i> ServiceNow Ticket: ${request.number}`;
  
  let statusBadge = `<span class="badge badge-${request.status}">${request.status.toUpperCase()}</span>`;
  if (request.is_overdue) {
    statusBadge = `<span class="badge badge-overdue">OVERDUE</span>`;
  }

  body.innerHTML = `
    <div class="ticket-row"><strong>Table Registry:</strong> <span>x_slrw_request (Library Workflow)</span></div>
    <div class="ticket-row"><strong>Sys ID:</strong> <span style="font-family: monospace; font-size:10px;">${request.sys_id}</span></div>
    <div class="ticket-row"><strong>Requester:</strong> <span>${request.requester} (${request.department})</span></div>
    <div class="ticket-row"><strong>Requested Book:</strong> <span>${book ? book.title : 'Unknown'}</span></div>
    <div class="ticket-row"><strong>ISBN Number:</strong> <span>${book ? book.isbn : 'N/A'}</span></div>
    <div class="ticket-row"><strong>Borrow Date:</strong> <span>${request.borrow_date}</span></div>
    <div class="ticket-row"><strong>Duration Days:</strong> <span>${request.duration_days} days</span></div>
    <div class="ticket-row"><strong>Assigned Approver:</strong> <span>${request.approver}</span></div>
    <div class="ticket-row"><strong>Created On:</strong> <span>${request.created_on}</span></div>
    <div class="ticket-row"><strong>Workflow Status:</strong> <span>${statusBadge}</span></div>
    <div class="ticket-row" style="flex-direction: column; align-items: flex-start; gap: 4px;">
      <strong>Purpose / Reason:</strong>
      <div style="background-color: var(--bg-primary); padding: 8px; width: 100%; border-radius: 4px; font-size: 11px;">
        ${request.purpose}
      </div>
    </div>
    ${request.comments ? `
    <div class="ticket-row" style="flex-direction: column; align-items: flex-start; gap: 4px;">
      <strong>Librarian Comments:</strong>
      <div style="background-color: rgba(37, 99, 235, 0.05); border-left: 2px solid var(--color-primary); padding: 8px; width: 100%; border-radius: 4px; font-size: 11px;">
        ${request.comments}
      </div>
    </div>
    ` : ''}
  `;

  modal.classList.remove('hidden');
}

function closeTicketModal() {
  document.getElementById('ticketModal').classList.add('hidden');
}

// --- THEME & NOTIFICATION CONSOLE ---

function toggleTheme() {
  const body = document.body;
  const themeToggle = document.getElementById('themeToggleBtn');
  
  if (body.classList.contains('light-theme')) {
    body.classList.remove('light-theme');
    body.classList.add('dark-theme');
    themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
    showToast('Dark mode activated', 'info');
  } else {
    body.classList.remove('dark-theme');
    body.classList.add('light-theme');
    themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
    showToast('Light mode activated', 'info');
  }
}

function toggleNotificationDrawer() {
  const drawer = document.getElementById('notificationDrawer');
  drawer.classList.toggle('open');
}

function addNotification(title, recipient, body, type = 'email') {
  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  
  const newNotif = {
    title: title,
    recipient: recipient,
    body: body,
    timestamp: timestamp,
    type: type
  };

  DB.notifications.unshift(newNotif); // latest first
  
  // Render list
  renderNotificationDrawer();
  
  // Update badge count
  const badge = document.getElementById('notificationBadge');
  badge.textContent = DB.notifications.length;
}

function renderNotificationDrawer() {
  const body = document.getElementById('notificationDrawerBody');
  if (!body) return;
  body.innerHTML = '';

  if (DB.notifications.length === 0) {
    body.innerHTML = '<div class="empty-state"><p>No system notifications logged in this session.</p></div>';
    return;
  }

  DB.notifications.forEach(notif => {
    const item = document.createElement('div');
    item.className = `notif-log-item ${notif.type}-notif`;
    
    let icon = notif.type === 'email' ? 'fa-regular fa-envelope' : 'fa-solid fa-comment-sms';
    let typeLabel = notif.type.toUpperCase() + ' DISPATCH';

    item.innerHTML = `
      <div class="notif-meta">
        <span><i class="${icon}"></i> ${typeLabel}</span>
        <span>${notif.timestamp}</span>
      </div>
      <div class="notif-title">${notif.title}</div>
      <div class="notif-recipients"><strong>To:</strong> ${notif.recipient}</div>
      <div class="notif-body-content">${notif.body}</div>
    `;
    body.appendChild(item);
  });
}

// --- UTILITY TOAST SYSTEM ---

function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let icon = 'fa-solid fa-circle-check';
  if (type === 'error') icon = 'fa-solid fa-circle-exclamation';
  if (type === 'warning') icon = 'fa-solid fa-triangle-exclamation';
  if (type === 'info') icon = 'fa-solid fa-circle-info';

  toast.innerHTML = `
    <i class="${icon}"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  // Auto-remove
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 4000);
}

function refreshUIState() {
  // Sync counts
  const studentRequests = DB.requests.filter(r => r.requester === 'John Doe (Student)');
  document.getElementById('myRequestsCount').textContent = studentRequests.length;
}
