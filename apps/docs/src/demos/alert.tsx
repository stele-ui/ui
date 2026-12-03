import { CircleCheck, Info, ShieldAlert, TriangleAlert } from "lucide-solid";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertIcon,
  AlertTitle,
  Button,
} from "@stele-ui/ui";

export default function AlertDemo() {
  return (
    <div class="flex w-full max-w-2xl flex-col gap-3">
      <Alert>
        <AlertIcon>
          <Info />
        </AlertIcon>
        <AlertTitle>Black Sea is saved</AlertTitle>
        <AlertDescription>
          The only change you see is your team -- the publication is not running.
        </AlertDescription>
      </Alert>

      <Alert variant="success">
        <AlertIcon>
          <CircleCheck />
        </AlertIcon>
        <AlertTitle>Compilation published</AlertTitle>
        <AlertDescription>Version 0.2 is available on GitHub Pages in 42 seconds.</AlertDescription>
      </Alert>

      <Alert variant="warning">
        <AlertIcon>
          <TriangleAlert />
        </AlertIcon>
        <AlertTitle>The CD is closing</AlertTitle>
        <AlertDescription>The next assembly could fall.</AlertDescription>
        <AlertAction>
          <Button size="sm">Release</Button>
        </AlertAction>
      </Alert>

      <Alert variant="destructive">
        <AlertIcon>
          <ShieldAlert />
        </AlertIcon>
        <AlertTitle>Unable to save</AlertTitle>
        <AlertDescription>The server responded 503. Check the connection and repeat it.</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="destructive">
            Retry
          </Button>
        </AlertAction>
      </Alert>

      {/* Constrict container: action falls under text and is leveled to the left
          The edge would otherwise take half the width of the headline. */}
      <div class="w-80 rounded-md border border-dashed border-border p-3">
        <Alert variant="warning">
          <AlertIcon>
            <TriangleAlert />
          </AlertIcon>
          <AlertTitle>The CD is closing</AlertTitle>
          <AlertDescription>The next assembly could fall.</AlertDescription>
          <AlertAction>
            <Button size="sm">Release</Button>
          </AlertAction>
        </Alert>
      </div>
    </div>
  );
}
