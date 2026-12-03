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
  const [status, setStatus] = createSignal("Код отправлен на номер +7 999 000-00-00");

  return (
    <div class="flex flex-col gap-6">
      <Field>
        <FieldLabel>Код из SMS</FieldLabel>
        <InputOTP
          maxLength={6}
          value={code()}
          onValueChange={setCode}
          onComplete={(value) => setStatus(`Проверяем код ${value}…`)}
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
        <FieldLabel>Код из письма</FieldLabel>
        <InputOTP maxLength={4} value={mail()} onValueChange={setMail}>
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
          </InputOTPGroup>
        </InputOTP>
        <FieldDescription>Четыре цифры одной группой — без разделителя.</FieldDescription>
      </Field>

      <Field invalid>
        <FieldLabel>Код подтверждения</FieldLabel>
        <InputOTP maxLength={4} value="12">
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
          </InputOTPGroup>
        </InputOTP>
        <FieldError>Код неполный: нужны все четыре цифры.</FieldError>
      </Field>

      <Field disabled>
        <FieldLabel>Заблокированный код</FieldLabel>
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
