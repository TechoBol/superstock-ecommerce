import { RouterProvider } from "react-router-dom";
import { ThemeProvider } from "styled-components";
import { themes } from "@/styles/theme";
import { GlobalStyle } from "@/styles/GlobalStyle";
import { Toast } from "@/components/ui/Toast";
import { router } from "@/router/routes";
import { useThemeStore } from "@/stores/themeStore";

export function App() {
  const mode = useThemeStore((s) => s.mode);
  return (
    <ThemeProvider theme={themes[mode] ?? themes.light}>
      <GlobalStyle />
      <RouterProvider router={router} />
      <Toast />
    </ThemeProvider>
  );
}
