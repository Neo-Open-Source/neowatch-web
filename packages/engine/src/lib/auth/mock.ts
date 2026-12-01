import type { Session, User } from "../api/account-types";
import { profileMock } from "../../data/profile";

export const mockUser: User = {
  id: "mock-emilumiq",
  email: "emilumiq@example.local",
  username: profileMock.username,
  displayName: profileMock.displayName,
  bio: profileMock.bio,
  avatar: "/default_avatar.jpg",
  banner: "/default_banner.png",
  role: "user",
  createdAt: "2024-01-01T00:00:00.000Z",
};

export const mockSession: Session = {
  accessToken: "mock-access-token",
  refreshToken: "mock-refresh-token",
  expiresIn: 30 * 24 * 3600,
  user: mockUser,
};
