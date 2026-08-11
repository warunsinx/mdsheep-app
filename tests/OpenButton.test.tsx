import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { OpenButton } from "@/components/OpenButton";

describe("OpenButton", () => {
  it("opens an accepted local Markdown file, preserves its exact text, and resets for reopening", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(<OpenButton onOpen={onOpen} />);

    const input = screen.getByLabelText("Choose a Markdown file");
    expect(input).toHaveAttribute(
      "accept",
      ".md,.markdown,text/markdown,text/plain",
    );

    const file = new File(["# Exact\n\nTrailing space  \n"], "notes.md", {
      type: "text/markdown",
    });
    await user.upload(input, file);

    await waitFor(() =>
      expect(onOpen).toHaveBeenCalledWith("# Exact\n\nTrailing space  \n"),
    );
    expect(input).toHaveValue("");

    await user.upload(input, file);
    await waitFor(() => expect(onOpen).toHaveBeenCalledTimes(2));
  });

  it("reports a file read failure accessibly and leaves the editor unchanged", async () => {
    const onOpen = vi.fn();
    render(<OpenButton onOpen={onOpen} />);
    const unreadableFile = {
      name: "broken.md",
      text: vi.fn().mockRejectedValue(new Error("read failed")),
    };

    fireEvent.change(screen.getByLabelText("Choose a Markdown file"), {
      target: { files: [unreadableFile] },
    });

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Couldn’t open broken.md",
    );
    expect(onOpen).not.toHaveBeenCalled();
  });
});
