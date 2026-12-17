const { check } = require('./http');
const { duration } = require('./catalog');
const hours = ['09:00', '11:00', '14:00'];
const offset = 330 * 60000;
function appointment(date, slot) {
  check(
    typeof date === 'string' &&
      /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:00(?:\.000)?(?:Z|\+05:30))?$/.test(
        date,
      ) &&
      hours.includes(slot),
    'Invalid IST appointment',
  );
  const day = date.slice(0, 10);
  const start = new Date(
    date.length === 10 ? date + 'T' + slot + ':00+05:30' : date,
  );
  check(
    Number.isFinite(+start) &&
      new Date(day + 'T00:00Z').toISOString().slice(0, 10) === day &&
      new Date(+start + offset).toISOString().slice(11, 16) === slot,
    'Invalid appointment date or slot',
  );
  check(+start > Date.now(), 'Appointment must be in the future', 422);
  return start;
}
function reservation(start, service, quantity) {
  const minutes =
    (service.durationMinutes ?? duration(service.duration || '1 hr')) *
    quantity;
  check(
    Number.isInteger(minutes) && minutes > 0 && minutes <= 10080,
    'Unsupported service duration',
    422,
  );
  const endAt = new Date(+start + minutes * 60000);
  // All starts use the same IST schedule. Overlapping intervals share the later start.
  const occupied = [];
  for (let day = +start; day < +endAt + 86400000; day += 86400000) {
    const key = new Date(day + offset).toISOString().slice(0, 10);
    for (const slot of hours) {
      const time = new Date(key + 'T' + slot + ':00+05:30');
      if (time >= start && time < endAt) occupied.push(time);
    }
  }
  return { occupied, endAt };
}
module.exports = { appointment, reservation };
