import { ThemeChoices } from "@/components/theme";

export default function ColoursPage() {
  return (
    <>
      <p className="mb-4 text-muted">
        Kept on this device. The page still changes with your energy.
      </p>
      <ThemeChoices />
    </>
  );
}
