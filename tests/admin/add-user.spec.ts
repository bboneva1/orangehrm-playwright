import { expect, test } from '@fixtures/test';
import { credentials } from '@utils/env';
import { buildUser } from '@utils/factories';

test('Add a user in User Management', async ({
  authPage,
  userManagementPage,
  addUserPage,
  usersToDelete,
}) => {
  const employee = `${credentials.firstName} ${credentials.lastName}`;
  const { username, password } = buildUser();

  await userManagementPage.goTo();
  await userManagementPage.openAddUserForm();

  await addUserPage.addUser('Admin', 'Enabled', employee, username, password);
  await expect(authPage).toHaveURL(/\/admin\/viewSystemUsers/);
  usersToDelete.push(username);

  await userManagementPage.searchByUser(username);
  await expect
    .poll(() => userManagementPage.userNames())
    .toContainEqual(expect.stringContaining(username));
});
