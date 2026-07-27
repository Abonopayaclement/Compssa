// Mock Dues Database Store
const mockDuesHistory = [
  {
    transactionId: 'TXN-99881',
    studentId: 'COMP-2026-001',
    amount: 150.00,
    semester: 'Semester 1',
    academicYear: '2025/2026',
    status: 'Verified',
    paymentDate: '2026-02-14'
  },
  {
    transactionId: 'TXN-99882',
    studentId: 'COMP-2026-001',
    amount: 150.00,
    semester: 'Semester 2',
    academicYear: '2025/2026',
    status: 'Verified',
    paymentDate: '2026-06-01'
  }
];

export const getMyDues = async (req, res, next) => {
  try {
    // In Phase 2, this will run: "SELECT * FROM dues WHERE student_id = ?"
    const studentId = req.user.id;
    const records = mockDuesHistory.filter(record => record.studentId === studentId);

    return res.status(200).json({
      status: 'success',
      data: records
    });
  } catch (error) {
    next(error);
  }
};

export const recordPayment = async (req, res, next) => {
  const { studentId, amount, semester, academicYear } = req.body;

  try {
    if (!studentId || !amount || !semester || !academicYear) {
      return res.status(400).json({ status: 'error', message: 'All transaction details are required' });
    }

    const newTransaction = {
      transactionId: `TXN-${Math.floor(10000 + Math.random() * 90000)}`,
      studentId,
      amount: parseFloat(amount),
      semester,
      academicYear,
      status: 'Verified',
      paymentDate: new Date().toISOString().split('T')[0]
    };

    mockDuesHistory.push(newTransaction);

    return res.status(201).json({
      status: 'success',
      message: 'Dues payment recorded and verified',
      data: newTransaction
    });
  } catch (error) {
    next(error);
  }
};
