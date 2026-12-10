
import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import {
  Box,
  Button,
  TextField,
  Stack,
  Alert,
  InputAdornment,
  IconButton,
  CircularProgress,
} from "@mui/material";

import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

import {
  useLoginMutation,
  normalizeEmail,
} from "../store/api/authApi";

import {
  setCredentials,
} from "../store/slices/authSlice";

import {
  useAppDispatch,
} from "../store/hooks";

import {
  getApiErrorMessage,
} from "../utils/apiError";

import "./Login.css";

const fieldStyles = {
  "& .MuiOutlinedInput-root": {
    color: "#F3EFE4",
    bgcolor: "#101813",
    borderRadius: "12px",

    "& fieldset": {
      borderColor: "#35483B",
    },

    "&:hover fieldset": {
      borderColor: "#829B85",
    },

    "&.Mui-focused fieldset": {
      borderColor: "#C8F58D",
    },

    "&.Mui-focused": {
      boxShadow: "0 0 0 4px rgba(200,245,141,0.06)",
    },
  },

  "& input::placeholder": {
    color: "#829187",
    opacity: 1,
  },

  "& input:-webkit-autofill": {
    WebkitBoxShadow: "0 0 0 100px #101813 inset",
    WebkitTextFillColor: "#F3EFE4",
    caretColor: "#F3EFE4",
  },
};

export default function Login() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [login, { isLoading }] =
    useLoginMutation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] =
    useState(false);

  const [error, setError] = useState("");

  const handleLogin = (
  event: FormEvent<HTMLFormElement>
) => {
  event.preventDefault();
  setError("");

  const username = email.trim().toLowerCase();

  const formattedEmail =
    username && !username.includes("@")
      ? `${username}@metayb.ai`
      : username;

  if (!formattedEmail) {
    setError("Please enter your username.");
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(formattedEmail)) {
    setError("Please enter a valid username or email.");
    return;
  }

  if (!password) {
    setError("Please enter your password.");
    return;
  }

  if (!import.meta.env.DEV) {
    setError("Mock login is available only in development mode.");
    return;
  }

  const role =
    formattedEmail === "admin@metayb.ai"
      ? "ADMIN"
      : formattedEmail === "agent@metayb.ai"
        ? "AGENT"
        : null;

  if (!role || password !== "demo123") {
    setError("Invalid demo username or password.");
    return;
  }

  dispatch(
    setCredentials({
      user: {
        email: formattedEmail,
        role,
      },
      accessToken: "local-preview-only",
    })
  );

  sessionStorage.removeItem("demoSession");

  navigate("/dashboard", {
    replace: true,
  });
};

  return (
    <Box className="ml-page">
      <div className="ml-background-grid" />
      <div className="ml-glow ml-glow-left" />
      <div className="ml-glow ml-glow-right" />

      {/* Product and company branding */}
      <header className="ml-header">
        <div className="ml-product">
          <div className="ml-logo">M</div>

          <div>
            <div className="ml-product-name">
              Meta<span>Mate</span>
            </div>

            <div className="ml-product-caption">
              INTELLIGENT DEMO PLATFORM
            </div>
          </div>
        </div>

        <div className="ml-company">
          <small>AN INNOVATION BY</small>

          <strong>
            Metayb<span>.</span>
          </strong>
        </div>
      </header>

      <main className="ml-main">
        <section className="ml-experience">
          <div
            className="ml-stage"
            aria-hidden="true"
          >
            <div className="ml-orbit ml-orbit-one" />
            <div className="ml-orbit ml-orbit-two" />
            <div className="ml-orbit ml-orbit-three" />

            <div className="ml-orbit-moving">
              <span />
            </div>

            <div className="ml-agent-halo" />

            <div className="ml-agent">
              <div className="ml-agent-reflection" />

              <div className="ml-agent-face">
                <span />
                <span />
              </div>

              <div className="ml-agent-wave">
                {Array.from({ length: 9 }).map(
                  (_, index) => (
                    <i
                      key={index}
                      style={{
                        animationDelay:
                          `${index * 0.13}s`,
                      }}
                    />
                  )
                )}
              </div>
            </div>

            <div className="ml-feature ml-feature-one">
              <div className="ml-feature-icon">
                ◉
              </div>

              <div>
                <strong>Product vision</strong>
                <small>Live walkthroughs</small>
              </div>
            </div>

            <div className="ml-feature ml-feature-two">
              <div className="ml-feature-icon">
                ≋
              </div>

              <div>
                <strong>Voice intelligence</strong>
                <small>Natural conversations</small>
              </div>
            </div>

            <div className="ml-feature ml-feature-three">
              <div className="ml-feature-icon">
                ◎
              </div>

              <div>
                <strong>Human collaboration</strong>
                <small>Expert handover</small>
              </div>
            </div>

            <div className="ml-feature ml-feature-four">
              <div className="ml-feature-icon">
                ▥
              </div>

              <div>
                <strong>Demo intelligence</strong>
                <small>Actionable insights</small>
              </div>
            </div>
          </div>

          <div className="ml-brand-content">
            <div className="ml-eyebrow">
              <span />
              REIMAGINING PRODUCT DEMONSTRATIONS
            </div>

            <h1>
              Your demo's
              <br />
              <span>best teammate.</span>
            </h1>

            <p>
              An intelligent AI agent that
              demonstrates, converses and
              collaborates with your team.
            </p>

            <div className="ml-capabilities">
              <span>Live demos</span>
              <span>Human handover</span>
              <span>24/7 availability</span>
            </div>
          </div>
        </section>

        {/* Login */}
        <section className="ml-login-section">
          <div className="ml-card">
            <div className="ml-card-highlight" />

            <div className="ml-workspace">
              <span />
              METAYB WORKSPACE
            </div>

            <h2>Welcome back.</h2>

            <p className="ml-subtitle">
              Your next great demo starts here.
            </p>

            <Box
              component="form"
              onSubmit={handleLogin}
            >
              <Stack spacing={2.5}>
                {error && (
                  <Alert
                    severity="error"
                    onClose={() => setError("")}
                    sx={{
                      bgcolor: "#351B1B",
                      color: "#FFB4B4",
                      border: "1px solid #653434",
                      borderRadius: "12px",
                    }}
                  >
                    {error}
                  </Alert>
                )}

                {/* Username */}
                <div>
                  <label
                    htmlFor="metamate-email"
                    className="ml-field-label"
                  >
                    Username or work email
                  </label>

                  <TextField
                    id="metamate-email"
                    fullWidth
                    required
                    type="text"
                    autoComplete="username"
                    placeholder="Enter your username"
                    value={email}
                    disabled={isLoading}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setError("");
                    }}
                    slotProps={{
                      htmlInput: {
                        autoCapitalize: "none",
                        spellCheck: false,
                      },
                    }}
                    sx={fieldStyles}
                  />

                  <Box
                    sx={{
                      mt: 1,
                      color: "#98AA9C",
                      fontSize: 11,
                      lineHeight: 1.6,
                    }}
                  >
                    No need to enter{" "}
                    <Box
                      component="span"
                      sx={{
                        color: "#C8F58D",
                        fontWeight: 600,
                      }}
                    >
                      @metayb.ai
                    </Box>
                    . We'll add it automatically.
                  </Box>
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="metamate-password"
                    className="ml-field-label"
                  >
                    Password
                  </label>

                  <TextField
                    id="metamate-password"
                    fullWidth
                    required
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    disabled={isLoading}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setError("");
                    }}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              type="button"
                              disabled={isLoading}
                              aria-label={
                                showPassword
                                  ? "Hide password"
                                  : "Show password"
                              }
                              onClick={() =>
                                setShowPassword(
                                  (prev) => !prev
                                )
                              }
                              sx={{
                                color: "#94A798",
                              }}
                            >
                              {showPassword ? (
                                <VisibilityOff />
                              ) : (
                                <Visibility />
                              )}
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                    sx={fieldStyles}
                  />
                </div>

                {/* Submit */}
                <Button
                  fullWidth
                  type="submit"
                  variant="contained"
                  disabled={
                    isLoading ||
                    !email.trim() ||
                    !password
                  }
                  sx={{
                    py: 1.9,
                    px: 2.5,
                    bgcolor: "#C8F58D",
                    color: "#142018",
                    borderRadius: "12px",
                    textTransform: "none",
                    fontWeight: 700,
                    fontSize: 15,
                    boxShadow: "none",

                    justifyContent: isLoading
                      ? "center"
                      : "space-between",

                    "&:hover": {
                      bgcolor: "#D9FFAC",
                      boxShadow:
                        "0 8px 30px rgba(200,245,141,0.16)",
                    },

                    "&.Mui-disabled": {
                      bgcolor: "#34483B",
                      color: "#98AA9C",
                    },
                  }}
                >
                  {isLoading ? (
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                      }}
                    >
                      <CircularProgress
                        size={19}
                        thickness={5}
                        sx={{
                          color: "#C8F58D",
                        }}
                      />

                      Signing in...
                    </Box>
                  ) : (
                    <>
                      Enter workspace
                      <span>→</span>
                    </>
                  )}
                </Button>
              </Stack>
            </Box>

            <div className="ml-divider" />

            <div className="ml-card-footer">
              <div className="ml-footer-icon">
                ✦
              </div>

              <div>
                <strong>
                  AI intelligence. Human connection.
                </strong>

                <small>
                  Built with innovation at Metayb.
                </small>
              </div>
            </div>
          </div>

          <div className="ml-event">
            <span>METATHON 1.0</span>
            <span>DECEMBER 2026</span>
          </div>
        </section>
      </main>

      <footer className="ml-footer">
        <span>© 2026 METAYB</span>
        <span>INNOVATION THROUGH INTELLIGENCE</span>
        <span>METAMATE · V1.0</span>
      </footer>
    </Box>
  );
}
