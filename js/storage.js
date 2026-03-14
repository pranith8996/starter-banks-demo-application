// Initialize localStorage with demo data
const StorageManager = {
    init() {
        // Always reinitialize to pick up latest beneficiary changes
        this.initializeData();
    },

    initializeData() {
        const users = [
            {
                id: 'user1', username: 'demo', password: 'demo123', name: 'Demo User',
                accounts: [
                    { id: 'acc1', type: 'Savings Account', number: '1234567890', balance: 600000.00 },
                    { id: 'acc2', type: 'Current Account', number: '0987654321', balance: 200000.00 }
                ]
            },
            {
                id: 'user2', username: 'john', password: 'john123', name: 'John Doe',
                accounts: [
                    { id: 'acc3', type: 'Savings Account', number: '1122334455', balance: 600000.00 },
                    { id: 'acc4', type: 'Current Account', number: '5544332211', balance: 200000.00 }
                ]
            }
        ];

        // Beneficiaries: 1.Ram 2.Krishna 3.John 4.Brock 5.Jensen 6.Funny 7.Sunny Hoston
        const beneficiaries = {
            user1: [
                { id: 'ben1', name: 'Ram',         account: '9876543210', bank: 'ABC Bank' },
                { id: 'ben2', name: 'Krishna',      account: '5432167890', bank: 'XYZ Bank' },
                { id: 'ben3', name: 'John',         account: '4567891230', bank: 'LMN Bank' },
                { id: 'ben4', name: 'Brock',        account: '3216549870', bank: 'MNO Bank' },
                { id: 'ben5', name: 'Jensen',       account: '6549873210', bank: 'ABC Bank' },
                { id: 'ben6', name: 'Funny',        account: '7891234560', bank: 'PQR Bank' },
                { id: 'ben7', name: 'Sunny Hoston', account: '9873216540', bank: 'XYZ Bank' }
            ],
            user2: [
                { id: 'ben8',  name: 'Ram',         account: '1231231234', bank: 'PQR Bank' },
                { id: 'ben9',  name: 'Krishna',      account: '4564564567', bank: 'LMN Bank' },
                { id: 'ben10', name: 'John',         account: '3213213210', bank: 'XYZ Bank' },
                { id: 'ben11', name: 'Brock',        account: '6546546540', bank: 'MNO Bank' },
                { id: 'ben12', name: 'Jensen',       account: '9879879870', bank: 'PQR Bank' },
                { id: 'ben13', name: 'Funny',        account: '7897897890', bank: 'ABC Bank' },
                { id: 'ben14', name: 'Sunny Hoston', account: '1472583690', bank: 'LMN Bank' }
            ]
        };

        const transactions = {
            user1: [
                { id: 'txn1', accountId: 'acc1', type: 'credit', amount: 5000,  description: 'Salary Credit',             date: '2026-02-01', balance: 600000 },
                { id: 'txn2', accountId: 'acc1', type: 'debit',  amount: 500,   description: 'Transfer to Ram',           date: '2026-02-03', balance: 599500 },
                { id: 'txn3', accountId: 'acc2', type: 'credit', amount: 2000,  description: 'Received from Krishna',     date: '2026-02-04', balance: 200000 },
                { id: 'txn4', accountId: 'acc1', type: 'debit',  amount: 1200,  description: 'Transfer to Brock',         date: '2026-02-05', balance: 598300 },
                { id: 'txn5', accountId: 'acc1', type: 'debit',  amount: 800,   description: 'Transfer to John',          date: '2026-02-06', balance: 597500 },
                { id: 'txn6', accountId: 'acc2', type: 'credit', amount: 1500,  description: 'Received from Funny',       date: '2026-02-06', balance: 201500 },
                { id: 'txn7', accountId: 'acc1', type: 'debit',  amount: 600,   description: 'Transfer to Sunny Hoston',  date: '2026-02-07', balance: 21900 }
            ],
            user2: [
                { id: 'txn8',  accountId: 'acc3', type: 'credit', amount: 10000, description: 'Received from Jensen',       date: '2026-02-05', balance: 600000 },
                { id: 'txn9',  accountId: 'acc3', type: 'debit',  amount: 2500,  description: 'Transfer to Ram',            date: '2026-02-06', balance: 597500 },
                { id: 'txn10', accountId: 'acc4', type: 'credit', amount: 5000,  description: 'Received from Sunny Hoston', date: '2026-02-07', balance: 200000 }
            ]
        };

        localStorage.setItem('starterbank_users',         JSON.stringify(users));
        localStorage.setItem('starterbank_beneficiaries', JSON.stringify(beneficiaries));
        localStorage.setItem('starterbank_transactions',  JSON.stringify(transactions));
        localStorage.setItem('starterbank_initialized',   'true');
    },

    getUsers() {
        return JSON.parse(localStorage.getItem('starterbank_users') || '[]');
    },

    getUser(userId) {
        return this.getUsers().find(u => u.id === userId);
    },

    updateUser(userId, userData) {
        const users = this.getUsers();
        const index = users.findIndex(u => u.id === userId);
        if (index !== -1) {
            users[index] = { ...users[index], ...userData };
            localStorage.setItem('starterbank_users', JSON.stringify(users));
        }
    },

    getBeneficiaries(userId) {
        const beneficiaries = JSON.parse(localStorage.getItem('starterbank_beneficiaries') || '{}');
        return beneficiaries[userId] || [];
    },

    addBeneficiary(userId, beneficiary) {
        const beneficiaries = JSON.parse(localStorage.getItem('starterbank_beneficiaries') || '{}');
        if (!beneficiaries[userId]) beneficiaries[userId] = [];
        beneficiaries[userId].push(beneficiary);
        localStorage.setItem('starterbank_beneficiaries', JSON.stringify(beneficiaries));
    },

    deleteBeneficiary(userId, beneficiaryId) {
        const beneficiaries = JSON.parse(localStorage.getItem('starterbank_beneficiaries') || '{}');
        if (beneficiaries[userId]) {
            beneficiaries[userId] = beneficiaries[userId].filter(b => b.id !== beneficiaryId);
            localStorage.setItem('starterbank_beneficiaries', JSON.stringify(beneficiaries));
        }
    },

    getTransactions(userId) {
        const transactions = JSON.parse(localStorage.getItem('starterbank_transactions') || '{}');
        return transactions[userId] || [];
    },

    addTransaction(userId, transaction) {
        const transactions = JSON.parse(localStorage.getItem('starterbank_transactions') || '{}');
        if (!transactions[userId]) transactions[userId] = [];
        transactions[userId].unshift(transaction);
        localStorage.setItem('starterbank_transactions', JSON.stringify(transactions));
    }
};

StorageManager.init();
