// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";

const { authState, authMocks, authListeners, rpcMock, contextSignOutMock } =
  vi.hoisted(() => {
    const authState: {
      session: Record<string, unknown> | null;
      user: Record<string, unknown> | null;
      loading: boolean;
    } = {
      session: null,
      user: null,
      loading: false,
    };

    const authListeners: Array<(event: string, session: unknown) => void> = [];

    const authMocks = {
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      resetPasswordForEmail: vi.fn(),
      updateUser: vi.fn(),
      signOut: vi.fn(),
      onAuthStateChange: vi.fn(
        (callback: (event: string, session: unknown) => void) => {
          authListeners.push(callback);
          return { data: { subscription: { unsubscribe: vi.fn() } } };
        },
      ),
    };

    return {
      authState,
      authMocks,
      authListeners,
      rpcMock: vi.fn(),
      contextSignOutMock: vi.fn(),
    };
  });

vi.mock("../src/lib/supabase", () => ({
  isSupabaseConfigured: true,
  supabase: { auth: authMocks, rpc: rpcMock },
}));

vi.mock("../src/context/AuthContext", () => ({
  useAuth: () => ({
    session: authState.session,
    user: authState.user,
    loading: authState.loading,
    signOut: contextSignOutMock,
  }),
}));

function renderApp() {
  return render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
}

function openRecoveryScreen() {
  window.history.replaceState(null, "", "/#type=recovery");
}

beforeEach(() => {
  authState.session = null;
  authState.user = null;
  authState.loading = false;
  authListeners.length = 0;

  authMocks.signInWithPassword.mockReset();
  authMocks.signUp.mockReset();
  authMocks.resetPasswordForEmail.mockReset();
  authMocks.updateUser.mockReset();
  authMocks.signOut.mockReset();
  authMocks.onAuthStateChange.mockClear();
  rpcMock.mockReset();
  contextSignOutMock.mockReset();

  window.history.replaceState(null, "", "/");
});

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

describe("auth flows", () => {
  it("shows the submitted email in the password reset confirmation", async () => {
    authMocks.resetPasswordForEmail.mockResolvedValue({ data: {}, error: null });

    renderApp();

    fireEvent.click(screen.getByRole("button", { name: "Forgot password?" }));
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "  reset@example.com " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "If an account exists for reset@example.com, a password reset link is on its way.",
    );
    expect(authMocks.resetPasswordForEmail).toHaveBeenCalledWith(
      "reset@example.com",
      { redirectTo: window.location.origin },
    );
  });

  it("shows the recovery session email near the update-password form", () => {
    authState.session = { user: { email: "recovery@example.com" } };
    authState.user = { email: "recovery@example.com" };
    openRecoveryScreen();

    renderApp();

    expect(
      screen.getByRole("heading", { name: "Choose a new password" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Updating password for:/)).toHaveTextContent(
      "Updating password for: recovery@example.com",
    );
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByLabelText("Confirm password")).toBeInTheDocument();
  });

  it("falls back gracefully to a neutral account label when email is unavailable", () => {
    openRecoveryScreen();

    renderApp();

    expect(screen.getByText(/Updating password for:/)).toHaveTextContent(
      "Updating password for: your account",
    );
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByLabelText("Confirm password")).toBeInTheDocument();
  });

  it("falls back to the submitted reset email before the session hydrates", async () => {
    authMocks.resetPasswordForEmail.mockResolvedValue({ data: {}, error: null });

    renderApp();

    fireEvent.click(screen.getByRole("button", { name: "Forgot password?" }));
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "submitted@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));
    await screen.findByRole("status");

    act(() => {
      authListeners.forEach((listener) => listener("PASSWORD_RECOVERY", null));
    });

    expect(screen.getByText(/Updating password for:/)).toHaveTextContent(
      "Updating password for: submitted@example.com",
    );
  });

  it("signs out after password update and shows the sign-in screen with success", async () => {
    authState.session = { user: { email: "recovery@example.com" } };
    authState.user = { email: "recovery@example.com" };
    openRecoveryScreen();

    authMocks.updateUser.mockResolvedValue({
      data: { user: { email: "recovery@example.com" } },
      error: null,
    });
    authMocks.signOut.mockImplementation(async () => {
      authState.session = null;
      authState.user = null;
      return { error: null };
    });

    renderApp();

    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "NewPass-456!" },
    });
    fireEvent.change(screen.getByLabelText("Confirm password"), {
      target: { value: "NewPass-456!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));

    await waitFor(() => expect(authMocks.signOut).toHaveBeenCalledTimes(1));

    expect(authMocks.updateUser).toHaveBeenCalledWith({
      password: "NewPass-456!",
    });
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Password updated. Sign in with your new password.",
    );
    expect(
      screen.getByRole("heading", { name: "Welcome back" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Home" }),
    ).not.toBeInTheDocument();
    expect(window.location.hash).toBe("");
  });

  it("sanitizes throttle errors instead of falling through to a generic error", async () => {
    authMocks.resetPasswordForEmail.mockResolvedValue({
      data: null,
      error: new Error(
        "For security purposes, you can only request this after 28 seconds.",
      ),
    });

    renderApp();

    fireEvent.click(screen.getByRole("button", { name: "Forgot password?" }));
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "throttle@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Too many attempts. Try again in a moment.");
    expect(alert).not.toHaveTextContent("Something went wrong");
  });

  it("shows a simple account-created confirmation after signup", async () => {
    authMocks.signUp.mockResolvedValue({
      data: {
        session: { access_token: "token" },
        user: { email: "new@example.com" },
      },
      error: null,
    });

    renderApp();

    fireEvent.click(screen.getByRole("button", { name: "Create an account" }));
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "new@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "NewPass-456!" },
    });
    fireEvent.change(screen.getByLabelText("Confirm password"), {
      target: { value: "NewPass-456!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    const status = await screen.findByRole("status");
    expect(status).toHaveTextContent("Account created. You’re signed in.");
    expect(status).not.toHaveTextContent(
      /check your email|verification link|inbox/i,
    );
    expect(authMocks.signUp).toHaveBeenCalledWith({
      email: "new@example.com",
      password: "NewPass-456!",
      options: { emailRedirectTo: window.location.origin },
    });
  });

  it("keeps general signup error handling", async () => {
    authMocks.signUp.mockResolvedValue({
      data: { session: null, user: null },
      error: new Error("User already registered"),
    });

    renderApp();

    fireEvent.click(screen.getByRole("button", { name: "Create an account" }));
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "existing@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "NewPass-456!" },
    });
    fireEvent.change(screen.getByLabelText("Confirm password"), {
      target: { value: "NewPass-456!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "An account with this email already exists. Try signing in instead.",
    );
  });
});
