import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { Megaphone } from "lucide-solid";
import { Banner, BannerDescription, BannerTitle } from "./banner";

describe("Banner", () => {
  it("Re-nay-to-denominate with title, description and action", () => {
    render(() => (
      <Banner
        label="Promotional space"
        icon={<Megaphone />}
        action={<a href="#ad">More detailed</a>}
      >
        <BannerTitle>This could be your ad</BannerTitle>
        <BannerDescription>970 x 90 format, no tracking.</BannerDescription>
      </Banner>
    ));

    const banner = screen.getByRole("complementary", { name: "Promotional space" });
    expect(banner).toHaveAttribute("data-slot", "banner");
    expect(banner.className).toContain("bg-banner");
    expect(screen.getByText("This could be your ad")).toHaveAttribute(
      "data-slot",
      "banner-title",
    );
    expect(screen.getByRole("link", { name: "More detailed" })).toBeInTheDocument();
  });

  it("Closes with a button and reports it to the outside", () => {
    const onDismiss = vi.fn();
    render(() => (
      <Banner label="Announcement" onDismiss={onDismiss}>
        <BannerTitle>Version 0.2 came out</BannerTitle>
      </Banner>
    ));

    screen.getByRole("button", { name: "Close the announcement" }).click();

    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("complementary", { name: "Announcement" })).toBeNull();
  });

  it("does not show the closing button when the cap does not close", () => {
    render(() => (
      <Banner label="Announcement" dismissible={false}>
        <BannerTitle>Mandatory declaration</BannerTitle>
      </Banner>
    ));

    expect(screen.queryByRole("button", { name: "Close the announcement" })).toBeNull();
  });

  it("allows the signature of the closing button to be re-defined", () => {
    render(() => (
      <Banner label="Announcement" closeLabel="Dismiss announcement">
        <BannerTitle>Release 0.2</BannerTitle>
      </Banner>
    ));

    expect(screen.getByRole("button", { name: "Dismiss announcement" })).toHaveAttribute(
      "data-slot",
      "banner-close",
    );
  });

  it("sticks to the top in the stikky version", () => {
    render(() => (
      <Banner variant="sticky" label="Announcement">
        <BannerTitle>Sticky-float</BannerTitle>
      </Banner>
    ));

    const banner = screen.getByRole("complementary");
    expect(banner.className).toContain("sticky");
    expect(banner).toHaveAttribute("data-variant", "sticky");
  });

  it("Keeps the icon at the first line, and the parts at the end of the paragraph", () => {
    const { container } = render(() => (
      <Banner label="Announcement" icon={<Megaphone />} action={<a href="#more">More detailed</a>}>
        <BannerTitle>Stele UI 0.2</BannerTitle>
        <BannerDescription>Update without breaking changes.</BannerDescription>
      </Banner>
    ));

    // The icon is aligned with the title, not the center of the two-line cap.
    expect(container.querySelector("[data-slot=banner-icon]")?.className).toContain("self-start");
    // The cane carries action in a narrow container, not out the text.
    expect(screen.getByRole("complementary").className).toContain("flex-wrap");
    // Parts — `<p>`:: without `m-0` They’re being moved by the printing of the host page.
    expect(screen.getByText("Stele UI 0.2").className).toContain("m-0");
    expect(screen.getByText("Update without breaking changes.").className).toContain("m-0");
  });

  it("Redefined by the class outside and dropped attributes", () => {
    render(() => (
      <Banner label="Announcement" class="custom-banner" data-testid="banner">
        <BannerTitle>Text</BannerTitle>
      </Banner>
    ));

    const banner = screen.getByTestId("banner");
    expect(banner.className).toContain("custom-banner");
    expect(banner).toHaveAttribute("aria-label", "Announcement");
  });
});
