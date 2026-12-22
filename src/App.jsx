import { RouterProvider } from "react-router-dom";
import { ThemeProvider } from "styled-components";
import { theme } from "@/styles/theme";
import { GlobalStyle } from "@/styles/GlobalStyle";
import { Toast } from "@/components/ui/Toast";
import { router } from "@/router/routes";

export function App() {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <RouterProvider router={router} />
      <Toast />
    </ThemeProvider>
  );
}
