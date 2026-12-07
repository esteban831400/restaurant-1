import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";

export const dynamic = "force-dynamic";

const MESSAGES: Record<string, string> = {
  compte: "Ce compte est désactivé. Contactez le gérant.",
  config: "Accès indisponible : la configuration du serveur est incomplète (ACCES_LIBRE_EMAIL).",
};

/** Plus d'écran de connexion : on entre directement. Seules les erreurs s'affichent ici. */
export default function PageConnexion({ searchParams }: { searchParams: { erreur?: string } }) {
  const message = searchParams.erreur ? MESSAGES[searchParams.erreur] : undefined;
  if (!message) redirect("/auth/auto");
  return (
    <Card className="p-6">
      <p role="alert" className="text-sm text-destructive">{message}</p>
    </Card>
  );
}
