export function buildEmployee(): NewEmployee {
  const time = String(Date.now()).slice(-7);
  const random = Math.floor(Math.random() * 1000);
  const unique = `${time}${random}`;

  return {
    firstName: `Test${unique}`,
    lastName: `PW${unique}`,
    employeeId: unique,
  };
}

export type NewEmployee = {
  firstName: string;
  lastName: string;
  employeeId: string;
};

export function buildUser(): NewUser {
  const time = String(Date.now()).slice(-7);
  const random = Math.floor(Math.random() * 1000);
  const unique = `${time}${random}`;

  return {
    username: `User${unique}`,
    password: `Pass#${unique}`,
  };
}

export type NewUser = {
  username: string;
  password: string;
};

export function buildLeaveTypeName(): string {
  const time = String(Date.now()).slice(-7);
  const random = Math.floor(Math.random() * 1000);
  const unique = `${time}${random}`;

  return `Leave${unique}`;
}
