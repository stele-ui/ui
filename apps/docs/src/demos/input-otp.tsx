import { createSignal } from "solid-js";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@stele-ui/ui";

export default function InputOTPDemo() {
  const [code, setCode] = createSignal("");
  const [mail, setMail] = createSignal("2026");
  const [status, setStatus] = createSignal("Code sent to +7 999 000-0000");

  return (
    <div class="flex flex-col gap-6">
      <Field>
        <FieldLabel>SMS code</FieldLabel>
        <InputOTP
          maxLength={6}
          value={code()}
          onValueChange={setCode}
          onComplete={(value) => setStatus(`Checking the code ${value}…`)}
        >
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
        <FieldDescription>{status()}</FieldDescription>
      </Field>

      <Field>
        <FieldLabel>Letter code</FieldLabel>
        <InputOTP maxLength={4} value={mail()} onValueChange={setMail}>
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
          </InputOTPGroup>
        </InputOTP>
        <FieldDescription>Four digits in one group, without a divider.</FieldDescription>
      </Field>

      <Field invalid>
        <FieldLabel>Confirmation code</FieldLabel>
        <InputOTP maxLength={4} value="12">
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
          </InputOTPGroup>
        </InputOTP>
        <FieldError>Code incomplete: All four digits are needed.</FieldError>
      </Field>

      <Field disabled>
        <FieldLabel>Locked code</FieldLabel>
        <InputOTP maxLength={4} value="12">
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
          </InputOTPGroup>
        </InputOTP>
      </Field>
    </div>
  );
}
