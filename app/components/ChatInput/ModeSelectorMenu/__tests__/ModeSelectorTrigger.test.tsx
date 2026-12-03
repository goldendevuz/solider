import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { ModeSelectorTrigger } from "../ModeSelectorTrigger";

describe("ModeSelectorTrigger", () => {
  it("uses neutral Agent and green Ask treatments for paid users", () => {
    const { rerender } = render(
      <DropdownMenu>
        <ModeSelectorTrigger chatMode="agent" isPaid />
      </DropdownMenu>,
    );

    expect(screen.getByTestId("mode-selector")).toHaveClass("bg-muted");
    expect(screen.getByTestId("mode-selector")).not.toHaveClass(
      "bg-brand-soft",
    );

    rerender(
      <DropdownMenu>
        <ModeSelectorTrigger chatMode="ask" isPaid />
      </DropdownMenu>,
    );

    expect(screen.getByTestId("mode-selector")).toHaveClass(
      "bg-brand-soft",
    );
  });

  it("preserves the existing colors for free users", () => {
    const { rerender } = render(
      <DropdownMenu>
        <ModeSelectorTrigger chatMode="agent" isPaid={false} />
      </DropdownMenu>,
    );

    expect(screen.getByTestId("mode-selector")).toHaveClass("bg-brand-soft");

    rerender(
      <DropdownMenu>
        <ModeSelectorTrigger chatMode="ask" isPaid={false} />
      </DropdownMenu>,
    );

    expect(screen.getByTestId("mode-selector")).toHaveClass("bg-muted");
    expect(screen.getByTestId("mode-selector")).not.toHaveClass(
      "bg-brand-soft",
    );
  });
});
