import { useState } from "react";
import { BrowserRouter } from "react-router-dom";

import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";
import SplashScreen from "./components/SplashScreen";
import AppRoutes from "./routes/AppRoutes";

const theme = createTheme({
  palette: {
    mode: "dark",

    primary: {
      main: "#C8F58D",
      contrastText: "#142018",
    },

    secondary: {
      main: "#91B58A",
    },

    background: {
      default: "#0C100E",
      paper: "#19251E",
    },

    text: {
      primary: "#F3EFE4",
      secondary: "#98AA9C",
    },

    divider: "#35483B",

    success: {
      main: "#A7D97C",
    },

    error: {
      main: "#F18C8C",
    },

    warning: {
      main: "#E8C77B",
    },
  },

  typography: {
    fontFamily: "Inter, Arial, sans-serif",
  },

  shape: {
    borderRadius: 12,
  },

  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 600,
          boxShadow: "none",
        },
      },
    },

    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
  },
});

export default function App() {
  const [showSplash, setShowSplash] = useState(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // Embedded chatbot, public demo and preview windows open straight away.
    const isStandalonePage = /^\/(widget|videobot|preview|live)(\/|$)/.test(
      window.location.pathname,
    );

    return (
      !reducedMotion &&
      !isStandalonePage &&
      sessionStorage.getItem("metamateSplashSeen") !== "true"
    );
  });

  const handleSplashComplete = () => {
    sessionStorage.setItem("metamateSplashSeen", "true");
    setShowSplash(false);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <BrowserRouter>
        {showSplash ? (
          <SplashScreen onComplete={handleSplashComplete} />
        ) : (
          <AppRoutes />
        )}
      </BrowserRouter>
    </ThemeProvider>
  );
}
