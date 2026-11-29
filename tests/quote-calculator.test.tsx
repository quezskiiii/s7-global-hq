import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { QuoteCalculator } from "@/components/quote-calculator";
import { DEFAULT_RATES } from "@/lib/pricing";

afterEach(() => cleanup());

describe("QuoteCalculator", () => {
  it("shows the default 2-mover, 3-hour estimate with the deposit split", () => {
    render(<QuoteCalculator rates={DEFAULT_RATES} />);
    expect(screen.getByText("$255")).toBeTruthy();
    expect(screen.getByText("$50")).toBeTruthy();
    expect(screen.getByText("$205")).toBeTruthy();
    expect(screen.getByText(/labor only/i)).toBeTruthy();
  });

  it("updates the estimate when the hours change", () => {
    render(<QuoteCalculator rates={DEFAULT_RATES} />);
    const input = screen.getByLabelText(/estimated hours/i);
    fireEvent.change(input, { target: { value: "2" } });
    expect(screen.getByText("$170")).toBeTruthy();
    expect(screen.getByText("$120")).toBeTruthy();
  });

  it("shows a guidance message instead of a quote for invalid hours", () => {
    render(<QuoteCalculator rates={DEFAULT_RATES} />);
    const input = screen.getByLabelText(/estimated hours/i);
    fireEvent.change(input, { target: { value: "" } });
    expect(screen.getByText(/enter a valid number of hours/i)).toBeTruthy();
  });
});
