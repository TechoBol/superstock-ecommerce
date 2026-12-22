/** Simula la latencia de red en los mocks. */
export const sleep = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));
