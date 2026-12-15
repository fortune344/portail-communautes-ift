import { Alert } from "@/components/ui";
import { errorMessage, okMessage } from "@/lib/messages";

export function Flash({ erreur, ok }: { erreur?: string; ok?: string }) {
  const error = errorMessage(erreur);
  const success = okMessage(ok);
  if (!error && !success) return null;
  return (
    <div className="mb-6">
      {error ? <Alert tone="danger">{error}</Alert> : null}
      {success ? <Alert tone="ok">{success}</Alert> : null}
    </div>
  );
}
