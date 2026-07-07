/* ==========================================================================
   ServiceNow Backend Systems Visualizer (backend_visualizer.js)
   Controls Schema, Approver queues, Flow Designer and REST APIs
   ========================================================================== */

// Store flow execution context
let activeFlowRequest = null;

document.addEventListener('DOMContentLoaded', () => {
  renderApprovalsList();
  updateApiSandboxDescription();
});

// --- DEV HUB TAB NAVIGATION ---

function switchDevTab(tabName) {
  // Hide all dev panes
  const panes = document.querySelectorAll('.dev-pane');
  panes.forEach(pane => pane.classList.remove('active'));

  // Remove active from all dev tabs
  const tabs = document.querySelectorAll('.dev-tab');
  tabs.forEach(tab => tab.classList.remove('active'));

  // Map tab names to DOM ID suffixes
  let targetId = '';
  if (tabName === 'approver') targetId = 'Approver';
  else if (tabName === 'schema') targetId = 'Schema';
  else if (tabName === 'flow') targetId = 'Flow';
  else if (tabName === 'jobs') targetId = 'Jobs';
  else if (tabName === 'api') targetId = 'Api';
  else if (tabName === 'update-set') targetId = 'UpdateSet';
  else if (tabName === 'settings') targetId = 'Settings';
  else targetId = tabName;

  const targetPane = document.getElementById(`devPane${targetId}`);
  const targetTab = document.getElementById(`devTab${targetId}`);
  
  if (targetPane) targetPane.classList.add('active');
  if (targetTab) targetTab.classList.add('active');

  // Trigger special tab loads
  if (tabName === 'flow') {
    updateFlowDesignerVisualState();
  } else if (tabName === 'approver') {
    renderApprovalsList();
  } else if (tabName === 'update-set') {
    renderUpdateSetPreview();
  } else if (tabName === 'settings') {
    // Fill evaluator setting inputs
    document.getElementById('settingGitHubUrl').value = evaluatorConfig.gitHubUrl;
    document.getElementById('settingDemoUrl').value = evaluatorConfig.demoUrl;
  }
}

// --- TABLE SCHEMA EXPLORER ---

function toggleSchemaCard(cardId) {
  const card = document.getElementById(cardId);
  if (!card) return;
  card.classList.toggle('active');
}

// --- LIBRARIAN APPROVALS CONSOLE ---

function renderApprovalsList() {
  const list = document.getElementById('approvalsList');
  const emptyState = document.getElementById('approvalsEmpty');
  const countBadge = document.getElementById('pendingApprovalsCount');

  if (!list) return;
  list.innerHTML = '';
  
  // Filter requests in 'requested' state
  const pending = DB.requests.filter(req => req.status === 'requested');
  countBadge.textContent = pending.length;

  if (pending.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  } else {
    emptyState.classList.add('hidden');
  }

  pending.forEach(req => {
    const book = DB.books.find(b => b.id === req.book_id);
    const card = document.createElement('div');
    card.className = 'approval-card';
    card.innerHTML = `
      <div class="approval-head">
        <span class="approval-number" onclick="viewRequestDetails('${req.sys_id}')">SysApproval: ${req.number}</span>
        <span class="badge badge-requested">Requested Review</span>
      </div>
      
      <div class="approval-meta-row">
        <div class="meta-col">
          <strong>Student Requester</strong>
          <span>${req.requester}</span>
        </div>
        <div class="meta-col">
          <strong>Department</strong>
          <span style="font-size:10px;">${req.department}</span>
        </div>
        <div class="meta-col">
          <strong>Book Title</strong>
          <span>${book ? book.title : 'Unknown'}</span>
        </div>
        <div class="meta-col">
          <strong>Borrow SLA</strong>
          <span>${req.duration_days} days</span>
        </div>
      </div>

      <div class="approval-reason">
        <strong>Borrow Purpose / Objective:</strong><br>
        "${req.purpose}"
      </div>

      <input type="text" id="comment-${req.sys_id}" placeholder="Optional librarian comments (e.g. shelf info)..." class="approval-comment-input">

      <div class="approval-actions">
        <button class="btn btn-primary btn-sm" onclick="processApproval('${req.sys_id}', 'approved')"><i class="fa-solid fa-check"></i> Approve Check-out</button>
        <button class="btn btn-secondary btn-sm" onclick="processApproval('${req.sys_id}', 'rejected')" style="border-color: var(--status-booked); color: var(--status-booked);"><i class="fa-solid fa-xmark"></i> Reject Request</button>
      </div>
    `;
    list.appendChild(card);
  });
}

function processApproval(sysId, outcome) {
  const request = DB.requests.find(req => req.sys_id === sysId);
  if (!request) return;

  const book = DB.books.find(b => b.id === request.book_id);
  if (!book) return;

  // If approving, check if copies are available
  if (outcome === 'approved' && book.available_copies <= 0) {
    showToast(`Approval failed: '${book.title}' is currently out of stock.`, 'error');
    return;
  }

  const commentInput = document.getElementById(`comment-${sysId}`);
  const commentText = commentInput ? commentInput.value.trim() : '';

  // Update Request Status
  request.status = outcome;
  request.comments = commentText ? `Librarian Comments: ${commentText}` : `Processed by Librarian.`;

  // Decrement book inventory on successful approval
  if (outcome === 'approved') {
    book.available_copies = Math.max(0, book.available_copies - 1);
  }

  // Visual Update
  renderApprovalsList();
  renderMyRequests();
  refreshUIState();
  renderBooks();

  // Update Flow Designer visual steps if this is the active flow item
  if (activeFlowRequest && activeFlowRequest.sys_id === sysId) {
    activeFlowRequest.status = outcome;
    activeFlowRequest.comments = request.comments;
    updateFlowDesignerVisualState();
  }

  // Generate Email/SMS notification logs
  if (outcome === 'approved') {
    addNotification('Email Dispatch (Request Approved)', request.requester, 
      `Your borrow request for '${book.title}' has been APPROVED: ${request.number}\n\nShelf Location: ${book.location}\nDue Date: within ${request.duration_days} days\n\nComments: ${request.comments}`, 'email');
    showToast(`Approved borrowing request ${request.number}`, 'success');
  } else {
    addNotification('Email Dispatch (Request Rejected)', request.requester, 
      `Your borrow request for '${book.title}' has been REJECTED: ${request.number}\n\nLibrarian Feedback: ${request.comments}`, 'email');
    showToast(`Rejected borrowing request ${request.number}`, 'error');
  }
}

// --- FLOW DESIGNER SIMULATOR ---

function triggerFlowDesignerExecution(requestRecord) {
  activeFlowRequest = requestRecord;
  updateFlowDesignerVisualState();
  showToast(`Flow Designer executed library request flow for ${requestRecord.number}`, 'info');
}

function updateFlowDesignerVisualState() {
  const stepTrigger = document.getElementById('flowStepTrigger');
  const stepAction1 = document.getElementById('flowStepAction1');
  const stepAction2 = document.getElementById('flowStepAction2');
  const statusPill = document.getElementById('flowApprovalStatus');
  const branches = document.querySelectorAll('.flow-branch');

  if (!stepTrigger || !stepAction1 || !stepAction2 || !statusPill) return;

  // Reset steps
  stepTrigger.classList.remove('active-step');
  stepAction1.classList.remove('active-step');
  stepAction2.classList.remove('active-step');
  statusPill.className = 'flow-step-status state-pending';
  statusPill.textContent = 'Idle';
  
  branches.forEach(b => {
    b.style.borderColor = 'var(--border-color)';
    b.style.backgroundColor = 'rgba(0,0,0,0.005)';
  });

  if (!activeFlowRequest) {
    statusPill.textContent = 'No Active Flow';
    return;
  }

  // Active steps lighting based on booking status
  stepTrigger.classList.add('active-step');
  stepAction1.classList.add('active-step');

  if (activeFlowRequest.status === 'requested') {
    stepAction2.classList.add('active-step');
    statusPill.textContent = 'Awaiting Librarian Review';
    statusPill.className = 'flow-step-status state-active';
  } else if (activeFlowRequest.status === 'approved') {
    statusPill.textContent = 'Approved';
    statusPill.className = 'flow-step-status';
    statusPill.style.color = 'var(--status-available)';
    
    // Highlight approve branch
    const approveBranch = document.querySelector('.branch-approve');
    if (approveBranch) {
      approveBranch.style.borderColor = 'var(--status-available)';
      approveBranch.style.backgroundColor = 'var(--status-available-bg)';
    }
  } else if (activeFlowRequest.status === 'rejected') {
    statusPill.textContent = 'Rejected';
    statusPill.className = 'flow-step-status';
    statusPill.style.color = 'var(--status-booked)';
    
    // Highlight reject branch
    const rejectBranch = document.querySelector('.branch-reject');
    if (rejectBranch) {
      rejectBranch.style.borderColor = 'var(--status-booked)';
      rejectBranch.style.backgroundColor = 'var(--status-booked-bg)';
    }
  }
}

// --- SCHEDULED SCRIPTS SIMULATOR ---

function triggerScheduledJob(jobType) {
  if (jobType === 'overdue') {
    // Put approved bookings that have existed longer than 7 days to 'overdue' state
    let overdueCount = 0;
    
    DB.requests.forEach(req => {
      // Simulation rule: if the request was init-1, it is 4 days old, which is fine.
      // But if we force run this job, we simulate checking borrow dates. Let's make REQ0001001 overdue!
      if (req.status === 'approved' && req.number === 'REQ0001001') {
        req.is_overdue = true;
        req.comments = 'System identified borrowing limit exceeded. Late SLA fine applied: $2.50.';
        overdueCount++;
        
        // Notify student of fine
        addNotification('System Alert (Overdue Book SLA Fine)', req.requester, 
          `OVERDUE NOTICE: Borrow request (${req.number}) is past the standard return period.\n\nA late fine of $2.50 has been recorded. Please return the book to the desk immediately.`, 'sms');
      }
    });

    if (overdueCount > 0) {
      showToast(`Scheduled Job: Found ${overdueCount} overdue active loan and applied fines.`, 'warning');
      renderApprovalsList();
      renderMyRequests();
      refreshUIState();
      renderBooks();
    } else {
      showToast('Scheduled Job executed: No new overdue active loans found.', 'info');
    }
  } else if (jobType === 'expire') {
    // Cancel requested borrow items that are older than 48 hours
    let expiredCount = 0;
    
    DB.requests.forEach(req => {
      if (req.status === 'requested') {
        req.status = 'cancelled';
        req.comments = 'System automatically cancelled request due to librarian inactivity (48h limit).';
        expiredCount++;
        
        addNotification('Email Dispatch (Auto-cancelled)', req.requester, 
          `Request Cancelled: ${req.number}\n\nYour library borrow request has expired due to non-action from the librarian staff.`, 'email');
      }
    });

    if (expiredCount > 0) {
      showToast(`Scheduled Job: Cancelled ${expiredCount} inactive pending requests.`, 'info');
      renderApprovalsList();
      renderMyRequests();
      refreshUIState();
      renderBooks();
    } else {
      showToast('Scheduled Job executed: No pending requests met the expiration criteria.', 'info');
    }
  }
}

// --- REST API SANDBOX EXPLORER ---

function updateApiSandboxDescription() {
  const select = document.getElementById('apiEndpointSelect');
  const desc = document.getElementById('apiEndpointDescription');
  const paramsContainer = document.getElementById('apiParamsContainer');
  const payloadContainer = document.getElementById('apiPayloadContainer');

  if (!select) return;
  const endpoint = select.value;

  if (endpoint === 'GET_BOOKS') {
    desc.textContent = 'Fetches real-time status and availability counts for all books cataloged in table x_slrw_book.';
    paramsContainer.classList.add('hidden');
    payloadContainer.classList.add('hidden');
  } else if (endpoint === 'POST_REQUEST') {
    desc.textContent = 'Creates a new book borrow request record in table x_slrw_request. Checks availability and starts approval flow.';
    paramsContainer.classList.add('hidden');
    payloadContainer.classList.remove('hidden');
  } else if (endpoint === 'GET_MY_REQUESTS') {
    desc.textContent = 'Returns active loan status details for John Doe (Student) retrieved from database records.';
    paramsContainer.classList.add('hidden');
    payloadContainer.classList.add('hidden');
  }
}

function executeApiSandboxRequest() {
  const select = document.getElementById('apiEndpointSelect');
  const consoleOut = document.getElementById('apiConsoleOutput');
  const consoleStatus = document.getElementById('apiConsoleStatus');
  
  if (!select) return;
  const endpoint = select.value;
  consoleStatus.textContent = 'Sending...';
  consoleStatus.className = 'status-pill';

  setTimeout(() => {
    let statusCode = 200;
    let statusText = 'OK';
    let responseData = null;

    if (endpoint === 'GET_BOOKS') {
      responseData = {
        result: DB.books.map(b => ({
          sys_id: b.id,
          title: b.title,
          author: b.author,
          category: b.category,
          isbn: b.isbn,
          available_copies: b.available_copies,
          total_copies: b.total_copies,
          location: b.location
        }))
      };
    } else if (endpoint === 'POST_REQUEST') {
      const payloadText = document.getElementById('apiRequestPayloadText').value;
      
      try {
        const body = JSON.parse(payloadText);
        
        // Basic check
        if (!body.book_id || !body.duration_days || !body.purpose) {
          statusCode = 400;
          statusText = 'Bad Request';
          responseData = { error: { message: 'Missing parameters in payload.', detail: 'book_id, duration_days, and purpose are required.' } };
        } else {
          const book = DB.books.find(b => b.id === body.book_id);
          
          if (!book) {
            statusCode = 404;
            statusText = 'Not Found';
            responseData = { error: { message: `Book with ID '${body.book_id}' was not found.`, detail: 'x_slrw_book check failed.' } };
          } else if (book.available_copies <= 0) {
            statusCode = 409;
            statusText = 'Conflict';
            responseData = { error: { message: 'Book requested is out of stock.', detail: 'Zero copies available for borrowing.' } };
          } else {
            // Check double request
            const activeRequest = DB.requests.some(r => r.book_id === book.id && r.requester === 'John Doe (Student)' && (r.status === 'requested' || r.status === 'approved'));
            
            if (activeRequest) {
              statusCode = 400;
              statusText = 'Bad Request';
              responseData = { error: { message: 'Duplicate loan request identified.', detail: 'Student already holds an active request for this book.' } };
            } else {
              statusCode = 201;
              statusText = 'Created';
              
              const requestNum = generateRequestNumber();
              const sysId = 'req-api-' + Math.random().toString(36).substr(2, 9);
              const dateNow = new Date().toISOString().replace('T', ' ').substr(0, 19);

              const apiRequest = {
                sys_id: sysId,
                number: requestNum,
                book_id: body.book_id,
                borrow_date: today,
                duration_days: body.duration_days,
                requester: 'John Doe (Student)',
                department: 'Computer Science & Engineering',
                purpose: body.purpose,
                approver: body.approver || 'librarian.alice@university.edu',
                status: 'requested',
                comments: 'Created via Scripted REST API Endpoint.',
                created_on: dateNow,
                is_overdue: false
              };

              DB.requests.push(apiRequest);
              
              // Run Flow simulator
              triggerFlowDesignerExecution(apiRequest);
              
              // Refresh views
              renderMyRequests();
              renderApprovalsList();
              refreshUIState();
              renderBooks();

              responseData = {
                result: {
                  sys_id: sysId,
                  number: requestNum,
                  status: 'requested',
                  created_on: dateNow,
                  api_comment: 'Library request queued, workflow approval pending.'
                }
              };
            }
          }
        }
      } catch (err) {
        statusCode = 400;
        statusText = 'Bad Request';
        responseData = { error: { message: 'Malformed JSON payload syntax.', detail: err.message } };
      }
    } else if (endpoint === 'GET_MY_REQUESTS') {
      responseData = {
        result: DB.requests.map(req => ({
          sys_id: req.sys_id,
          number: req.number,
          book_title: (DB.books.find(b => b.id === req.book_id))?.title || 'Unknown',
          borrow_date: req.borrow_date,
          duration: req.duration_days,
          status: req.status,
          is_overdue: req.is_overdue
        }))
      };
    }

    // Render output
    consoleStatus.textContent = `${statusCode} ${statusText}`;
    if (statusCode >= 200 && statusCode < 300) {
      consoleStatus.className = 'status-pill success';
    } else {
      consoleStatus.className = 'status-pill error';
    }

    const responseHeaders = `HTTP/1.1 ${statusCode} ${statusText}\nDate: ${new Date().toUTCString()}\nContent-Type: application/json; charset=utf-8\nServer: ServiceNow/WashingtonDC\nX-Transaction-ID: tx-${Math.random().toString(36).substr(2, 9)}\n\n`;
    
    consoleOut.textContent = responseHeaders + JSON.stringify(responseData, null, 2);
  }, 600);
}
