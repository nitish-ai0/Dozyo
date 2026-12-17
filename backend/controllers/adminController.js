const Booking = require('../models/Booking');
const User = require('../models/User');
async function overview(req, res) {
  const [users, professionals, stats] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'professional' }),
    Booking.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          value: {
            $sum: {
              $ifNull: [
                '$pricing.totalPaise',
                { $round: [{ $multiply: ['$totalAmount', 100] }, 0] },
              ],
            },
          },
          paid: {
            $sum: { $cond: [{ $eq: ['$paymentStatus', 'completed'] }, 1, 0] },
          },
        },
      },
    ]),
  ]);
  const byStatus = Object.fromEntries(stats.map((row) => [row._id, row.count]));
  const bookings = stats.reduce((sum, row) => sum + row.count, 0);
  const completed = stats.find((row) => row._id === 'completed');
  res.json({
    users,
    professionals,
    bookings,
    byStatus,
    completedValuePaise: completed?.value ?? 0,
    completedWithPaymentFlag: completed?.paid ?? 0,
  });
}
module.exports = { overview };
