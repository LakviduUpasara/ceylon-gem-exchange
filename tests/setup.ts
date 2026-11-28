import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// Allow server-only modules to be imported in Vitest unit tests
vi.mock("server-only", () => ({}));
