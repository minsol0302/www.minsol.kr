export const MOCK_USER_STORAGE_KEY = "onlook-mock-user";

export type MockUser = {
  name: string;
  email: string;
  loggedInAt?: string;
};

export const DEFAULT_MOCK_USER: MockUser = {
  name: "박민솔",
  email: "minsol@example.com",
};
