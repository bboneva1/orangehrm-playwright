import { expect, test } from '@fixtures/test';
import { firstMondayAndTuesday } from '@utils/dates';

// Desktop only: on a phone the My Leave date filters are folded away (see README).
test('Apply for leave and cancel it', async ({ applyLeavePage, myLeavePage, leaveEmployee }) => {
  const dates = firstMondayAndTuesday(leaveEmployee.period.startDate);
  const comment = `Playwright ${Date.now()}`;

  await applyLeavePage.goTo();
  await applyLeavePage.addLeave(leaveEmployee.leaveType, dates.start, dates.end, comment);

  await myLeavePage.goTo();

  await myLeavePage.filterByDates(dates.start, dates.end);
  await expect.poll(() => myLeavePage.leaveStatus(comment)).toContain('Pending Approval');

  await myLeavePage.cancelLeave(comment);
  await expect.poll(() => myLeavePage.leaveStatus(comment)).toContain('Cancelled');
});
