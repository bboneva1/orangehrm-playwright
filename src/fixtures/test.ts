import { test as base, type Page } from '@playwright/test';
import { AddUserPage } from '@pages/admin/add-user.page';
import { UserManagementPage } from '@pages/admin/user-management.page';
import { AddEmployeePage } from '@pages/pim/add-employee.page';
import { EmployeeListPage } from '@pages/pim/employee-list.page';
import { EmployeeDetailsPage } from '@pages/pim/employee-details.page';
import { JobTitlesPage } from '@pages/admin/job-titles.page';
import { AddJobTitlePage } from '@pages/admin/add-job-title.page';
import { ApplyLeavePage } from '@pages/leave/apply-leave.page';
import { MyLeavePage } from '@pages/leave/my-leave.page';
import { AxeBuilder } from '@axe-core/playwright';
import { DashboardPage } from '@pages/dashboard.page';
import { buildEmployee, buildUser, NewEmployee, NewUser } from '@utils/factories';
import { LeaveApi } from '@api/leave.api';
import { LoginPage } from '@pages/login.page';
import { EmployeesApi } from '@api/employees.api';
import { UsersApi } from '@api/users.api';
import { JobTitlesApi } from '@api/job-titles.api';
import { buildLeaveTypeName } from '@utils/factories';

type LeaveEmployee = NewUser & {
  leaveType: string;
  period: { startDate: string; endDate: string };
};

type Fixtures = {
  authPage: Page;
  employeeListPage: EmployeeListPage;
  addEmployeePage: AddEmployeePage;
  userManagementPage: UserManagementPage;
  addUserPage: AddUserPage;
  employeeDetailsPage: EmployeeDetailsPage;
  jobTitlesPage: JobTitlesPage;
  addJobTitlePage: AddJobTitlePage;
  applyLeavePage: ApplyLeavePage;
  myLeavePage: MyLeavePage;
  axe: AxeBuilder;
  dashboardPage: DashboardPage;
  testEmployee: NewEmployee & { empNumber: number };
  employeesToDelete: number[];
  usersToDelete: string[];
  jobTitlesToDelete: string[];
  leaveEmployee: LeaveEmployee;
  employeePage: Page;
};

//only WCAG A/AA rules (2.0 and 2.1) run, and the known ones are switched off.
//OrangeHRM fails these 5 rules on every page today, so "zero violations" would be red forever.
//it lets through on purpose: every best-practice rule, any of the 5 known problems,  new unlabelled fields, anything axe can't see.
//The list made on 2026-10-13. Remove a rule once OrangeHRM fixes it.
const KNOWN_A11Y_VIOLATIONS = ['button-name', 'color-contrast', 'html-has-lang', 'label', 'list'];

export const test = base.extend<Fixtures>({
  authPage: async ({ page }, use) => {
    await page.goto('/web/index.php/dashboard/index');
    await use(page);
  },

  employeeListPage: async ({ authPage }, use) => {
    await use(new EmployeeListPage(authPage));
  },

  addEmployeePage: async ({ authPage }, use) => {
    await use(new AddEmployeePage(authPage));
  },

  userManagementPage: async ({ authPage }, use) => {
    await use(new UserManagementPage(authPage));
  },

  addUserPage: async ({ authPage }, use) => {
    await use(new AddUserPage(authPage));
  },

  employeeDetailsPage: async ({ authPage }, use) => {
    await use(new EmployeeDetailsPage(authPage));
  },

  jobTitlesPage: async ({ authPage }, use) => {
    await use(new JobTitlesPage(authPage));
  },

  addJobTitlePage: async ({ authPage }, use) => {
    await use(new AddJobTitlePage(authPage));
  },

  applyLeavePage: async ({ employeePage }, use) => {
    await use(new ApplyLeavePage(employeePage));
  },

  myLeavePage: async ({ employeePage }, use) => {
    await use(new MyLeavePage(employeePage));
  },

  axe: async ({ authPage }, use) => {
    await use(
      new AxeBuilder({ page: authPage })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .disableRules(KNOWN_A11Y_VIOLATIONS)
    );
  },

  dashboardPage: async ({ authPage }, use) => {
    await use(new DashboardPage(authPage));
  },

  testEmployee: async ({ request }, use) => {
    const employeesApi = new EmployeesApi(request);
    const employee = buildEmployee();
    const empNumber = await employeesApi.create(employee);
    await use({ ...employee, empNumber });
    await employeesApi.delete(empNumber);
  },

  employeesToDelete: async ({ request }, use) => {
    const empNumbers: number[] = [];
    await use(empNumbers);
    const employeesApi = new EmployeesApi(request);
    for (const empNumber of empNumbers) {
      await employeesApi.delete(empNumber);
    }
  },

  usersToDelete: async ({ request }, use) => {
    const usernames: string[] = [];
    await use(usernames);
    const usersApi = new UsersApi(request);
    for (const username of usernames) {
      const id = await usersApi.findId(username);
      await usersApi.delete(id);
    }
  },

  jobTitlesToDelete: async ({ request }, use) => {
    const jobTitles: string[] = [];
    await use(jobTitles);
    const jobTitlesApi = new JobTitlesApi(request);
    for (const jobtitle of jobTitles) {
      const id = await jobTitlesApi.findId(jobtitle);
      if (id !== undefined) {
        await jobTitlesApi.delete(id);
      }
    }
  },

  leaveEmployee: async ({ request }, use) => {
    const leaveApi = new LeaveApi(request);
    const leavePeriod = await leaveApi.currentLeavePeriod();
    const leaveName = buildLeaveTypeName();
    const leaveTypeId = await leaveApi.createLeaveType(leaveName);
    const employeesApi = new EmployeesApi(request);
    const newEmployee = buildEmployee();
    const empNumber = await employeesApi.create(newEmployee);
    const usersApi = new UsersApi(request);
    const newUser = buildUser();
    await usersApi.create(newUser, empNumber);
    await leaveApi.addEntitlement(empNumber, leaveTypeId, leavePeriod);

    await use({ ...newUser, leaveType: leaveName, period: leavePeriod });

    await employeesApi.delete(empNumber);
    await leaveApi.deleteLeaveType(leaveTypeId);
  },

  employeePage: async ({ browser, leaveEmployee }, use) => {
    const context = await browser.newContext({
      storageState: { cookies: [], origins: [] },
    });
    const page = await context.newPage();
    const loginPage = new LoginPage(page);
    await loginPage.goTo();
    await loginPage.login(leaveEmployee.username, leaveEmployee.password);
    await page.waitForURL(/\/dashboard\//);
    await use(page);
    await context.close();
  },
});

export { expect } from '@playwright/test';
