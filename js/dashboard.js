let currentUser = null;

document.addEventListener('DOMContentLoaded', function() {
    const userSession = sessionStorage.getItem('currentUser');
    if (!userSession) { window.location.href = 'index.html'; return; }
    currentUser = JSON.parse(userSession);
    initializeDashboard();
});

// ─── INIT ────────────────────────────────────────────────────
function initializeDashboard() {
    document.getElementById('welcomeUser').textContent = currentUser.name;
    const pn = document.getElementById('profileName');
    if (pn) pn.value = currentUser.name;
    const c1 = document.getElementById('cardHolder1');
    const c2 = document.getElementById('cardHolder2');
    if (c1) c1.textContent = currentUser.name.toUpperCase();
    if (c2) c2.textContent = currentUser.name.toUpperCase();

    document.getElementById('logoutBtn').addEventListener('click', function() {
        sessionStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    });

    // Sidebar navigation
    document.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', function() {
            const section = this.getAttribute('data-section');
            switchToSection(section);
        });
    });

    // Load all sections
    loadDashboard();
    loadAccounts();
    loadTransferForm();
    loadTransactions();
    loadBeneficiaries();
    loadStatementAccountsDropdown();
    loadContactHistory();
    loadSettingsData();

    // Transfer form submit
    document.getElementById('transferForm').addEventListener('submit', handleTransfer);

    // Beneficiary form
    document.getElementById('addBeneficiaryBtn').addEventListener('click', showBeneficiaryForm);
    document.getElementById('cancelBeneficiary').addEventListener('click', hideBeneficiaryForm);
    document.getElementById('beneficiaryForm').addEventListener('submit', handleAddBeneficiary);

    // Transaction filters
    document.getElementById('filterBtn').addEventListener('click', loadTransactions);
    initializeTransactionFilters();

    // Loan form
    const loanForm = document.getElementById('loanForm');
    if (loanForm) loanForm.addEventListener('submit', handleLoanSubmit);

    // Statement buttons
    const stmtBtn = document.getElementById('statementSubmitBtn');
    if (stmtBtn) stmtBtn.addEventListener('click', loadStatementTransactions);
    const dlBtn = document.getElementById('downloadStatementBtn');
    if (dlBtn) dlBtn.addEventListener('click', downloadStatementAsText);

    // Contact form submit
    const contactForm = document.getElementById('contactForm');
    if (contactForm) contactForm.addEventListener('submit', handleContactSubmit);

    // Settings buttons
    const upBtn = document.getElementById('updateProfileBtn');
    if (upBtn) upBtn.addEventListener('click', handleUpdateProfile);
    const pwBtn = document.getElementById('changePasswordBtn');
    if (pwBtn) pwBtn.addEventListener('click', handleChangePassword);
}

// ─── SECTION SWITCHING ────────────────────────────────────────
function switchSection(sectionId) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(sectionId);
    if (target) target.classList.add('active');
    document.querySelectorAll('.menu-item').forEach(mi => {
        mi.classList.toggle('active', mi.getAttribute('data-section') === sectionId);
    });
    // Side effects per section
    if (sectionId === 'statements') { loadStatementAccountsDropdown(); loadStatementTransactions(); }
    if (sectionId === 'contact')    { loadContactHistory(); }
    if (sectionId === 'settings')   { loadSettingsData(); }
}

window.switchToSection = switchSection;

// ─── DASHBOARD ───────────────────────────────────────────────
function loadDashboard() {
    let total = 0;
    currentUser.accounts.forEach(a => { total += a.balance; });
    const el = document.getElementById('totalBalance');
    if (el) el.textContent = 'Rs.' + total.toLocaleString('en-IN', {minimumFractionDigits:2});

    const rt = document.getElementById('recentTransactions');
    if (!rt) return;
    const txns = StorageManager.getTransactions(currentUser.id).slice(0, 5);
    if (!txns.length) { rt.innerHTML = '<p style="text-align:center;padding:20px;color:#999;">No recent transactions</p>'; return; }
    rt.innerHTML = '';
    txns.forEach(t => {
        const d = document.createElement('div');
        d.className = 'transaction-item';
        d.innerHTML = `
            <div class="transaction-details">
                <div class="transaction-type">${t.description}</div>
                <div class="transaction-date">${t.date}</div>
            </div>
            <div class="transaction-amount ${t.type}">
                ${t.type==='credit'?'+':'-'}Rs.${t.amount.toLocaleString('en-IN')}
            </div>`;
        rt.appendChild(d);
    });
}

// ─── ACCOUNTS ────────────────────────────────────────────────
let balanceVisible = true;

function loadAccounts() {
    const list = document.getElementById('accountsList');
    if (!list) return;
    list.innerHTML = '';
    currentUser.accounts.forEach(a => {
        const card = document.createElement('div');
        card.className = 'account-card';
        card.innerHTML = `
            <div class="account-type">${a.type}</div>
            <div class="account-number">**** **** ${a.number.slice(-4)}</div>
            <div class="balance-toggle">
                <div class="account-balance" id="balance-${a.id}">Rs.${a.balance.toLocaleString('en-IN', {minimumFractionDigits:2})}</div>
                <button class="toggle-balance-btn" onclick="toggleBalance('${a.id}')">
                    <svg id="eye-icon-${a.id}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                </button>
            </div>`;
        list.appendChild(card);
    });
}

window.toggleBalance = function(accountId) {
    const el   = document.getElementById('balance-' + accountId);
    const icon = document.getElementById('eye-icon-' + accountId);
    if (balanceVisible) {
        el.setAttribute('data-balance', el.textContent);
        el.textContent = '••••••';
        icon.innerHTML = '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line>';
    } else {
        el.textContent = el.getAttribute('data-balance');
        icon.innerHTML = '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>';
    }
    balanceVisible = !balanceVisible;
};

// ─── TRANSFER ────────────────────────────────────────────────
function loadTransferForm() {
    const fromAccount   = document.getElementById('fromAccount');
    const toBeneficiary = document.getElementById('toBeneficiary');
    if (!fromAccount) return;

    fromAccount.innerHTML = '';
    currentUser.accounts.forEach(a => {
        const opt = document.createElement('option');
        opt.value = a.id;
        // Only show account type name — no balance
        opt.textContent = a.type;
        fromAccount.appendChild(opt);
    });

    const bens = StorageManager.getBeneficiaries(currentUser.id);
    toBeneficiary.innerHTML = '<option value="">Select beneficiary</option>';
    bens.forEach(b => {
        const opt = document.createElement('option');
        opt.value = b.id;
        opt.textContent = `${b.name} - ${b.bank}`;
        toBeneficiary.appendChild(opt);
    });
}

function handleTransfer(e) {
    e.preventDefault();
    const fromId = document.getElementById('fromAccount').value;
    const toId   = document.getElementById('toBeneficiary').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const remarks= document.getElementById('remarks').value || 'Transfer';
    const msg    = document.getElementById('transferMessage');

    if (!toId) { msg.className='message error'; msg.textContent='Please select a beneficiary!'; return; }

    const account = currentUser.accounts.find(a => a.id === fromId);
    if (account.balance < amount) {
        msg.className='message error'; msg.textContent='Insufficient balance!';
        setTimeout(() => { msg.textContent=''; msg.className='message'; }, 3000);
        return;
    }

    const bens = StorageManager.getBeneficiaries(currentUser.id);
    const ben  = bens.find(b => b.id === toId);
    account.balance -= amount;
    StorageManager.updateUser(currentUser.id, currentUser);

    StorageManager.addTransaction(currentUser.id, {
        id: 'txn'+Date.now(), accountId: fromId, type: 'debit', amount,
        description: `Transfer to ${ben.name} - ${remarks}`,
        date: new Date().toISOString().split('T')[0], balance: account.balance
    });

    msg.className='message success';
    msg.textContent=`Successfully transferred Rs.${amount.toLocaleString('en-IN')} to ${ben.name}!`;
    e.target.reset();
    loadAccounts(); loadTransactions(); loadDashboard(); loadTransferForm();
    setTimeout(() => { msg.textContent=''; msg.className='message'; }, 3000);
}

// ─── TRANSACTIONS ─────────────────────────────────────────────
function loadTransactions() {
    const list         = document.getElementById('transactionsList');
    const accountFilter= document.getElementById('accountFilter').value;
    const typeFilter   = document.getElementById('transactionType').value;
    const dateRange    = document.getElementById('dateRange').value;
    let txns = StorageManager.getTransactions(currentUser.id);

    const filterSel = document.getElementById('accountFilter');
    if (filterSel && filterSel.options.length === 1) {
        currentUser.accounts.forEach(a => {
            const opt = document.createElement('option');
            opt.value = a.id;
            opt.textContent = `${a.type} - ****${a.number.slice(-4)}`;
            filterSel.appendChild(opt);
        });
    }

    if (accountFilter !== 'all') txns = txns.filter(t => t.accountId === accountFilter);
    if (typeFilter    !== 'all') txns = txns.filter(t => t.type      === typeFilter);

    const today = new Date().toISOString().split('T')[0];
    if (dateRange === 'today') {
        txns = txns.filter(t => t.date === today);
    } else if (dateRange === 'week') {
        const w = new Date(Date.now()-7*864e5).toISOString().split('T')[0];
        txns = txns.filter(t => t.date >= w);
    } else if (dateRange === 'month') {
        const m = new Date(Date.now()-30*864e5).toISOString().split('T')[0];
        txns = txns.filter(t => t.date >= m);
    } else if (dateRange === 'custom') {
        const df = document.getElementById('dateFrom').value;
        const dt = document.getElementById('dateTo').value;
        if (df) txns = txns.filter(t => t.date >= df);
        if (dt) txns = txns.filter(t => t.date <= dt);
    }

    list.innerHTML = '';
    if (!txns.length) { list.innerHTML='<p style="text-align:center;padding:20px;color:#999;">No transactions found</p>'; return; }
    txns.forEach(t => {
        const d = document.createElement('div');
        d.className = 'transaction-item';
        d.innerHTML = `
            <div class="transaction-details">
                <div class="transaction-type">${t.description}</div>
                <div class="transaction-date">${t.date}</div>
            </div>
            <div class="transaction-amount ${t.type}">
                ${t.type==='credit'?'+':'-'}Rs.${t.amount.toLocaleString('en-IN')}
            </div>`;
        list.appendChild(d);
    });
}

function initializeTransactionFilters() {
    const dr  = document.getElementById('dateRange');
    const cdi = document.getElementById('customDateInputs');
    const rst = document.getElementById('resetFilterBtn');
    if (dr)  dr.addEventListener('change', () => { cdi.style.display = dr.value==='custom'?'flex':'none'; });
    if (rst) rst.addEventListener('click', () => {
        document.getElementById('accountFilter').value   = 'all';
        document.getElementById('transactionType').value = 'all';
        dr.value = 'all';
        cdi.style.display = 'none';
        document.getElementById('dateFrom').value = '';
        document.getElementById('dateTo').value   = '';
        loadTransactions();
    });
}

// ─── BENEFICIARIES ────────────────────────────────────────────
function loadBeneficiaries() {
    const list = document.getElementById('beneficiariesList');
    const bens = StorageManager.getBeneficiaries(currentUser.id);
    list.innerHTML = '';
    if (!bens.length) { list.innerHTML='<p style="text-align:center;padding:20px;color:#999;">No beneficiaries added yet</p>'; return; }
    bens.forEach(b => {
        const card = document.createElement('div');
        card.className = 'beneficiary-card';
        card.innerHTML = `
            <button class="delete-beneficiary" onclick="deleteBeneficiary('${b.id}')" aria-label="Delete ${b.name}">×</button>
            <div class="beneficiary-name">${b.name}</div>
            <div class="beneficiary-details">
                <div>Account: ${b.account}</div>
                <div>Bank: ${b.bank}</div>
            </div>`;
        list.appendChild(card);
    });
}

function showBeneficiaryForm()  { document.getElementById('addBeneficiaryForm').style.display='block'; }
function hideBeneficiaryForm()  { document.getElementById('addBeneficiaryForm').style.display='none'; document.getElementById('beneficiaryForm').reset(); }

function handleAddBeneficiary(e) {
    e.preventDefault();
    StorageManager.addBeneficiary(currentUser.id, {
        id: 'ben'+Date.now(),
        name:    document.getElementById('beneficiaryName').value,
        account: document.getElementById('beneficiaryAccount').value,
        bank:    document.getElementById('beneficiaryBank').value
    });
    loadBeneficiaries(); loadTransferForm(); hideBeneficiaryForm();
}

window.deleteBeneficiary = function(id) {
    if (confirm('Delete this beneficiary?')) {
        StorageManager.deleteBeneficiary(currentUser.id, id);
        loadBeneficiaries(); loadTransferForm();
    }
};

// ─── LOANS ───────────────────────────────────────────────────
let loanApplications = [];

window.openLoanForm = function(loanType, maxAmount, tenures) {
    document.getElementById('loanFormTitle').textContent = `Apply for ${loanType}`;
    document.getElementById('loanType').value  = loanType;
    document.getElementById('loanAmount').max  = maxAmount;
    document.getElementById('fullName').value  = currentUser.name;
    const sel = document.getElementById('loanTenure');
    sel.innerHTML = '<option value="">Select tenure</option>';
    tenures.split(',').forEach(t => {
        const o = document.createElement('option');
        o.value = t; o.textContent = `${t} Year${t>1?'s':''}`;
        sel.appendChild(o);
    });
    document.getElementById('loanApplicationForm').style.display = 'block';
    document.getElementById('loanOptionsCards').style.display    = 'none';
    document.getElementById('loanApplicationForm').scrollIntoView({behavior:'smooth'});
};

window.closeLoanForm = function() {
    document.getElementById('loanApplicationForm').style.display = 'none';
    document.getElementById('loanOptionsCards').style.display    = 'grid';
    document.getElementById('loanForm').reset();
    document.getElementById('loanMessage').textContent = '';
};

function handleLoanSubmit(e) {
    e.preventDefault();
    const app = {
        id: 'loan'+Date.now(),
        type:            document.getElementById('loanType').value,
        amount:          parseFloat(document.getElementById('loanAmount').value),
        tenure:          document.getElementById('loanTenure').value,
        employmentType:  document.getElementById('employmentType').value,
        monthlyIncome:   parseFloat(document.getElementById('monthlyIncome').value),
        fullName:        document.getElementById('fullName').value,
        email:           document.getElementById('email').value,
        phone:           document.getElementById('phone').value,
        panNumber:       document.getElementById('panNumber').value,
        address:         document.getElementById('address').value,
        purpose:         document.getElementById('purpose').value,
        status:          'pending',
        applicationDate: new Date().toISOString().split('T')[0]
    };
    loanApplications = JSON.parse(localStorage.getItem('starterbank_loans_'+currentUser.id)||'[]');
    loanApplications.push(app);
    localStorage.setItem('starterbank_loans_'+currentUser.id, JSON.stringify(loanApplications));
    const msg = document.getElementById('loanMessage');
    msg.className='message success';
    msg.textContent='🎉 Loan application submitted! We will contact you within 24–48 hours.';
    setTimeout(() => { closeLoanForm(); loadMyLoans(); }, 3000);
}

function loadMyLoans() {
    const el = document.getElementById('myLoansList');
    const loans = JSON.parse(localStorage.getItem('starterbank_loans_'+currentUser.id)||'[]');
    if (!loans.length) { el.innerHTML='<p style="text-align:center;padding:20px;color:#999;">No loan applications yet</p>'; return; }
    el.innerHTML = '';
    [...loans].reverse().forEach(l => {
        const d = document.createElement('div');
        d.className='loan-application-item';
        d.innerHTML=`
            <div class="loan-app-details">
                <h4>${l.type}</h4>
                <div class="loan-app-info">
                    <span>Amount: Rs.${l.amount.toLocaleString('en-IN')}</span>
                    <span>Tenure: ${l.tenure} years</span>
                    <span>Applied: ${l.applicationDate}</span>
                </div>
            </div>
            <span class="loan-status ${l.status}">${l.status.toUpperCase()}</span>`;
        el.appendChild(d);
    });
}

// ─── STATEMENTS ──────────────────────────────────────────────
function getMonthName(mm) {
    return ['','January','February','March','April','May','June',
            'July','August','September','October','November','December'][parseInt(mm)] || mm;
}

function loadStatementAccountsDropdown() {
    const sel = document.getElementById('statementAccount');
    if (!sel) return;
    // Reset and repopulate
    sel.innerHTML = '<option value="all">All Accounts</option>';
    currentUser.accounts.forEach(a => {
        const opt = document.createElement('option');
        opt.value = a.id;
        opt.textContent = `${a.type} - ****${a.number.slice(-4)}`;
        sel.appendChild(opt);
    });
}

function loadStatementTransactions() {
    const accountId = document.getElementById('statementAccount').value;
    const month     = document.getElementById('statementMonth').value;
    const year      = document.getElementById('statementYear').value;
    const resultsDiv= document.getElementById('statementResults');

    let txns = StorageManager.getTransactions(currentUser.id);
    if (accountId !== 'all') txns = txns.filter(t => t.accountId === accountId);
    txns = txns.filter(t => t.date && t.date.startsWith(`${year}-${month}`));

    const accMap = {};
    currentUser.accounts.forEach(a => { accMap[a.id] = a.type; });

    if (!txns.length) {
        resultsDiv.innerHTML = `
            <div style="text-align:center;padding:30px;color:#999;">
                <div style="font-size:40px;margin-bottom:10px;">📄</div>
                <p>No transactions found for ${getMonthName(month)} ${year}</p>
            </div>`;
        return;
    }

    let totalCredit=0, totalDebit=0;
    txns.forEach(t => { t.type==='credit' ? totalCredit+=t.amount : totalDebit+=t.amount; });

    const rows = txns.map(t => `
        <tr>
            <td style="padding:12px 14px;border-bottom:1px solid #e5e7eb;color:#374151;">${t.date}</td>
            <td style="padding:12px 14px;border-bottom:1px solid #e5e7eb;color:#374151;">${accMap[t.accountId]||''}</td>
            <td style="padding:12px 14px;border-bottom:1px solid #e5e7eb;color:#374151;">${t.description}</td>
            <td style="padding:12px 14px;border-bottom:1px solid #e5e7eb;font-weight:600;color:${t.type==='credit'?'#10b981':'#ef4444'};">
                ${t.type==='credit'?'+':'-'}Rs.${t.amount.toLocaleString('en-IN')}
            </td>
            <td style="padding:12px 14px;border-bottom:1px solid #e5e7eb;">
                <span style="background:${t.type==='credit'?'#d1fae5':'#fee2e2'};color:${t.type==='credit'?'#065f46':'#991b1b'};padding:3px 10px;border-radius:12px;font-size:12px;font-weight:600;">${t.type.toUpperCase()}</span>
            </td>
        </tr>`).join('');

    resultsDiv.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:10px;">
            <h4 style="color:#111827;font-size:16px;">Statement: ${getMonthName(month)} ${year}</h4>
            <div style="display:flex;gap:12px;font-size:13px;flex-wrap:wrap;">
                <span style="background:#d1fae5;color:#065f46;padding:4px 12px;border-radius:12px;font-weight:600;">
                    Total Credit: +Rs.${totalCredit.toLocaleString('en-IN')}
                </span>
                <span style="background:#fee2e2;color:#991b1b;padding:4px 12px;border-radius:12px;font-weight:600;">
                    Total Debit: -Rs.${totalDebit.toLocaleString('en-IN')}
                </span>
            </div>
        </div>
        <div style="overflow-x:auto;">
            <table style="width:100%;border-collapse:collapse;font-size:14px;">
                <thead>
                    <tr style="background:#f9fafb;">
                        <th style="padding:12px 14px;text-align:left;color:#6b7280;font-weight:600;border-bottom:2px solid #e5e7eb;">Date</th>
                        <th style="padding:12px 14px;text-align:left;color:#6b7280;font-weight:600;border-bottom:2px solid #e5e7eb;">Account</th>
                        <th style="padding:12px 14px;text-align:left;color:#6b7280;font-weight:600;border-bottom:2px solid #e5e7eb;">Description</th>
                        <th style="padding:12px 14px;text-align:left;color:#6b7280;font-weight:600;border-bottom:2px solid #e5e7eb;">Amount</th>
                        <th style="padding:12px 14px;text-align:left;color:#6b7280;font-weight:600;border-bottom:2px solid #e5e7eb;">Type</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        </div>`;
}

function downloadStatementAsText() {
    const accountId = document.getElementById('statementAccount').value;
    const month     = document.getElementById('statementMonth').value;
    const year      = document.getElementById('statementYear').value;

    let txns = StorageManager.getTransactions(currentUser.id);
    if (accountId !== 'all') txns = txns.filter(t => t.accountId === accountId);
    txns = txns.filter(t => t.date && t.date.startsWith(`${year}-${month}`));

    const accMap = {};
    currentUser.accounts.forEach(a => { accMap[a.id] = `${a.type} ****${a.number.slice(-4)}`; });

    const monthName = getMonthName(month);
    let text  = `STARTER BANK\n`;
    text += `Account Statement - ${monthName} ${year}\n`;
    text += `Account Holder : ${currentUser.name}\n`;
    text += `Generated      : ${new Date().toLocaleString('en-IN')}\n`;
    text += '='.repeat(72) + '\n\n';
    text += 'Date'.padEnd(14) + 'Account'.padEnd(26) + 'Description'.padEnd(30) + 'Amount'.padEnd(18) + 'Type\n';
    text += '-'.repeat(72) + '\n';

    let totalCredit=0, totalDebit=0;
    if (!txns.length) {
        text += `No transactions found for ${monthName} ${year}\n`;
    } else {
        txns.forEach(t => {
            const amt = (t.type==='credit'?'+':'-') + 'Rs.' + t.amount.toLocaleString('en-IN');
            text += t.date.padEnd(14)
                  + (accMap[t.accountId]||'').substring(0,24).padEnd(26)
                  + t.description.substring(0,28).padEnd(30)
                  + amt.padEnd(18)
                  + t.type.toUpperCase() + '\n';
            t.type==='credit' ? totalCredit+=t.amount : totalDebit+=t.amount;
        });
        text += '-'.repeat(72) + '\n';
        text += `Total Credits : Rs.${totalCredit.toLocaleString('en-IN')}\n`;
        text += `Total Debits  : Rs.${totalDebit.toLocaleString('en-IN')}\n`;
        text += `Net           : Rs.${(totalCredit-totalDebit).toLocaleString('en-IN')}\n`;
    }
    text += '\n' + '='.repeat(72) + '\n';
    text += 'This is a computer generated statement.\n';

    const blob = new Blob([text], {type:'text/plain'});
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `StarterBank_Statement_${monthName}_${year}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// ─── CONTACT FORM ─────────────────────────────────────────────
function handleContactSubmit(e) {
    e.preventDefault();
    const name     = document.getElementById('contactName').value.trim();
    const phone    = document.getElementById('contactPhone').value.trim();
    const reason   = document.getElementById('contactReason').value;
    const location = document.getElementById('contactLocation').value.trim();
    const msg      = document.getElementById('contactMessage');

    if (!name || !phone || !reason || !location) {
        msg.className='message error'; msg.textContent='Please fill in all fields.'; return;
    }
    if (!/^\d{10}$/.test(phone)) {
        msg.className='message error'; msg.textContent='Phone number must be 10 digits.'; return;
    }

    const ref   = 'CTC-' + Math.random().toString(36).substr(2,6).toUpperCase();
    const entry = { ref, name, phone, reason, location,
                    userId: currentUser.id,
                    date:   new Date().toISOString().split('T')[0],
                    time:   new Date().toLocaleTimeString() };

    const key      = 'starterbank_contacts_' + currentUser.id;
    const existing = JSON.parse(localStorage.getItem(key)||'[]');
    existing.unshift(entry);
    localStorage.setItem(key, JSON.stringify(existing));

    // Hide form, show success
    document.getElementById('contactForm').style.display    = 'none';
    document.getElementById('contactSuccess').style.display = 'block';
    document.getElementById('contactRef').textContent       = ref;
    loadContactHistory();
}

window.resetContactForm = function() {
    document.getElementById('contactForm').reset();
    document.getElementById('contactForm').style.display    = 'block';
    document.getElementById('contactSuccess').style.display = 'none';
    document.getElementById('contactMessage').textContent   = '';
    document.getElementById('contactMessage').className     = 'message';
};

function loadContactHistory() {
    const list = document.getElementById('contactHistoryList');
    if (!list || !currentUser) return;
    const entries = JSON.parse(localStorage.getItem('starterbank_contacts_'+currentUser.id)||'[]');
    if (!entries.length) {
        list.innerHTML = '<p style="text-align:center;padding:16px;color:#999;">No previous requests</p>';
        return;
    }
    list.innerHTML = entries.map(e => `
        <div style="padding:14px 0;border-bottom:1px solid #e5e7eb;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <strong style="color:#111827;">${e.reason}</strong>
                <span style="font-size:12px;background:#ede9fe;color:#667eea;padding:2px 10px;border-radius:12px;font-weight:600;">${e.ref}</span>
            </div>
            <div style="font-size:13px;color:#6b7280;">
                👤 ${e.name} &nbsp;·&nbsp; 📞 ${e.phone} &nbsp;·&nbsp; 📍 ${e.location} &nbsp;·&nbsp; 📅 ${e.date}
            </div>
        </div>`).join('');
}

// ─── SETTINGS ─────────────────────────────────────────────────
function loadSettingsData() {
    if (!currentUser) return;
    const saved = JSON.parse(localStorage.getItem('starterbank_profile_'+currentUser.id)||'{}');
    document.getElementById('profileName').value  = saved.name  || currentUser.name || '';
    document.getElementById('profileEmail').value = saved.email || '';
    document.getElementById('profilePhone').value = saved.phone || '';
}

function handleUpdateProfile() {
    const name  = document.getElementById('profileName').value.trim();
    const email = document.getElementById('profileEmail').value.trim();
    const phone = document.getElementById('profilePhone').value.trim();
    const msg   = document.getElementById('profileMessage');
    if (!name) { msg.className='message error'; msg.textContent='Name is required.'; return; }
    localStorage.setItem('starterbank_profile_'+currentUser.id, JSON.stringify({name,email,phone}));
    currentUser.name = name;
    document.getElementById('welcomeUser').textContent = name;
    const c1=document.getElementById('cardHolder1'), c2=document.getElementById('cardHolder2');
    if (c1) c1.textContent=name.toUpperCase();
    if (c2) c2.textContent=name.toUpperCase();
    msg.className='message success'; msg.textContent='✅ Profile updated successfully!';
    setTimeout(()=>{ msg.textContent=''; msg.className='message'; },3000);
}

function handleChangePassword() {
    const cur  = document.getElementById('currentPassword').value;
    const nw   = document.getElementById('newPassword').value;
    const conf = document.getElementById('confirmPassword').value;
    const msg  = document.getElementById('passwordMessage');
    if (!cur||!nw||!conf) { msg.className='message error'; msg.textContent='All fields are required.'; return; }
    if (cur !== currentUser.password) { msg.className='message error'; msg.textContent='Current password is incorrect.'; return; }
    if (nw.length < 6) { msg.className='message error'; msg.textContent='New password must be at least 6 characters.'; return; }
    if (nw !== conf)   { msg.className='message error'; msg.textContent='Passwords do not match.'; return; }
    currentUser.password = nw;
    StorageManager.updateUser(currentUser.id, {password:nw});
    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
    msg.className='message success'; msg.textContent='✅ Password changed successfully!';
    document.getElementById('currentPassword').value='';
    document.getElementById('newPassword').value='';
    document.getElementById('confirmPassword').value='';
    setTimeout(()=>{ msg.textContent=''; msg.className='message'; },3000);
}

// ─── NOTIFICATIONS ────────────────────────────────────────────
window.toggleNotifications = function() {
    document.getElementById('notificationsModal').classList.toggle('active');
};
window.closeNotifications = function() {
    document.getElementById('notificationsModal').classList.remove('active');
};
window.markAllAsRead = function() {
    document.querySelectorAll('.notification-item.unread').forEach(i => i.classList.remove('unread'));
    const badge = document.getElementById('notificationCount');
    badge.textContent = '0';
    setTimeout(() => { badge.style.display='none'; }, 300);
};
document.addEventListener('click', function(e) {
    const modal = document.getElementById('notificationsModal');
    if (modal && modal.classList.contains('active')) {
        if (!e.target.closest('.notifications-content') && !e.target.closest('.notification-icon')) {
            closeNotifications();
        }
    }
});

// ─── STATEMENTS — legacy helper (used by old loadStatementAccounts call) ───
function loadStatementAccounts() { loadStatementAccountsDropdown(); }
