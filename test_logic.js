// Test script to verify determinePhase logic
function determinePhase(mockDate) {
    const now = mockDate;
    const day = now.getDate();
    const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

    if (day > lastDayOfMonth - 3) {
        return 'VOTING';
    } else if (day <= 3) {
        return 'RESULT';
    } else {
        return 'WAITING';
    }
}

const tests = [
    { date: new Date(2026, 2, 2), expected: 'RESULT' }, // March 2nd (First 3 days)
    { date: new Date(2026, 2, 5), expected: 'WAITING' }, // March 5th
    { date: new Date(2026, 2, 29), expected: 'VOTING' }, // March 29th (Last 3 days)
    { date: new Date(2026, 3, 1), expected: 'RESULT' }, // April 1st
];

tests.forEach(t => {
    const result = determinePhase(t.date);
    console.log(`Date: ${t.date.toDateString()} | Expected: ${t.expected} | Result: ${result} | ${t.expected === result ? 'PASS' : 'FAIL'}`);
});
